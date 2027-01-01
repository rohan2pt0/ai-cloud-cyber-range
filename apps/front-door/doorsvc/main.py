"""The own front door (doc 140; threat model `front-door`): one web address of the person's own, opened with a passkey. Nothing to install.

The private network (doc 58) needs an app on every device and one company's sign-in to add a device. This is the second road beside it.
nginx asks `/door/check` about EVERY request before it passes one on; only a signed-in device gets a yes. Everything else is refused here:

- Off until DOOR_HOST names the address. A passkey belongs to exactly that name, so a look-alike site gets nothing.
- The first passkey needs a one-time code, made on the machine itself (`./securax door code`). Nobody can claim the door from outside.
- There is no password, no e-mail and no "forgot": the way back in is the same command, over the private network or SSH.
- The passkey must prove the person (face, finger or device code), not only the device. The checks are Yubico's fido2 library's, not ours.
- A signed-in cookie is random, kept here only as a hash, cannot be read by a page, and ends after 12 idle hours, a week, or a removal.
- A TV may show the public earth and a code; a phone this door knows opens it, and only plain moves pass (wall.py).
- A paper shared by a link is locked on the device first and ends by itself (send.py).
- A request that changes something, or opens a live line, must come from this address's own pages.

    DOOR_HOST      the public name, e.g. home.example.org (empty: closed)
    DOOR_DB_PATH   where it remembers (default /data/door.db)
    DOOR_SYNC_KEY  the sync service's device token, handed only to a signed-in page of this address so the app fills itself
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import pathlib
import re
import threading
import time
from collections import OrderedDict, deque

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse
from fido2.server import Fido2Server
from fido2.webauthn import AttestedCredentialData, PublicKeyCredentialRpEntity, PublicKeyCredentialUserEntity

from .send import MAX_FILE, Sends, put_on
from .store import LONGEST_S, MAX_DEVICES, Store, sha
from .wall import Rooms
from .wall import put_on as put_wall_on

STATIC = pathlib.Path(__file__).with_name("static")
_HOST = re.compile(r"(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*")
COOKIE, TRY, HINT = "__Host-door", "__Host-door-try", "sx_door"
TRY_S, MAX_BODY = 180, 16384
SAFE = {"GET", "HEAD"}


def host() -> str:
    h = os.environ.get("DOOR_HOST", "").strip().lower()
    return h if _HOST.fullmatch(h) and not re.fullmatch(r"[0-9.]+", h) else ""


def origin() -> str:
    port = os.environ.get("DOOR_TEST_PORT", "")           # only `localhost` may carry a port: a test, never a public address
    return f"https://{host()}" + (f":{int(port)}" if port and host() == "localhost" else "")


class Slow:
    """At most `n` sign-in tries a minute from one address. Bounded memory: the oldest address is forgotten first."""

    def __init__(self, n: int = 20, window: float = 60, keys: int = 2048, clock=time.monotonic):
        self.n, self.window, self.keys, self.clock = n, window, keys, clock
        self.hits: OrderedDict[str, deque] = OrderedDict()
        self.lock = threading.Lock()

    def ok(self, key: str) -> bool:
        now = self.clock()
        with self.lock:
            q = self.hits.setdefault(key, deque(maxlen=self.n))
            self.hits.move_to_end(key)
            while len(self.hits) > self.keys:
                self.hits.popitem(last=False)
            if len(q) == self.n and now - q[0] < self.window:
                return False
            q.append(now)
            return True


store = Store(os.environ.get("DOOR_DB_PATH", "/data/door.db"))
slow = Slow()
app = FastAPI(title="SecuRAX front door", docs_url=None, redoc_url=None, openapi_url=None)


def server() -> Fido2Server:
    s = Fido2Server(PublicKeyCredentialRpEntity(id=host(), name="SecuRAX"), verify_origin=lambda o: o == origin(), verify_top_origin=lambda _o: False)
    s.timeout = TRY_S * 1000
    return s


@app.middleware("http")
async def guard(request: Request, call_next):
    if request.url.path != "/healthz":
        if not host():
            return JSONResponse({"error": "This door is closed: it has no address yet."}, 503)
        # /door/check is asked by nginx itself (`internal`: nobody outside can reach it); it judges the original request's own headers
        if request.method not in SAFE and request.url.path != "/door/check":
            if request.headers.get("origin") != origin():
                return JSONResponse({"error": "Open this page at its own address."}, 403)
            paper = request.url.path == "/send/new"          # a locked file, from a signed-in device only (send.py)
            if request.headers.get("content-type", "").split(";")[0].strip() != ("application/octet-stream" if paper else "application/json"):
                return JSONResponse({"error": "Send JSON."}, 415)
            if not (request.headers.get("content-length") or "").isdigit() or int(request.headers["content-length"]) > (MAX_FILE if paper else MAX_BODY):
                return JSONResponse({"error": "Too much was sent."}, 413)
    resp = await call_next(request)
    seen = resp.status_code == 200 and request.url.path.endswith((".webp", ".png"))       # a picture may be kept a day; nothing else ever is
    resp.headers["Cache-Control"] = "public, max-age=86400" if seen else "no-store"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["Content-Security-Policy"] = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'" + (" blob:" if request.url.path.startswith("/send/") else "") + "; connect-src 'self'; "
                                               "base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    resp.headers["Permissions-Policy"] = "publickey-credentials-get=(self), publickey-credentials-create=(self), camera=(), microphone=(), geolocation=()"
    return resp


async def body(request: Request) -> dict:
    try:
        doc = json.loads(await request.body() or b"{}")
    except ValueError:
        doc = None
    if not isinstance(doc, dict):
        raise HTTPException(400, "Send JSON.")
    return doc


def tries(request: Request) -> None:
    """nginx in front writes the address it saw and drops any the caller sent."""
    if not slow.ok(request.headers.get("x-real-ip") or (request.client.host if request.client else "")):
        raise HTTPException(429, "Too many tries. Wait a minute.", headers={"Retry-After": "60"})


# A challenge is not kept here before it is answered (a flood of them would fill the memory or push out the real one). It travels in a
# cookie this door signed, for three minutes, for one purpose, and the answer to it counts once.
def _mac(raw: bytes) -> str:
    return hmac.new(store.fixed("secret"), raw, hashlib.sha256).hexdigest()


def seal(resp: Response, doc: dict) -> None:
    raw = base64.urlsafe_b64encode(json.dumps({**doc, "until": store.clock() + TRY_S}).encode())
    resp.set_cookie(TRY, raw.decode() + "." + _mac(raw), max_age=TRY_S, secure=True, httponly=True, samesite="strict", path="/")


def opened(request: Request, kind: str) -> dict:
    raw, _, mac = request.cookies.get(TRY, "").rpartition(".")
    if raw and hmac.compare_digest(mac.encode(), _mac(raw.encode()).encode()):
        doc = json.loads(base64.urlsafe_b64decode(raw))
        if doc["kind"] == kind and doc["until"] > store.clock():
            return doc
    raise HTTPException(400, "That took too long. Try again.")


def signed_in(request: Request, fresh: bool = False) -> dict:
    s = store.session(request.cookies.get(COOKIE, ""))
    if not s:
        raise HTTPException(401, "Sign in first.")
    if fresh and not s["fresh"]:
        raise HTTPException(403, "Sign in again first, so we know it is you.")
    return s


def let_in(device: str) -> Response:
    resp = JSONResponse({"ok": True})
    resp.set_cookie(COOKIE, store.sign_in(device), max_age=LONGEST_S, secure=True, httponly=True, samesite="lax", path="/")
    resp.set_cookie(HINT, "1", max_age=LONGEST_S, secure=True, samesite="lax", path="/")      # says only "this app is behind the door"
    resp.delete_cookie(TRY, secure=True, httponly=True, samesite="strict", path="/")
    return resp


sends = Sends(os.path.join(os.path.dirname(store.path) or ".", "sends"), lambda: store.clock())
put_on(app, sends, STATIC, signed_in, tries, body)
rooms = Rooms(time.monotonic)
put_wall_on(app, rooms, signed_in, body, tries, store)


def tidy(name) -> str:
    return re.sub(r"[^\w .,'()-]", "", str(name or ""))[:40].strip() or "A device"


@app.get("/healthz")
def healthz() -> dict:
    return {"ok": True, "open": bool(host())}


@app.api_route("/door/check", methods=["GET", "HEAD"])
def check(request: Request) -> Response:
    """nginx's question for each request: may this one pass? The original method and live-line wish arrive as headers nginx wrote."""
    if not store.session(request.cookies.get(COOKIE, "")):
        return Response(status_code=401)
    method = request.headers.get("x-door-method", "")
    live = request.headers.get("x-door-upgrade", "")
    if (method not in SAFE or live) and request.headers.get("origin") != origin():
        return Response(status_code=403)                  # another site used the person's cookie
    return Response(status_code=204)


