#!/usr/bin/env python3
"""A second home for the code that does not depend on GitHub, or on anyone remembering (doc 131).

    python3 tools/code_copy.py pack OUTDIR           every branch and tag, sealed, in parts, with this file and a page that says how
    python3 tools/code_copy.py restore URL OUTDIR    fetch the copy, check it, open it, and clone it into OUTDIR

It is kept on Cloudflare Pages, a different company from GitHub. The parts are encrypted (AES-256-CTR, then an HMAC-SHA256 over all of
it), so their address may be public while the code is private. The key, CODE_COPY_KEY, sits in the private settings of the owner's own
Cloudflare project, next to the watermark's key; lose GitHub, sign in to Cloudflare, copy the key, run restore. This file travels with
the copy, so a restore needs only Python, git and openssl. Every run ends with a real restore, compared commit by commit.
Not in the copy: issues, pull request talk, secrets, and the owner's vault (that is backed up on its own).
"""
from __future__ import annotations

import getpass
import hashlib
import hmac
import json
import os
import pathlib
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

PART = 20 * 1024 * 1024          # Cloudflare Pages takes files up to 25 MiB
PAGE = """<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width">
<title>Sealed copy</title><body style="font:17px/1.6 system-ui;max-width:36em;margin:3em auto;padding:0 16px"><h1>A sealed copy</h1>
<p>Its owner opens it with: <code>python3 code_copy.py restore THIS-ADDRESS FOLDER</code> (<a href="code_copy.py">code_copy.py</a>), and the
key kept in their own Cloudflare project settings. Without the key it is noise.</p></body></html>
"""


def _keys(key: str) -> tuple[str, bytes]:
    if not re.fullmatch(r"[0-9a-f]{64}", key):
        raise ValueError("that is not the copy's key (64 characters, 0-9 and a-f)")
    k = bytes.fromhex(key)
    return hmac.new(k, b"encrypt", hashlib.sha256).hexdigest(), hmac.new(k, b"authenticate", hashlib.sha256).digest()


def _git(*a: str, cwd: pathlib.Path | None = None) -> str:
    return subprocess.run(["git", *a], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()


def _aes(src: pathlib.Path, dst: pathlib.Path, enc: str, iv: str) -> None:       # CTR: the same step seals and opens
    subprocess.run(["openssl", "enc", "-aes-256-ctr", "-K", enc, "-iv", iv, "-in", str(src), "-out", str(dst)], check=True, capture_output=True)


def _mac(path: pathlib.Path, auth: bytes, iv: str) -> str:
    m = hmac.new(auth, iv.encode(), hashlib.sha256)
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            m.update(b)
    return m.hexdigest()


def pack(repo: pathlib.Path, out: pathlib.Path, key: str) -> dict:
    enc, auth = _keys(key)
    if _git("rev-parse", "--is-shallow-repository", cwd=repo) == "true":
        raise ValueError("this checkout holds only recent history; a copy needs all of it")
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        t = pathlib.Path(d)
        _git("init", "-q", "--bare", "-b", "main", str(t / "all.git"))
        remote = bool(_git("for-each-ref", "--count=1", "refs/remotes/origin", cwd=repo))
        _git("fetch", "-q", str(repo.resolve()), "+refs/remotes/origin/*:refs/heads/*" if remote else "+refs/heads/*:refs/heads/*", "+refs/tags/*:refs/tags/*", cwd=t / "all.git")
        subprocess.run(["git", "update-ref", "-d", "refs/heads/HEAD"], cwd=t / "all.git", check=False, capture_output=True)   # origin/HEAD, not a branch
        _git("bundle", "create", str(t / "code.bundle"), "--all", "HEAD", cwd=t / "all.git")
        iv = secrets.token_hex(16)
        _aes(t / "code.bundle", t / "sealed", enc, iv)
        parts, i = [], 0
        with open(t / "sealed", "rb") as f:
            while b := f.read(PART):
                (out / f"part-{i:03d}.bin").write_bytes(b)
                parts.append(hashlib.sha256(b).hexdigest())
                i += 1
        m = {"kind": "securax-code-copy", "version": 1, "commit": _git("rev-parse", "main", cwd=t / "all.git"),
             "refs": len(_git("for-each-ref", "--format=%(refname)", cwd=t / "all.git").splitlines()),
             "made": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "iv": iv, "mac": _mac(t / "sealed", auth, iv), "parts": parts}
    (out / "copy.json").write_text(json.dumps(m, indent=1) + "\n", "utf-8")
    (out / "index.html").write_text(PAGE, "utf-8")
    (out / "_headers").write_text("/*\n  X-Robots-Tag: noindex\n  Cache-Control: no-store\n", "utf-8")
    shutil.copy(__file__, out / "code_copy.py")
    return m


def _fetch(url: str) -> bytes:
    if not url.startswith("https://"):
        raise ValueError("give the copy's https:// address")
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "code-copy"}), timeout=120) as r:  # noqa: S310 - https only, checked above
        return r.read()


