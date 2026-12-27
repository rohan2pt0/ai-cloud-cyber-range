"""Provider keys sealed at rest (doc 105 gap G9; threat model `provider-keys`).

The AI provider keys (every *_API_KEY in local/compose/.env, plus the AWS pair) leave the plain .env for ONE sealed file,
AES-256-GCM under a 256-bit key file kept apart from it. `./securax up` opens it into its own environment only, so the
model router reads its keys from its environment as before and no key is ever written to disk in plain text.

    ./securax keys seal       move the keys from .env into the sealed file and blank them in .env (prints names, never values)
    ./securax keys status     sealed, locked, plain or none, and the names of the sealed keys
    ./securax keys add NAME   keep any other secret in the same vault (typed hidden, or piped in); keys show NAME reads it back
    ./securax keys breakglass make three emergency codes, any two of which open the vault if this machine is gone
    ./securax keys breakglass-test   type two of them: proves they work, today, without changing anything
    ./securax keys recover FILE      on a new machine: the copy of the vault and two codes bring every key back

    python3 governance/keystore.py migrate [--env-file F]   what `keys seal` runs
    python3 governance/keystore.py status  [--env-file F]
    python3 governance/keystore.py state   [--env-file F]   one word for the start script: sealed | locked | plain | none
    python3 governance/keystore.py has-store                exit 0 when a sealed file exists (the start script seals new .env keys then)
    python3 governance/keystore.py export-env               shell `export K='v'` lines for the start script to eval (never to a file)

Where: SECURAX_KEYSTORE (default ~/.securax/provider-keys.sealed) and SECURAX_KEYSTORE_KEYFILE (default
~/.securax/keys/provider-keys.key). Move the key file to a USB stick, like the backup key, and point the setting at it: a
copied disk then shows no provider key at all. Lose the key file, or the whole machine, and two of your three emergency codes
open the vault on a new one. A locked copy of the vault sits beside the backups and goes wherever they go.

Needs the `cryptography` package (already used by the gateway and estate-sync); without it, sealing refuses in plain words.
"""
from __future__ import annotations

import argparse
import contextlib
import datetime
import getpass
import hashlib
import hmac
import json
import os
import pathlib
import re
import secrets
import shlex
import stat
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))      # it also runs as a script and is loaded by path
import breakglass  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_ENV = ROOT / "local" / "compose" / ".env"
AAD = b"securax-provider-keys-v1"
_NAME = re.compile(r"^(?:[A-Z][A-Z0-9_]*_API_KEY|AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY)$")
# *_API_KEY names that are NOT provider keys: the gateway's own upstream key is the router master key, set elsewhere.
_NOT_PROVIDER = {"UPSTREAM_API_KEY"}


# The vault, version 2 (envelope encryption, as a cloud KMS does it). One random data key locks the secrets. That data key is itself
# locked once per WAY IN: this machine's key file, and the emergency codes (breakglass.py). Losing one way in loses nothing, and adding a
# secret needs only one of them. Only AES-256 and SHA-256 are used, no public-key step, so a future quantum computer gains nothing.
WRAP_AAD, BG_INFO = b"securax-vault-wrap-v2:", b"securax-vault-breakglass-v2"
_ANY = re.compile(r"[A-Z][A-Z0-9_]{2,63}")
BACKUP_KEY = "SECURAX_BACKUP_KEY"             # the key of the encrypted backups lives in here too: two codes bring back everything
TEST_DAYS = 90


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


def _enc(key: bytes, data: bytes, aad: bytes) -> dict[str, str]:
    nonce = secrets.token_bytes(12)                          # fresh per write: never reuse a nonce under one key
    return {"nonce": nonce.hex(), "ct": _aesgcm()(key).encrypt(nonce, data, aad).hex()}


def _dec(key: bytes, box: dict, aad: bytes) -> bytes:
    return _aesgcm()(key).decrypt(bytes.fromhex(box["nonce"]), bytes.fromhex(box["ct"]), aad)