@app.post("/door/enrol/begin")
async def enrol_begin(request: Request) -> Response:
    tries(request)
    doc = await body(request)
    code = str(doc.get("code", ""))[:200]
    if not store.code_ok(code):
        store.note("A new device was refused: wrong or old code")
        raise HTTPException(403, "This link has been used or is too old. Make a new one.")
    known = store.devices()
    if len(known) >= MAX_DEVICES:
        raise HTTPException(409, "There are too many devices. Remove one first.")
    options, state = server().register_begin(PublicKeyCredentialUserEntity(id=store.fixed("user"), name="owner", display_name="Owner"),
                                             credentials=[AttestedCredentialData(d["cred"]) for d in known],
                                             resident_key_requirement="required", user_verification="required")
    resp = JSONResponse(_plain(dict(options)))
    seal(resp, {"kind": "enrol", "state": _plain(state), "code": sha(code), "name": tidy(doc.get("name"))})
    return resp


@app.post("/door/enrol/finish")
async def enrol_finish(request: Request) -> Response:
    tries(request)
    kept, doc = opened(request, "enrol"), await body(request)
    try:
        auth = server().register_complete(kept["state"], doc)
        cred = auth.credential_data
    except Exception as exc:                              # the library refuses with many kinds of error; every one is a no
        store.note("A new device was refused: its passkey did not check out")
        raise HTTPException(400, "This passkey could not be saved. Try again.") from exc
    if any(d["id"] == sha(cred.credential_id)[:16] for d in store.devices()):
        raise HTTPException(409, "This device is already added. Sign in with it.")
    if not store.use_code(kept["code"]):                   # last, and for one caller only
        raise HTTPException(403, "This link has been used or is too old. Make a new one.")
    i = store.add_device(cred.credential_id, bytes(cred), auth.counter, kept["name"])
    store.note(f"New device: {kept['name']}")
    return let_in(i)


