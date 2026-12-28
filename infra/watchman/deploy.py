#!/usr/bin/env python3
"""Put the outside watchman on Cloudflare, or bring it up to date (doc 142). Run it from a machine that may manage the account:

    CLOUDFLARE_API_TOKEN=... python3 infra/watchman/deploy.py KEYFILE     KEYFILE gets the two lines ./securax watchman setup reads

It makes one small program, one small store and a clock that looks every two minutes; all of it fits the free plan. The key is made here, kept in KEYFILE
(readable by you only) and in the program's secrets, and never printed. Running it again keeps the key when KEYFILE exists. Standard library only.
"""
import json
import os
import pathlib
import secrets
import sys
import urllib.request

API, NAME, STORE = "https://api.cloudflare.com/client/v4", os.environ.get("WATCHMAN_NAME", "watchman"), "watchman-state"


def call(method: str, path: str, body=None, ctype: str = "application/json"):
    data = body if isinstance(body, bytes) else None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(API + path, data=data, method=method, headers={"Authorization": "Bearer " + os.environ.get("CLOUDFLARE_API_TOKEN", "from-the-proxy"), "Content-Type": ctype})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())["result"]


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    keep = pathlib.Path(sys.argv[1])
    acc = "/accounts/" + (os.environ.get("CLOUDFLARE_ACCOUNT_ID") or call("GET", "/accounts")[0]["id"])
    key = keep.read_text().split()[1] if keep.exists() else secrets.token_urlsafe(48)
    spaces = {n["title"]: n["id"] for n in call("GET", f"{acc}/storage/kv/namespaces?per_page=100")}
    ns = spaces.get(STORE) or call("POST", f"{acc}/storage/kv/namespaces", {"title": STORE})["id"]
    meta = {"main_module": "worker.js", "compatibility_date": "2026-11-01", "observability": {"enabled": False},
            "bindings": [{"type": "kv_namespace", "name": "STATE", "namespace_id": ns}, {"type": "secret_text", "name": "WATCHMAN_KEY", "text": key}]}
    b = "x" + secrets.token_hex(12)
    form = "".join(f'--{b}\r\nContent-Disposition: form-data; name="{n}"{f}\r\nContent-Type: {t}\r\n\r\n{v}\r\n' for n, f, t, v in [
        ("metadata", "", "application/json", json.dumps(meta)),
        ("worker.js", '; filename="worker.js"', "application/javascript+module", (pathlib.Path(__file__).parent / "worker.js").read_text("utf-8"))]) + f"--{b}--\r\n"
    call("PUT", f"{acc}/workers/scripts/{NAME}", form.encode(), f"multipart/form-data; boundary={b}")
    call("PUT", f"{acc}/workers/scripts/{NAME}/schedules", [{"cron": "*/2 * * * *"}])
    call("POST", f"{acc}/workers/scripts/{NAME}/subdomain", {"enabled": True, "previews_enabled": False})
    url = f"https://{NAME}.{call('GET', f'{acc}/workers/subdomain')['subdomain']}.workers.dev"
    fd = os.open(keep, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(f"{url}\n{key}\n")
    print("The watchman is in place. Its address and key are in the file you named; give them to the server:  ./securax watchman setup < FILE")
    return 0


if __name__ == "__main__":
    sys.exit(main())
