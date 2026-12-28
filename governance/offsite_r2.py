#!/usr/bin/env python3
"""The locked backups, kept by a second provider: an object store that speaks S3 (Cloudflare R2), so a lost server or a lost
provider account does not take them (doc 131).

    ./securax backup offsite-r2 setup          reads four lines: endpoint, bucket, key id, secret (never typed on the command line)
    ./securax backup offsite-r2 status         what is there, and how old the newest copy is
    ./securax backup offsite-r2 fetch DIR      bring the newest copies back (a new machine; the quarterly drill)
    ./securax backup offsite-r2 code DIR       bring the newest sealed copy of SecuRAX's own code back, so a rebuild needs no GitHub

Every ./securax backup sends its new file by itself. Only files that are already ENCRYPTED leave (…tar.gz.gpg and the locked vault), and
the key that opens them is never sent. A copy counts only after it was read back and matched. The store's own lock rule keeps each copy
for 30 days whatever this machine asks, so an intruder here cannot delete them. Standard library only. Exit codes: 0 done, 1 not, 2 bad usage.
"""
from __future__ import annotations

import datetime
import hashlib
import hmac
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import online  # noqa: E402

KEYS = ("OFFSITE_R2_ENDPOINT", "OFFSITE_R2_BUCKET", "OFFSITE_R2_KEY_ID", "OFFSITE_R2_SECRET")
BACKUP = re.compile(r"^securax-\d{8}-\d{6}\.tar\.gz\.gpg$")          # never a plain file, never a -SUSPECT one
VAULT = "securax-vault.sealed"
STORED = re.compile(r"^(backups/securax-\d{8}-\d{6}\.tar\.gz\.gpg|vault/\d{8}-\d{6}-[0-9a-f]{12}\.sealed|code/\d{8}-\d{6}-[0-9a-f]{12}\.bundle\.gpg)$")
MOST = 1 << 30                                                       # one file, 1 GB: a backup is under a megabyte


class Problem(Exception):
    pass


def config() -> list[str]:
    return [online.env_get(k) for k in KEYS]


def ready() -> bool:
    return all(config())


def _mac(key: bytes, text: str) -> bytes:
    return hmac.new(key, text.encode(), hashlib.sha256).digest()


def sign(method: str, url: str, body: bytes, key_id: str, secret: str, now: datetime.datetime) -> dict[str, str]:
    """AWS Signature Version 4, region auto, service s3: the secret signs, and is never sent."""
    u = urllib.parse.urlsplit(url)
    stamp, day, digest = now.strftime("%Y%m%dT%H%M%SZ"), now.strftime("%Y%m%d"), hashlib.sha256(body).hexdigest()
    head = {"host": u.netloc, "x-amz-content-sha256": digest, "x-amz-date": stamp}
    names = ";".join(sorted(head))
    canon = "\n".join([method, u.path or "/", u.query, *(f"{k}:{head[k]}" for k in sorted(head)), "", names, digest])
    scope = f"{day}/auto/s3/aws4_request"
    to_sign = "\n".join(["AWS4-HMAC-SHA256", stamp, scope, hashlib.sha256(canon.encode()).hexdigest()])
    k = _mac(_mac(_mac(_mac(("AWS4" + secret).encode(), day), "auto"), "s3"), "aws4_request")
    sig = hmac.new(k, to_sign.encode(), hashlib.sha256).hexdigest()
    return {**{n: v for n, v in head.items() if n != "host"}, "Authorization": f"AWS4-HMAC-SHA256 Credential={key_id}/{scope}, SignedHeaders={names}, Signature={sig}"}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):                             # a signed request goes to the one address it was made for
        return None