def _bg_key(secret: bytes) -> bytes:
    """The key made from the emergency secret (HKDF-SHA256; the secret is already 256 random bits, so no slow step is needed)."""
    prk = hmac.new(b"\0" * 32, secret, hashlib.sha256).digest()
    return hmac.new(prk, BG_INFO + b"\x01", hashlib.sha256).digest()


def _doc() -> dict | None:
    sp = store_path()
    if not sp.exists():
        return None
    try:
        doc = json.loads(sp.read_text())
        return doc if isinstance(doc, dict) else {}
    except ValueError:
        return {}


def _open(doc: dict, way: str, key: bytes) -> tuple[bytes, dict]:
    """(data key, contents) through one way in. Any failure is one plain Locked."""
    try:
        if doc["v"] == 1:                                    # the first version: the key file locked the secrets directly
            if way != "machine":
                raise Locked("this vault has no emergency codes yet")
            return b"", {"k": json.loads(_dec(key, doc, AAD)), "at": {}}
        if way not in doc["ways"]:
            raise Locked("this vault has no emergency codes yet")
        dk = _dec(key, doc["ways"][way], WRAP_AAD + way.encode())
        return dk, json.loads(_dec(dk, doc, AAD))
    except Locked:
        raise
    except Exception:
        what = "this key file: it is the wrong key" if way == "machine" else "these codes: they belong to another vault"
        raise Locked(f"the sealed keys ({store_path()}) do not open with {what}, or the file was changed") from None


def _write(dk: bytes, inner: dict, ways: dict) -> None:
    doc = {"v": 2, "alg": "AES-256-GCM", "ways": ways, **_enc(dk, json.dumps(inner, sort_keys=True).encode(), AAD)}
    _write_private(store_path(), json.dumps(doc) + "\n")
    _copy_out()


def _copy_path() -> pathlib.Path | None:
    d = os.environ.get("SECURAX_BACKUP_DIR") or str(ROOT / "backups")
    p = pathlib.Path(os.path.expanduser(d))
    return p / "securax-vault.sealed" if p.is_dir() else None


def _copy_out() -> None:
    """A locked copy beside the backups, so it travels wherever they go. Best effort: a full or missing backup disk never blocks a save."""
    try:
        if dest := _copy_path():
            _write_private(dest, store_path().read_text())
    except OSError:
        pass


@contextlib.contextmanager
def _one_writer():
    """Two saves at once would drop one of the two secrets: the second waits."""
    lk = store_path().with_name(".vault.lock")
    lk.parent.mkdir(parents=True, exist_ok=True)
    with open(lk, "w") as fh:
        try:
            import fcntl
            fcntl.flock(fh, fcntl.LOCK_EX)
        except ImportError:                                  # Windows: one person, one process
            pass
        yield


def _load() -> tuple[bytes, dict, dict]:
    """(data key, contents, ways in) for a write; a first-version vault is upgraded as it is written."""
    doc = _doc()
    key = _read_key(create=doc is None)
    if doc is None:
        dk, inner, ways = b"", {"k": {}, "at": {}}, {}
    else:
        dk, inner = _open(doc, "machine", key)
        ways = dict(doc.get("ways", {}))
    if not dk:
        dk = secrets.token_bytes(32)
        ways = {"machine": _enc(key, dk, WRAP_AAD + b"machine")}
    return dk, inner, ways


def _today() -> str:
    return datetime.date.today().isoformat()


def _update(change) -> None:
    with _one_writer():
        dk, inner, ways = _load()
        before = dict(inner["k"])
        change(inner["k"])
        inner["at"] = {n: inner["at"].get(n, _today()) if before.get(n) == v else _today() for n, v in inner["k"].items()}
        _write(dk, inner, ways)


def _set_aside() -> None:
    """A vault that does not open is kept under another name, with its copy: it may still open with the right key or the codes."""
    tag = ".aside-" + datetime.datetime.now().strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(2)
    for f in (store_path(), _copy_path()):
        if f and f.exists():
            os.replace(f, f.with_name(f.name + tag))