def restore(url: str, out: pathlib.Path, key: str, fetch=_fetch, want: str = "") -> dict:
    enc, auth = _keys(key)
    if out.exists() and any(out.iterdir()):
        raise ValueError(f"{out} is not empty: nothing was touched")
    base = url.rstrip("/")
    m = json.loads(fetch(base + "/copy.json"))
    if m.get("kind") != "securax-code-copy" or not re.fullmatch(r"[0-9a-f]{32}", str(m.get("iv"))):
        raise ValueError("there is no copy at that address")
    if want and m["commit"] != want:
        raise ValueError("the newest copy is not served yet")
    with tempfile.TemporaryDirectory() as d:
        t = pathlib.Path(d)
        with open(t / "sealed", "wb") as f:
            for i, h in enumerate(m["parts"]):
                b = fetch(f"{base}/part-{i:03d}.bin")
                if hashlib.sha256(b).hexdigest() != h:
                    raise ValueError(f"part {i} arrived damaged")
                f.write(b)
        if not hmac.compare_digest(_mac(t / "sealed", auth, m["iv"]), m["mac"]):
            raise ValueError("the key does not fit this copy, or the copy was changed")
        _aes(t / "sealed", t / "code.bundle", enc, m["iv"])
        _git("clone", "-q", str(t / "code.bundle"), str(out))
    if _git("rev-parse", "HEAD", cwd=out) != m["commit"]:
        raise ValueError("the copy opened, but its newest commit is not the one it promised")
    _git("fsck", "--connectivity-only", cwd=out)
    return m


def main(argv: list[str]) -> int:
    if len(argv) == 2 and argv[0] == "pack":
        m = pack(pathlib.Path.cwd(), pathlib.Path(argv[1]), os.environ.get("CODE_COPY_KEY", ""))
        print(f"Sealed {m['refs']} branches and tags at {m['commit'][:12]} in {len(m['parts'])} part(s).")
        return 0
    if len(argv) == 3 and argv[0] == "restore":
        key = os.environ.get("CODE_COPY_KEY") or getpass.getpass("The key (CODE_COPY_KEY in your Cloudflare project settings): ").strip()
        want, tries = os.environ.get("CODE_COPY_WANT", ""), int(os.environ.get("CODE_COPY_TRIES", "1"))
        for i in range(tries):
            try:
                m = restore(argv[1], pathlib.Path(argv[2]), key, want=want)
                print(f"Restored: {m['commit'][:12]}, made {m['made']}, {m['refs']} branches and tags. It is a normal git folder: {argv[2]}")
                return 0
            except (OSError, ValueError, subprocess.CalledProcessError) as e:
                why = e if isinstance(e, ValueError) else type(e).__name__
                if i == tries - 1:
                    print(f"NOT restored: {why}")
                    return 1
                time.sleep(15)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