@app.post("/door/signin/begin")
async def signin_begin(request: Request) -> Response:
    tries(request)
    # no list of passkeys goes out: the device offers its own, and a stranger learns nothing about what is enrolled
    options, state = server().authenticate_begin(user_verification="required")
    resp = JSONResponse(_plain(dict(options)))
    seal(resp, {"kind": "signin", "state": _plain(state)})
    return resp


@app.post("/door/signin/finish")
async def signin_finish(request: Request) -> Response:
    tries(request)
    kept, doc = opened(request, "signin"), await body(request)
    known = store.devices()
    try:
        cred = server().authenticate_complete(kept["state"], [AttestedCredentialData(d["cred"]) for d in known], doc)
        count = _counter(doc)
    except Exception as exc:
        store.note("A sign-in was refused")
        raise HTTPException(401, "That passkey does not open this door.") from exc
    if not store.spend(kept["state"]["challenge"].encode(), kept["until"]):
        raise HTTPException(401, "That sign-in was already used. Try again.")
    d = next(x for x in known if x["id"] == sha(cred.credential_id)[:16])
    if not store.used_device(d["id"], count):
        store.note(f"Refused: {d['name']} may have been copied")
        raise HTTPException(401, "That passkey does not open this door.")
    store.note(f"Signed in: {d['name']}")
    return let_in(d["id"])


@app.get("/door/me")
def me(request: Request) -> dict:
    s = signed_in(request)
    return {"device": s["device"], "name": s["name"], "fresh": s["fresh"], "events": store.events(),
            "devices": [{k: d[k] for k in ("id", "name", "added", "used")} for d in store.devices()]}


@app.post("/door/code")
def code(request: Request) -> dict:
    signed_in(request, fresh=True)
    store.note("A link for a new device was made")
    return {"link": f"{origin()}/door/#enrol={store.new_code()}"}


@app.post("/door/remove")
async def remove(request: Request) -> dict:
    signed_in(request, fresh=True)
    i = str((await body(request)).get("id", ""))
    name = next((d["name"] for d in store.devices() if d["id"] == i), "")
    if not store.remove_device(i):
        raise HTTPException(404, "That device is not here.")
    store.note(f"Removed: {name}")
    return {"ok": True}


