"""Provider keys sealed at rest (doc 105 gap G9; threat model `provider-keys`).

The AI provider keys (every *_API_KEY in local/compose/.env, plus the AWS pair) leave the plain .env for ONE sealed file,
AES-256-GCM under a 256-bit key file kept apart from it. `./securax up` opens it into its own environment only, so the
model router reads its keys from its environment as before and no key is ever written to disk in plain text.

    ./securax keys seal       move the keys from .env into the sealed file and blank them in .env (prints names, never values)
    ./securax keys status     sealed, locked, plain or none, and the names of the sealed keys

    python3 governance/keystore.py migrate [--env-file F]   what `keys seal` runs
    python3 governance/keystore.py status  [--env-file F]
    python3 governance/keystore.py state   [--env-file F]   one word for the start script: sealed | locked | plain | none
    python3 governance/keystore.py has-store                exit 0 when a sealed file exists (the start script seals new .env keys then)
    python3 governance/keystore.py export-env               shell `export K='v'` lines for the start script to eval (never to a file)

Where: SECURAX_KEYSTORE (default ~/.securax/provider-keys.sealed) and SECURAX_KEYSTORE_KEYFILE (default
~/.securax/keys/provider-keys.key). Move the key file to a USB stick, like the backup key, and point the setting at it: a
copied disk then shows no provider key at all. Lose the key file and the sealed keys are gone: put them in .env again and
run `./securax keys seal` (the store is re-made under a new key only when you remove the old files yourself).

Needs the `cryptography` package (already used by the gateway and estate-sync); without it, sealing refuses in plain words.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import secrets
import shlex
import stat
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_ENV = ROOT / "local" / "compose" / ".env"
AAD = b"securax-provider-keys-v1"
_NAME = re.compile(r"^(?:[A-Z][A-Z0-9_]*_API_KEY|AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY)$")
# *_API_KEY names that are NOT provider keys: the gateway's own upstream key is the router master key, set elsewhere.
_NOT_PROVIDER = {"UPSTREAM_API_KEY"}


class Locked(Exception):
    """The sealed store exists but cannot be opened. The message is plain words and never carries a key value."""


def is_provider_key(name: str) -> bool:
    return bool(_NAME.match(name)) and name not in _NOT_PROVIDER


def store_path() -> pathlib.Path:
    return pathlib.Path(os.path.expanduser(os.environ.get("SECURAX_KEYSTORE") or "~/.securax/provider-keys.sealed"))


def key_path() -> pathlib.Path:
    return pathlib.Path(os.path.expanduser(os.environ.get("SECURAX_KEYSTORE_KEYFILE") or "~/.securax/keys/provider-keys.key"))


def _aesgcm():
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    except ImportError as e:            # pragma: no cover - the CI and the gateway image both carry it
        raise Locked("the `cryptography` package is missing: run  pip install cryptography  and try again") from e
    return AESGCM


def _read_key(create: bool = False) -> bytes:
    kp = key_path()
    if not kp.exists():
        if not create:
            raise Locked(f"the key file is missing ({kp}): plug in the stick that holds it, or set SECURAX_KEYSTORE_KEYFILE")
        kp.parent.mkdir(parents=True, exist_ok=True)
        fd = os.open(str(kp), os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as fh:
            fh.write(secrets.token_hex(32) + "\n")          # 256 random bits
    if stat.S_IMODE(kp.stat().st_mode) & 0o077:
        raise Locked(f"the key file {kp} can be read by other users: run  chmod 600 {kp}  and try again")
    try:
        key = bytes.fromhex(kp.read_text().strip())
    except ValueError:
        key = b""
    if len(key) != 32:
        raise Locked(f"the key file {kp} is not a 256-bit key (64 hex characters)")
    return key


def _write_private(path: pathlib.Path, data: str) -> None:
    """Atomic, owner-only write: a crash leaves the old file or the new one, never half of either."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix="." + path.name + ".")
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, "w") as fh:
            fh.write(data)
        os.replace(tmp, path)
    except BaseException:
        pathlib.Path(tmp).unlink(missing_ok=True)
        raise


def seal(keys: dict[str, str]) -> None:
    aes = _aesgcm()(_read_key(create=True))
    nonce = secrets.token_bytes(12)                          # fresh per write: never reuse a nonce under one key
    ct = aes.encrypt(nonce, json.dumps(keys, sort_keys=True).encode(), AAD)
    _write_private(store_path(), json.dumps({"v": 1, "alg": "AES-256-GCM", "nonce": nonce.hex(), "ct": ct.hex()}) + "\n")


