"""Sync the machine cannot read, and the way back from it (threat model `sealed-sync`, principle `way-back-first`): the real sync service and
real browsers with fake lives. Nothing written after sealing can be read on the machine's disk; what stood there before is kept until the
person asks for its erasure with two proven ways back in, 30 days on; and a person who lost every device and the code gets their life back."""
from __future__ import annotations

import http.server
import json
import pathlib
import socket
import sqlite3
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request

import pytest

EXE = pathlib.Path("/opt/pw-browsers/chromium")
GM = pathlib.Path(__file__).resolve().parents[1]
SVC = GM.parent / "apps" / "estate-sync"
sync_api = pytest.importorskip("playwright.sync_api")
pytest.importorskip("uvicorn")
TOK, SECRET, LATER = "fake-device-token", "a quiet word nobody may read", "a second quiet word"


def _port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture()
def world(tmp_path):
    api, web = _port(), _port()
    env = {"SYNC_DB_PATH": str(tmp_path / "s.db"), "SYNC_TOKENS": TOK, "PATH": "/usr/bin:/bin", "PYTHONPATH": ":".join(p for p in sys.path if p)}
    svc = subprocess.Popen([sys.executable, "-m", "uvicorn", "syncsvc.main:app", "--port", str(api), "--log-level", "warning"], cwd=SVC, env=env)

    class Edge(http.server.SimpleHTTPRequestHandler):                # the app and /sync on one address, as the estate's edge serves them
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(GM), **k)

        def log_message(self, *_a):
            pass

        def _pass(self):
            body = self.rfile.read(int(self.headers.get("content-length") or 0)) or None
            req = urllib.request.Request(f"http://127.0.0.1:{api}{self.path}", data=body, method=self.command,
                                         headers={k: v for k, v in self.headers.items() if k.lower() in ("authorization", "content-type")})
            try:
                with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=20) as r:
                    code, out = r.status, r.read()
            except urllib.error.HTTPError as e:
                code, out = e.code, e.read()
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(out)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(out)

        def do_PUT(self):  # noqa: N802
            self._pass()

        def do_POST(self):  # noqa: N802
            self._pass()

        def do_GET(self):  # noqa: N802
            self._pass() if self.path.startswith("/sync") else super().do_GET()

        def do_HEAD(self):  # noqa: N802
            self._pass() if self.path.startswith("/sync") else super().do_HEAD()

    host = http.server.ThreadingHTTPServer(("127.0.0.1", web), Edge)
    host.daemon_threads = True
    threading.Thread(target=host.serve_forever, daemon=True).start()
    for _ in range(100):
        try:
            urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f"http://127.0.0.1:{api}/healthz", timeout=1)
            break
        except OSError:
            time.sleep(.1)
    with sync_api.sync_playwright() as p:
        try:
            browser = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server"])
        except Exception as e:  # noqa: BLE001
            svc.terminate()
            pytest.skip(f"no browser here: {str(e)[:80]}")
        yield browser, f"http://localhost:{web}/", api, tmp_path / "s.db"
        browser.close()
    svc.terminate()
    svc.wait(10)
    host.shutdown()


def device(world, seed):
    browser, url, _api, _db = world
    page = browser.new_context(service_workers="block").new_page()
    page.errors = []
    page.on("pageerror", lambda e: page.errors.append(str(e)[:200]))
    page.on("dialog", lambda d: d.accept())
    page.goto(url + "manifest.json")
    life = {"gm_mine_done": "true", "gm_quick_done": "true", "gm_sync_cfg": json.dumps({"url": url + "sync", "key": TOK, "user": "me"})}
    page.evaluate("s => { for (const k in s) localStorage.setItem(k, s[k]); }", life | seed)
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_function("!!(window.gmSyncInit && window.gmFamilySet)")
    return page


def until(ask, seconds=25):
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if ask():
            return True
        time.sleep(.3)
    return False


def on_disk(db, word):
    return any(word.encode() in f.read_bytes() for f in db.parent.glob("s.db*"))


def state(world):
    req = urllib.request.Request(f"http://127.0.0.1:{world[2]}/sync/state?user=me", headers={"Authorization": f"Bearer {TOK}"})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=10) as r:
        return json.loads(r.read())


ME = {"sovP": json.dumps({"name": "Fake Person", "dob": "1980-01-01", "example": False})}


def reads(page, key):
    return page.evaluate("k => localStorage.getItem(k)", key)


def sync(page):
    page.evaluate("() => { gmSyncInit(true); }")


def do_seal(page):
    """As a person does it: the code is read back before anything is sealed."""
    page.evaluate("() => gmSealSyncStart()")
    code = page.inner_text("#gmFamCode")
    page.get_by_role("button", name="Seal my sync").last.click()
    assert "last two groups" in page.inner_text("#gmBackSay"), "not without the code read back"
    page.fill("#gmBackIn", code[-9:].lower())
    page.get_by_role("button", name="Seal my sync").last.click()
    return code