def seal(keys: dict[str, str]) -> None:
    """Make these the provider keys. Every other secret in the vault stays. The callers open the vault first; when it does not
    open and they still ask for a fresh start, the old one is set aside, never written over."""
    if store_path().exists() and state_of_store() == "locked":
        _read_key()                                          # a missing or unsafe key file is said first: that is not a broken vault
        _set_aside()

    def change(k: dict) -> None:
        for n in [n for n in k if is_provider_key(n)]:
            del k[n]
        k.update(keys)
    _update(change)


def put(name: str, value: str) -> None:
    if not _ANY.fullmatch(name):
        raise ValueError("a name is capitals, digits and _ , for example GITHUB_TOKEN")
    _update(lambda k: k.__setitem__(name, value))


def drop(name: str) -> bool:
    if name not in contents()["k"]:
        return False
    _update(lambda k: k.pop(name, None))
    return True


def contents() -> dict:
    """{"k": every secret, "at": the day each was last changed}."""
    doc = _doc()
    return {"k": {}, "at": {}} if doc is None else _open(doc, "machine", _read_key())[1]


def unseal() -> dict[str, str]:
    return {k: str(v) for k, v in contents()["k"].items() if is_provider_key(k)}


# ── Break glass ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
def _bg_path() -> pathlib.Path:
    return store_path().with_name("breakglass.json")


def breakglass_state(today: datetime.date | None = None) -> dict:
    """none: this machine is the only way in. untested, due or ok. No secret is in it."""
    doc = _doc() or {}
    if "breakglass" not in doc.get("ways", {}):
        return {"state": "none"}
    try:
        rec = json.loads(_bg_path().read_text())
    except (OSError, ValueError):
        rec = {}
    if not rec.get("tested") or rec.get("way") != doc["ways"]["breakglass"]["nonce"]:
        return {"state": "untested"}
    age = ((today or datetime.date.today()) - datetime.date.fromisoformat(rec["tested"])).days
    return {"state": "ok" if age <= TEST_DAYS else "due", "tested": rec["tested"]}


def breakglass_make() -> list[str]:
    """New emergency codes. They are returned once and kept nowhere; an older set stops working. The data key is changed too, so
    an old copy of the vault opened with old codes teaches nothing about secrets saved from now on."""
    with _one_writer():
        _, inner, _ = _load()
        dk, secret = secrets.token_bytes(32), secrets.token_bytes(32)
        codes = breakglass.split(secret)
        if breakglass.join([codes[0], codes[2]]) != secret:  # never hand out codes that do not work
            raise Locked("the emergency codes did not check out; nothing was changed")
        _write(dk, inner, {"machine": _enc(_read_key(), dk, WRAP_AAD + b"machine"),
                           "breakglass": _enc(_bg_key(secret), dk, WRAP_AAD + b"breakglass")})
    return codes


def breakglass_test(codes: list[str]) -> int:
    """Open the vault with two codes, change nothing, remember the day. Returns how many secrets they bring back."""
    doc = _doc()
    if doc is None:
        raise Locked("there is no vault here yet")
    n = len(_open(doc, "breakglass", _bg_key(breakglass.join(codes)))[1]["k"])
    _write_private(_bg_path(), json.dumps({"tested": _today(), "way": doc["ways"]["breakglass"]["nonce"]}) + "\n")
    return n


def recover(copy: pathlib.Path, codes: list[str]) -> list[str]:
    """A new machine: the copy of the vault and two codes. Makes this machine its own key file. Refuses to replace a vault that opens."""
    if store_path().exists() and state_of_store() == "open":
        raise Locked("this machine already has a vault that opens; nothing was changed")
    try:
        doc = json.loads(copy.read_text())
    except (OSError, ValueError):
        raise Locked(f"{copy} is not a copy of the vault") from None
    dk, inner = _open(doc, "breakglass", _bg_key(breakglass.join(codes)))
    if not key_path().exists():
        _read_key(create=True)
    with _one_writer():
        _write(dk, inner, {**doc["ways"], "machine": _enc(_read_key(), dk, WRAP_AAD + b"machine")})
    return sorted(inner["k"])