def call(method: str, path: str = "", query: str = "", body: bytes = b"") -> bytes:
    end, bucket, key_id, secret = config()
    if not all((end, bucket, key_id, secret)):
        raise Problem("no off-site store is set up")
    if not re.fullmatch(r"https://[a-z0-9.-]+", end.rstrip("/")):
        raise Problem("the off-site address must be https://…")
    url = f"{end.rstrip('/')}/{bucket}" + (f"/{path}" if path else "") + (f"?{query}" if query else "")
    req = urllib.request.Request(url, data=body if method == "PUT" else None, method=method,
                                 headers=sign(method, url, body, key_id, secret, datetime.datetime.now(datetime.timezone.utc)))
    try:
        with urllib.request.build_opener(_NoRedirect).open(req, timeout=120) as r:
            data = r.read(MOST + 1)
    except urllib.error.HTTPError as e:
        why = {401: "the key was refused", 403: "the key was refused, or the file is still locked", 404: "no such bucket or file", 409: "that copy is locked and stays as it is"}.get(e.code, "the store said no")
        raise Problem(f"{why} (HTTP {e.code})") from None
    except (urllib.error.URLError, OSError) as e:
        raise Problem(f"the store did not answer ({type(e).__name__})") from None
    if len(data) > MOST:
        raise Problem("a stored file is far too large to be ours")
    return data


def stored() -> list[tuple[str, int]]:
    """Our own files in the store, oldest name first. Any other name is ignored, so a planted one is never written to this disk."""
    out, more = [], ""
    for _ in range(50):
        x = call("GET", query=("continuation-token=" + urllib.parse.quote(more, safe="") + "&" if more else "") + "list-type=2").decode("utf-8", "replace")
        for item in re.findall(r"<Contents>(.*?)</Contents>", x, re.S):
            k, n = re.search(r"<Key>(.*?)</Key>", item), re.search(r"<Size>(\d+)</Size>", item)
            if k and n and STORED.match(k.group(1)):
                out.append((k.group(1), int(n.group(1))))
        t = re.search(r"<NextContinuationToken>(.*?)</NextContinuationToken>", x)
        if not t:
            break
        more = t.group(1)
    return sorted(out)


def push(folder: pathlib.Path) -> list[str]:
    """Send what the store does not have yet; each is read back and compared before it counts."""
    have, sent = {k for k, _ in stored()}, []
    todo = [(f"backups/{f.name}", f) for f in sorted(folder.iterdir()) if f.is_file() and BACKUP.match(f.name)]
    v = folder / VAULT
    if v.is_file():
        mark = hashlib.sha256(v.read_bytes()).hexdigest()[:12]       # the vault keeps one name here and a new one there: a locked copy cannot be replaced
        if not any(k.endswith(f"-{mark}.sealed") for k in have):
            todo.append((f"vault/{datetime.datetime.now(datetime.timezone.utc):%Y%m%d-%H%M%S}-{mark}.sealed", v))
    for key, f in todo:
        if key in have:
            continue
        if f.stat().st_size > MOST:
            raise Problem(f"{f.name} is over 1 GB: not sent")
        data = f.read_bytes()
        call("PUT", key, body=data)
        if not hmac.compare_digest(hashlib.sha256(call("GET", key)).digest(), hashlib.sha256(data).digest()):
            raise Problem(f"{f.name} did not come back the same")
        sent.append(key)
    return sent


def code_due(head: str, now: datetime.datetime | None = None) -> bool:
    """One sealed copy of the code a day at most, and only when the code changed since the newest one."""
    now = now or datetime.datetime.now(datetime.timezone.utc)
    c = [k for k, _ in stored() if k.startswith("code/")]
    return bool(re.fullmatch(r"[0-9a-f]{12,64}", head)) and not (c and (c[-1].endswith(f"-{head[:12]}.bundle.gpg") or c[-1][5:13] == f"{now:%Y%m%d}"))


