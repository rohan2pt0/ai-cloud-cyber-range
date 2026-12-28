#!/usr/bin/env python3
"""A new machine takes the place of a lost one, in one command (doc 131).

    ./securax rebuild                 asks for the off-site store's four lines (once) and two of your three emergency codes, then does the rest
    ./securax rebuild --from DIR      the newest backup and the locked vault are in a folder (a USB stick, a synced folder) instead
    ./securax rebuild --yes           no question before it replaces what this machine holds (for the rehearsal)

It needs a machine where SecuRAX is installed (a new server installs itself: infra/server/first-boot.sh) and nothing from the lost one. In order:
fetch the newest locked backup and the locked vault; open the vault with the two codes; take the backup key out of it; restore; wait until the page
and the sync answer; say how long it took. Nothing here is replaced until the codes opened the vault and the backup opened with its key. The
rehearsal (server-rehearsal.yml) wipes a machine and times this. Standard library only. Exit codes: 0 back, 1 not, 2 bad usage.
"""
from __future__ import annotations

import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "governance"))
BACKUP_KEY, WAIT_S = "SECURAX_BACKUP_KEY", 600


class Stop(Exception):
    pass


def newest(folder: pathlib.Path) -> tuple[pathlib.Path, pathlib.Path]:
    import offsite_r2
    b = sorted(f for f in folder.glob("securax-*.tar.gz.gpg") if offsite_r2.BACKUP.match(f.name))      # the name holds the date; never a -SUSPECT one
    v = folder / offsite_r2.VAULT
    if not b:
        raise Stop(f"there is no locked backup in {folder}")
    if not v.is_file():
        raise Stop(f"the locked vault ({v.name}) is not in {folder}, so the backup key cannot be found")
    return b[-1], v


def fetch(ask) -> pathlib.Path:
    import offsite_r2
    if not offsite_r2.ready():
        print("The off-site store. Your provider's page shows these (Cloudflare: R2, then Manage API tokens; a new token works):")
        lines = "".join(ask(q) + "\n" for q in ("Endpoint: ", "Bucket: ", "Key id: ", "Secret: "))
        p = subprocess.run([sys.executable, str(ROOT / "governance/offsite_r2.py"), "setup"], input=lines, text=True, capture_output=True)
        if p.returncode:
            raise Stop("the off-site store did not open: " + ((p.stdout + p.stderr).strip().splitlines() or ["no answer"])[-1])
    d = pathlib.Path(tempfile.mkdtemp(prefix="securax-rebuild-"))
    offsite_r2.fetch(d)
    return d


def open_key(vault: pathlib.Path, codes: list[str]) -> tuple[str, int]:
    """The backup key inside a locked vault, and how many secrets it holds. Reads only: nothing on this machine changes."""
    import breakglass
    import keystore
    try:
        inner = keystore._open(json.loads(vault.read_text("utf-8")), "breakglass", keystore._bg_key(breakglass.join(codes)))[1]
    except (keystore.Locked, ValueError, KeyError, OSError) as e:
        raise Stop(f"these two codes do not open the vault ({e})") from None
    if not inner["k"].get(BACKUP_KEY):
        raise Stop("the vault opened, but the backup key is not in it")
    return inner["k"][BACKUP_KEY], len(inner["k"])


def unlock(vault: pathlib.Path, codes: list[str], key_file: pathlib.Path) -> int:
    """The vault opens with the codes first; only then does it take the place of the one a new install made. The backup key goes to its file."""
    import keystore
    key, count = open_key(vault, codes)
    if keystore.store_path().exists():
        keystore._set_aside()                       # kept under another name, never deleted
    keystore.recover(vault, codes)
    if key_file.exists() and key_file.read_text().strip() != key:
        key_file.replace(key_file.with_name(key_file.name + time.strftime(".aside-%Y%m%d-%H%M%S")))
    keystore._write_private(key_file, key + "\n")
    return count


def answers(limit: float = WAIT_S) -> bool:
    import addr
    import heartbeat
    end = time.monotonic() + limit
    while time.monotonic() < end:
        if heartbeat.answers(addr.own_url("/_door.json"), "securax-command-center") and heartbeat.answers(addr.own_url("/sync/healthz"), '"ok":true'):
            return True
        time.sleep(3)
    return False


def main(argv: list[str] | None = None) -> int:
    a = list(sys.argv[1:] if argv is None else argv)
    yes, folder = "--yes" in a, None
    a = [x for x in a if x != "--yes"]
    if len(a) == 3 and a[0] == "--key-only":             # for comeback.sh, before SecuRAX itself is on the machine
        import keystore
        try:
            keystore._write_private(pathlib.Path(a[2]), open_key(pathlib.Path(a[1]), [keystore._ask("First emergency code: "), keystore._ask("Second emergency code: ")])[0] + "\n")
            return 0
        except Stop as e:
            print(f"✗ {e}.", file=sys.stderr)
            return 1
    if len(a) == 2 and a[0] == "--from":
        folder = pathlib.Path(a[1]).expanduser()
    elif a:
        print(__doc__.split("\n\n")[1])
        return 2
    from keystore import _ask as ask  # hidden typing, or one line piped in; never on the command line
    t0, made = time.monotonic(), None

    def step(words: str) -> None:
        print(f"{int(time.monotonic() - t0):>4} s  {words}", flush=True)
    try:
        if not yes and input("This replaces what this machine holds with your newest backup. Type REBUILD to go on: ").strip() != "REBUILD":
            print("Nothing changed.")
            return 0
        if folder is None:
            folder = made = fetch(ask)
        backup, vault = newest(folder)
        step(f"found {backup.name}")
        codes = [ask("First emergency code: "), ask("Second emergency code: ")]
        key_file = pathlib.Path(os.environ.get("SECURAX_REBUILD_KEY") or pathlib.Path.home() / "securax-backup.key")
        step(f"the vault is open: {unlock(vault, codes, key_file)} secrets are back")
        r = subprocess.run([str(ROOT / "securax"), "restore", str(backup), "--yes", "--keyfile", str(key_file)])
        if r.returncode:
            raise Stop("the restore stopped; its last lines say why, and running this again is safe")
        step("your data is back")
        if not answers():
            raise Stop("the data is back, but the page or the sync does not answer yet:  ./securax why")
        step("the page and the sync answer")
        took = time.monotonic() - t0
        subprocess.run([str(ROOT / "securax"), "backup"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)   # this machine protects itself from its first hour
        print(f"✔ Rebuilt in {int(took // 60)} min {int(took % 60)} s. Your devices find it under its name; open the Life OS on one of them.")
        return 0
    except (Stop, OSError, subprocess.SubprocessError) as e:
        print(f"✗ Not rebuilt: {e}.", file=sys.stderr)
        return 1
    finally:
        if made:
            shutil.rmtree(made, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