def state_of_store() -> str:
    try:
        contents()
        return "open"
    except Locked:
        return "locked"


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
    if store_path().exists():
        print({"none": "  WARNING: this machine is the only way in. If it is lost, every key is lost. Make your emergency codes:  ./securax keys breakglass",
               "untested": "  Emergency codes exist but were never tried. Prove them:  ./securax keys breakglass-test",
               "due": "  Your emergency codes were last tried over 90 days ago:  ./securax keys breakglass-test",
               "ok": "  Emergency codes: tried and working."}[breakglass_state()["state"]])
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


def _ask(prompt: str) -> str:
    """Hidden typing at a terminal, or one line piped in. Never from the command line, where other programs could read it."""
    return (getpass.getpass(prompt) if sys.stdin.isatty() else sys.stdin.readline()).strip()


def vault_cmd(a: argparse.Namespace) -> int:
    try:
        if a.cmd == "add":
            put(a.name, _ask(f"Paste {a.name} (nothing shows), then Enter: ") or sys.exit("Nothing was typed, so nothing changed."))
            print(f"Saved {a.name}.")
        elif a.cmd == "add-file":                            # the backup key: read from its file, never typed
            v = pathlib.Path(a.value).expanduser().read_text().strip()
            if contents()["k"].get(a.name) != v:
                put(a.name, v)
        elif a.cmd == "show":
            v = contents()["k"].get(a.name)
            if v is None:
                print(f"There is no {a.name} in the vault.", file=sys.stderr)
                return 1
            print(v)
        elif a.cmd == "remove":
            print(f"Removed {a.name}." if drop(a.name) else f"There is no {a.name} in the vault.")
        elif a.cmd == "breakglass":
            if breakglass_state()["state"] != "none" and _ask("You already have codes; new ones make them stop working. Type NEW to go on: ") != "NEW":
                print("Nothing changed.")
                return 0
            print("\nThree emergency codes. ANY TWO open the vault if this machine is gone. They are shown once.\n")
            for c, where in zip(breakglass_make(), ("your password manager", "paper, in a safe place at home", "someone you trust, or a bank locker")):
                print(f"  {c}\n     keep it in: {where}\n")
            print("Never keep two in the same place. Now prove they work:  ./securax keys breakglass-test")
        elif a.cmd == "breakglass-test":
            print(f"They work: these two codes bring back {breakglass_test([_ask('First code: '), _ask('Second code: ')])} secret(s).")
        elif a.cmd == "recover":
            names = recover(pathlib.Path(a.name).expanduser(), [_ask("First code: "), _ask("Second code: ")])
            print(f"Every key is back ({len(names)}): {', '.join(names)}.")
            if BACKUP_KEY in names:
                print("Your backup key is among them. To open a backup:  ./securax keys show " + BACKUP_KEY + " > ~/securax-backup.key")
    except (Locked, ValueError, OSError) as e:
        print(f"Nothing was changed: {e}.", file=sys.stderr)
        return 1
    return 0


VAULT = ("add", "add-file", "show", "remove", "breakglass", "breakglass-test", "recover")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=["migrate", "status", "state", "export-env", "has-store", *VAULT])
    ap.add_argument("name", nargs="?", default="")
    ap.add_argument("value", nargs="?", default="")
    ap.add_argument("--env-file", default=str(DEFAULT_ENV))
    a = ap.parse_args(argv)
    if a.cmd in VAULT:
        if a.cmd in ("add", "add-file", "show", "remove", "recover") and not a.name:
            ap.error("say which one, for example:  ./securax keys add GITHUB_TOKEN")
        return vault_cmd(a)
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