def code_push(f: pathlib.Path, head: str, now: datetime.datetime | None = None) -> str:
    """Send the sealed bundle, read it back, then drop copies older than the lock (31 days), never the newest three."""
    now = now or datetime.datetime.now(datetime.timezone.utc)
    data = f.read_bytes()
    if data[:4] == b"# v2" or data[:4] == b"# v3" or not data:
        raise Problem("the code copy is not sealed: not sent")
    if len(data) > MOST:
        raise Problem("the code copy is over 1 GB: not sent")
    key = f"code/{now:%Y%m%d-%H%M%S}-{head[:12]}.bundle.gpg"
    call("PUT", key, body=data)
    if not hmac.compare_digest(hashlib.sha256(call("GET", key)).digest(), hashlib.sha256(data).digest()):
        raise Problem("the code copy did not come back the same")
    old = f"code/{now - datetime.timedelta(days=31):%Y%m%d}"
    for k in [k for k, _ in stored() if k.startswith("code/")][:-3]:
        if k[:13] < old:
            try:
                call("DELETE", k)
            except Problem:
                pass                                                  # still locked: the next night tries again
    return key


def code_fetch(folder: pathlib.Path) -> pathlib.Path | None:
    c = [k for k, _ in stored() if k.startswith("code/")]
    if not c:
        return None
    folder.mkdir(parents=True, exist_ok=True)
    to = folder / c[-1].split("/")[1]
    to.touch(mode=0o600)
    to.write_bytes(call("GET", c[-1]))
    return to


def fetch(folder: pathlib.Path) -> list[pathlib.Path]:
    """The newest backup and the newest locked vault, back on this disk, readable by you only."""
    names, out = [k for k, _ in stored()], []
    folder.mkdir(parents=True, exist_ok=True)
    for kind in ("backups/", "vault/"):
        mine = [k for k in names if k.startswith(kind)]
        if mine:
            to = folder / (VAULT if kind == "vault/" else mine[-1].split("/")[1])
            part = to.with_name(to.name + ".part")
            part.touch(mode=0o600)
            part.write_bytes(call("GET", mine[-1]))
            part.replace(to)
            out.append(to)
    return out


def main(argv: list[str]) -> int:
    cmd = argv[0] if argv else "status"
    try:
        if cmd == "setup":
            vals = [sys.stdin.readline().strip() for _ in KEYS]
            if not all(vals) or any(re.search(r"\s", v) for v in vals):
                print("Four lines are needed: endpoint, bucket, key id, secret.")
                return 2
            before = config()
            online.env_set(dict(zip(KEYS, vals)))
            try:
                n = len(stored())
            except Problem:
                online.env_set(dict(zip(KEYS, before)))              # a wrong key changes nothing
                raise
            print(f"✔ The off-site store answers ({n} copies there). Every encrypted backup goes there from now on.")
        elif cmd == "push" and len(argv) == 2:
            sent = push(pathlib.Path(argv[1]).expanduser())
            print(f"✔ Sent to the second provider and read back: {len(sent)} new" if sent else "✔ The second provider already has everything")
        elif cmd == "fetch" and len(argv) == 2:
            got = fetch(pathlib.Path(argv[1]).expanduser())
            print("\n".join(f"✔ {f}" for f in got) or "Nothing is stored there yet.")
            return 0 if got else 1
        elif cmd == "code" and len(argv) == 2:
            f = code_fetch(pathlib.Path(argv[1]).expanduser())
            print(f"✔ {f}" if f else "No copy of the code is stored there yet.")
            return 0 if f else 1
        elif cmd == "code-due" and len(argv) == 2:
            return 0 if code_due(argv[1]) else 1
        elif cmd == "code-push" and len(argv) == 3:
            print(f"✔ SecuRAX's own code, sealed, is at the second provider too: {code_push(pathlib.Path(argv[1]), argv[2])}")
        elif cmd == "ready":
            return 0 if ready() else 1
        elif cmd == "status":
            if not ready():
                print("No off-site store yet.")
                return 1
            s = [k for k, _ in stored()]
            b = [k for k in s if k.startswith("backups/")]
            print(f"Backups there: {len(b)}, newest {b[-1].split('/')[1] if b else 'none yet'} · locked vault copies: {sum(k.startswith('vault/') for k in s)} · sealed code copies: {sum(k.startswith('code/') for k in s)}")
        else:
            print(__doc__)
            return 2
    except Problem as e:
        print(f"✗ Off-site: {e}. The copy on this machine is fine.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