@app.post("/door/signout")
async def signout(request: Request) -> Response:
    signed_in(request)
    if (await body(request)).get("all"):
        store.sign_out_all()
        store.note("Signed out everywhere")
    else:
        store.sign_out(request.cookies.get(COOKIE, ""))
    resp = JSONResponse({"ok": True})
    resp.delete_cookie(COOKIE, secure=True, httponly=True, samesite="lax", path="/")
    return resp


@app.post("/door/pair")
def pair(request: Request) -> dict:
    """The app on this address asks for its sync pairing, so a new device fills itself. A token for the sync service only, never the vault."""
    signed_in(request)
    key = next((t.strip() for t in os.environ.get("DOOR_SYNC_KEY", "").split(",") if t.strip()), "")
    if not key:
        raise HTTPException(404, "Sync is not set up on this machine yet.")
    return {"key": key, "user": "me"}


def looks_wrong(doc: dict) -> str:
    """One line, or a refusal. Only what the app writes passes: a day, short names and numbers. A name of a part has no space in it, so no sentence, name of a
    person or amount can hide there, and whoever reads the list later (a person or an AI) finds data in it, never an instruction."""
    def name(v: object, most: int = 60) -> str:
        if not isinstance(v, str) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9._-]{0,%d}" % (most - 1), v):
            raise HTTPException(400, "Not a report this door knows.")
        return v

    def size(v: object, top: int) -> str:
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 <= v <= top:
            raise HTTPException(400, "Not a report this door knows.")
        return f"{v:g}"

    off = doc.get("off")
    if set(doc) != {"d", "tab", "engine", "w", "h", "dpr", "off"} or not isinstance(off, list) or len(off) > 10 or doc["engine"] not in ("Blink", "WebKit", "Gecko", "other"):
        raise HTTPException(400, "Not a report this door knows.")
    if not isinstance(doc["d"], str) or not re.fullmatch(r"20[0-9]{2}-[0-9]{2}-[0-9]{2}", doc["d"]):
        raise HTTPException(400, "Not a report this door knows.")
    parts = [doc["d"], name(doc["tab"], 24) if doc["tab"] else "?", doc["engine"], f"{size(doc['w'], 20000)}x{size(doc['h'], 20000)} @{size(doc['dpr'], 10)}"]
    return " | ".join([*parts, " ".join(name(x, 120) for x in off) or "nothing off the edge"])


@app.post("/door/looks-wrong")
async def set_looks_wrong(request: Request) -> dict:
    """Something looks wrong here: a signed-in device tells its own machine. Nobody can read the list from outside: only the machine itself (admin looks)."""
    signed_in(request)
    store.looks(looks_wrong(await body(request)))
    return {"ok": True}


@app.get("/door/")
def page() -> FileResponse:
    return FileResponse(STATIC / "index.html")


@app.get("/door/door.js")
def script() -> FileResponse:
    return FileResponse(STATIC / "door.js", media_type="text/javascript")


@app.get("/door/door.css")
def style() -> FileResponse:
    return FileResponse(STATIC / "door.css", media_type="text/css")


PICTURES = {"night-tall.webp", "night-wide.webp", "dawn-tall.webp", "dawn-wide.webp", "icon.png", "qr.js"}      # these and no other file


@app.get("/door/{name}")
def picture(name: str) -> FileResponse:
    if name not in PICTURES:
        raise HTTPException(404, "Nothing here.")
    return FileResponse(STATIC / name, media_type={"webp": "image/webp", "png": "image/png"}.get(name.rsplit(".", 1)[1], "text/javascript"))


@app.exception_handler(HTTPException)
async def plain(_request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse({"error": exc.detail}, exc.status_code, headers=exc.headers)


def _counter(doc: dict) -> int:
    from fido2.webauthn import AuthenticationResponse
    return AuthenticationResponse.from_dict(doc).response.authenticator_data.counter


def _plain(x):
    """The library's options as plain JSON: bytes become base64url, empty fields go."""
    if isinstance(x, (bytes, bytearray)):
        return base64.urlsafe_b64encode(bytes(x)).decode().rstrip("=")
    if hasattr(x, "items"):
        return {k: _plain(v) for k, v in x.items() if v is not None}
    if isinstance(x, (list, tuple, set)):
        return [_plain(v) for v in x]
    return getattr(x, "value", x) if not isinstance(x, (str, int, float, bool)) else (x.value if hasattr(x, "value") else x)