def ask(world, **body):
    req = urllib.request.Request(f"http://127.0.0.1:{world[2]}/sync/seal?user=me", data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": f"Bearer {TOK}", "Content-Type": "application/json"})
    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=10) as r:
        return json.loads(r.read())


def ways(world):
    return {w["way"].split(":")[0] for w in ask(world)["ways"]}


def test_after_sealing_the_machine_reads_nothing_new_and_every_device_still_does(world):
    phone = device(world, ME | {"gm_fake_note": json.dumps(SECRET)})
    sync(phone)
    assert until(lambda: on_disk(world[3], SECRET)), "before sealing, the machine reads it: that is the danger"
    code = do_seal(phone)
    assert until(lambda: state(world)["sealed"])
    st = state(world)
    assert all(k.startswith("sx1.") for k in st["payload"]) and "gm_fake_note" not in json.dumps(st)
    assert until(lambda: ways(world) == {"code"}) and ask(world)["before"]["days_left"] == 30 and on_disk(world[3], SECRET), "set aside, not destroyed"
    # another device: without the code it is told what to do, takes nothing and gives nothing
    pad = device(world, ME | {"gm_pad_note": json.dumps(LATER)})
    sync(pad)
    pad.wait_for_selector("#gmMoveBar button")
    assert "family code" in pad.inner_text("#gmMoveBar") and reads(pad, "gm_fake_note") is None and not on_disk(world[3], LATER)
    # a wrong code opens nothing; the right one brings the life, and the pad's own word goes up sealed
    pad.evaluate("() => gmFamilySet('AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA')")
    pad.wait_for_selector("#gmMoveBar button")
    assert "does not open" in pad.inner_text("#gmMoveBar") and reads(pad, "gm_fake_note") is None
    pad.evaluate("c => gmFamilySet(c)", code)
    assert until(lambda: reads(pad, "gm_fake_note") == json.dumps(SECRET))
    assert until(lambda: (sync(phone), time.sleep(1), reads(phone, "gm_pad_note") == json.dumps(LATER))[2])
    assert not on_disk(world[3], LATER) and not phone.errors and not pad.errors
    assert until(lambda: ways(world) == {"code", "device"}), "the pad opened it: a second way in, shown to work"
    # erased only when asked, with two ways and the days behind it; then no table, no older day and no log holds a readable word
    phone.evaluate("() => gmSealErase()")
    assert ask(world)["before"] and phone.locator("#gmTypeIn").count() == 0
    with sqlite3.connect(world[3]) as db:
        db.execute("UPDATE seal_before SET at = at - 31 * 86400")
    phone.evaluate("() => gmSealLook()")
    assert until(lambda: phone.evaluate("() => (JSON.parse(localStorage.getItem('gm_sync_seal')) || {}).may_erase"))
    phone.evaluate("() => { gmSealErase(); }")
    phone.fill("#gmTypeIn", "ERASE")
    phone.click("#gmTypeGo")
    assert until(lambda: ask(world)["before"] is None and not on_disk(world[3], SECRET) and not on_disk(world[3], "gm_fake_note"))
    # the link that adds the next device carries the code, and stays after the #
    assert "#sync=" in phone.evaluate("() => gmSyncLink()")
    third = device(world, {})
    third.evaluate("() => localStorage.removeItem('gm_sync_cfg')")
    assert third.evaluate("l => gmSyncLinkImport(l)", phone.evaluate("() => gmSyncLink()"))
    assert until(lambda: reads(third, "gm_fake_note") == json.dumps(SECRET))


def test_two_devices_that_agree_send_the_same_thing_and_a_changed_entry_is_left_out(world):
    page = device(world, ME)
    out = page.evaluate("""async () => {
      const code = SXSealSync.make(), map = {a: "one", b: "two"}, t = {a: 5, b: 6}, x = await SXSealSync.seal(code, map, t), y = await SXSealSync.seal(code, map, t);
      const back = await SXSealSync.open(code, x.payload, x.meta), other = await SXSealSync.open(SXSealSync.make(), x.payload, x.meta);
      const [h1, h2] = Object.keys(x.payload), swapped = await SXSealSync.open(code, {[h1]: x.payload[h2], [h2]: x.payload[h1]}, x.meta);
      const older = await SXSealSync.open(code, x.payload, {[h1]: 99, [h2]: x.meta[h2]});
      const slipped = await SXSealSync.open(code, {...x.payload, gm_evil: "x"}, x.meta);
      return {same: JSON.stringify(x) === JSON.stringify(y), back: back.payload, times: back.meta, other: [Object.keys(other.payload).length, other.bad],
              swapped: [Object.keys(swapped.payload).length, swapped.bad], older: older.bad, slipped: "gm_evil" in slipped.payload, names: Object.keys(x.payload).join()}; }""")
    assert out["same"] and out["back"] == {"a": "one", "b": "two"} and out["times"] == {"a": 5, "b": 6}
    assert out["other"] == [0, 2] and out["swapped"] == [0, 2] and out["older"] == 1 and not out["slipped"] and "a" not in out["names"].split(",")