def unseal() -> dict[str, str]:
    sp = store_path()
    if not sp.exists():
        return {}
    key = _read_key()
    try:
        doc = json.loads(sp.read_text())
        out = json.loads(_aesgcm()(key).decrypt(bytes.fromhex(doc["nonce"]), bytes.fromhex(doc["ct"]), AAD))
    except Locked:
        raise
    except Exception:
        raise Locked(f"the sealed keys ({sp}) do not open with this key file: it is the wrong key, or the file was changed") from None
    return {k: str(v) for k, v in out.items() if is_provider_key(k)}


def _env_lines(env_file: pathlib.Path) -> list[str]:
    return env_file.read_text(encoding="utf-8").splitlines(keepends=True) if env_file.exists() else []


def _plain_keys(env_file: pathlib.Path) -> dict[str, str]:
    found = {}
    for line in _env_lines(env_file):
        s = line.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        k = k.strip()
        v = v.split(" #", 1)[0].strip().strip('"').strip("'")    # a trailing comment is not part of the value
        if is_provider_key(k) and v:
            found[k] = v
    return found


def state(env_file: pathlib.Path = DEFAULT_ENV) -> str:
    """plain: a provider key is still in .env (warned about even beside a sealed store); locked: the store does not open;
    sealed: keys come from the store only; none: no provider keys anywhere (local model only)."""
    if _plain_keys(env_file):
        return "plain"
    if not store_path().exists():
        return "none"
    try:
        unseal()
    except Locked:
        return "locked"
    return "sealed"


def migrate(env_file: pathlib.Path) -> int:
    plain = _plain_keys(env_file)
    if not plain:
        print("No provider keys in .env to move." + (" They are already sealed." if store_path().exists() else ""))
        return 0
    try:
        merged = {**unseal(), **plain}
        seal(merged)
        if unseal() != merged:                               # read back before touching .env: never lose a key
            raise Locked("the sealed file did not read back the same keys")
    except Locked as e:
        print(f"Nothing was changed: {e}.", file=sys.stderr)
        return 1
    out = []
    for line in _env_lines(env_file):
        k = line.split("=", 1)[0].strip() if "=" in line and not line.lstrip().startswith("#") else ""
        if k in plain:                                       # blank the value, keep any trailing comment
            line = f"{k}=" + (("  #" + line.split(" #", 1)[1]) if " #" in line else "\n")
        out.append(line)
    _write_private(env_file, "".join(out))
    print(f"Sealed {len(plain)} provider key(s): {', '.join(sorted(plain))}. They are blanked in .env.\n"
          f"  Sealed file: {store_path()}\n  Key file:    {key_path()}\n"
          "  Copy the key file OFF this machine (a USB stick or your password manager), then point SECURAX_KEYSTORE_KEYFILE at it.\n"
          "  Restart to use them:  ./securax up")
    return 0


def status(env_file: pathlib.Path) -> int:
    st = state(env_file)
    words = {"sealed": "Provider keys are sealed at rest.",
             "plain": "WARNING: provider keys are still in plain text in .env. Seal them:  ./securax keys seal",
             "locked": "The sealed provider keys are locked: cloud models stay off until the key file is back.",
             "none": "No provider keys set: only the local model answers."}
    print(words[st])
    if st == "locked":
        try:
            unseal()
        except Locked as e:
            print(f"  Why: {e}.")
    elif st in ("sealed", "plain") and store_path().exists():
        try:
            print("  Sealed: " + (", ".join(sorted(unseal())) or "none"))
        except Locked as e:
            print(f"  Sealed store: locked ({e}).")
    if st == "plain":
        print("  In .env: " + ", ".join(sorted(_plain_keys(env_file))))
    return 0


def export_env() -> int:
    try:
        keys = unseal()
    except Locked as e:
        print(f"provider keys locked: {e}", file=sys.stderr)
        return 1
    for k, v in sorted(keys.items()):
        print(f"export {k}={shlex.quote(v)}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["migrate", "status", "state", "export-env", "has-store"])
    ap.add_argument("--env-file", default=str(DEFAULT_ENV))
    a = ap.parse_args(argv)
    env = pathlib.Path(a.env_file)
    if a.cmd == "migrate":
        return migrate(env)
    if a.cmd == "status":
        return status(env)
    if a.cmd == "has-store":
        return 0 if store_path().exists() else 1
    if a.cmd == "state":
        print(state(env))
        return 0
    return export_env()


if __name__ == "__main__":
    sys.exit(main())