def test_every_device_and_the_code_lost_and_the_life_comes_back(world):
    phone = device(world, ME | {"gm_fake_note": json.dumps(SECRET)})
    sync(phone)
    assert until(lambda: on_disk(world[3], SECRET))
    do_seal(phone)
    assert until(lambda: state(world)["sealed"])
    phone.context.close()                                              # lost, and nobody wrote the code down
    new = device(world, {})
    sync(new)
    assert until(lambda: new.evaluate("() => !!(JSON.parse(localStorage.getItem('gm_sync_seal') || '{}') || {}).before"))
    new.evaluate("() => gmFamilyAsk()")
    new.get_by_text("I do not have the code").click()
    new.get_by_role("button", name="Go back to before sealing").click()
    new.get_by_role("button", name="Bring it back").click()
    assert until(lambda: reads(new, "gm_fake_note") == json.dumps(SECRET)) and not state(world)["sealed"] and not new.errors


def test_a_trusted_person_and_the_machine_open_it_together_and_neither_alone(world):
    phone = device(world, ME | {"gm_fake_note": json.dumps(SECRET)})
    sync(phone)
    assert until(lambda: on_disk(world[3], SECRET))
    code = do_seal(phone)
    assert until(lambda: ways(world) == {"code"})
    phone.evaluate("() => gmSealPerson()")
    piece = phone.inner_text("#gmPiece")
    phone.get_by_role("button", name="They have it").click()
    phone.fill("#gmBackIn", "AAAA-AAAA")
    phone.get_by_role("button", name="Check", exact=True).click()
    assert until(lambda: "not the same" in phone.inner_text("#gmBackSay")) and "person" not in ways(world)
    phone.fill("#gmBackIn", piece[-9:])
    phone.get_by_role("button", name="Check", exact=True).click()
    assert until(lambda: "person" in ways(world))
    half = phone.evaluate("() => fetch('/sync/seal?user=me&half=1', {headers: {Authorization: 'Bearer fake-device-token'}}).then(r => r.json()).then(j => j.machine_half)")
    assert code not in (piece, half) and code.replace("-", "") != half and phone.evaluate("a => SXSealSync.join(a[0], a[1])", [piece, half]) == code
    phone.context.close()
    new = device(world, {})
    sync(new)
    assert until(lambda: new.evaluate("() => !!(JSON.parse(localStorage.getItem('gm_sync_seal') || '{}') || {}).half"))
    new.evaluate("() => gmFamilyAsk()")
    new.fill("#gmFamIn", piece)
    new.get_by_text("I do not have the code").click()
    new.get_by_role("button", name="Open with their piece").click()
    assert until(lambda: reads(new, "gm_fake_note") == json.dumps(SECRET)) and state(world)["sealed"]


def test_turned_off_on_one_device_the_others_follow_but_never_on_the_machines_word(world):
    phone = device(world, ME | {"gm_fake_note": json.dumps(SECRET)})
    sync(phone)
    assert until(lambda: on_disk(world[3], SECRET))
    code = do_seal(phone)
    assert until(lambda: state(world)["sealed"])
    pad = device(world, ME)
    pad.evaluate("c => gmFamilySet(c)", code)
    assert until(lambda: "device" in ways(world))
    # the machine (or a thief in it) claims the seal is gone: the pad sends nothing readable and asks
    ask(world, do="undo", turn=1)
    pad.evaluate("t => localStorage.setItem('gm_pad_note', t)", json.dumps(LATER))
    sync(pad)
    pad.wait_for_selector("#gmMoveBar button")
    assert "Did you turn that off" in pad.inner_text("#gmMoveBar") and not on_disk(world[3], LATER)
    pad.get_by_role("button", name="No, seal it again").click()
    assert until(lambda: state(world)["sealed"]) and not on_disk(world[3], LATER)
    # the person turns it off themselves: the other device follows without a question, and both still sync
    sync(phone)
    assert until(lambda: phone.evaluate("() => SXSealSync.turn()") == 3)
    phone.evaluate("() => gmSealOff()")
    phone.get_by_role("button", name="Turn it off").click()
    assert until(lambda: not state(world)["sealed"])
    sync(pad)
    assert until(lambda: not pad.evaluate("() => SXSealSync.on()")) and reads(pad, "gm_fake_note") == json.dumps(SECRET)
    assert until(lambda: (sync(pad), time.sleep(1), "gm_fake_note" in state(world)["payload"])[2]) and not state(world)["sealed"]
    assert not phone.errors and not pad.errors
