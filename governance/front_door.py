"""The own front door (doc 140): your estate at one web address of your own, opened with a passkey. Nothing to install on a device.

    ./securax door try            start it on this machine only, at https://localhost:9445, to see and test it
    ./securax door code           a link that adds one new device: ten minutes, works once
    ./securax door devices        the devices that may open it, and what happened lately
    ./securax door remove ID      take a device off; it is signed out at once
    ./securax door signout        sign every device out
    ./securax door off            stop it (your devices stay on the list)
    ./securax door status         is it running, and who can reach it

It is off until you start it, and `try` never opens it to the internet. That step needs a name of your own and a certificate, and is
taken on purpose, together, never by this command. The private network (doc 58) keeps working beside it.
"""
from __future__ import annotations

import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from governance import synclink  # noqa: E402

COMPOSE = ROOT / "local" / "compose"
TLS = ROOT / "vault" / "door-tls"
PORT = "9445"
TRY = {"DOOR_HOST": "localhost", "DOOR_TEST_PORT": PORT, "DOOR_BIND": "127.0.0.1", "DOOR_PORT": PORT, "DOOR_TLS_DIR": str(TLS)}


def make_cert(folder: pathlib.Path = TLS) -> None:
    """A certificate for `localhost`, made here. A browser warns about it once; it is for trying only."""
    if (folder / "door.crt").exists() and (folder / "door.key").exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    folder.chmod(0o700)
    subprocess.run(["openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "90", "-subj", "/CN=localhost",
                    "-addext", "subjectAltName=DNS:localhost", "-keyout", str(folder / "door.key"), "-out", str(folder / "door.crt")],
                   check=True, capture_output=True)
    (folder / "door.key").chmod(0o600)


def compose(*args: str, quiet: bool = False) -> int:
    try:
        return subprocess.run(["docker", "compose", "--profile", "door", *args], cwd=COMPOSE, env={**os.environ, **TRY},
                              capture_output=quiet).returncode
    except FileNotFoundError:
        print("Docker is not on this machine, so the door cannot start here.")
        return 1


def main(argv: list[str]) -> int:
    what = argv[0] if argv else "status"
    if what == "try":
        if synclink.read_env(COMPOSE / ".env").get("TLS_INTERNAL") == "1":
            print("The door cannot run while the services talk to each other over HTTPS. Turn that off first:  ./securax tls internal off")
            return 1
        make_cert()
        if compose("up", "-d", "--build", "front-door", "door-edge"):
            print("The door did not start. See why:  ./securax doctor")
            return 1
        print("The door is running, for this machine only. Add your first device with the link from:  ./securax door code")
        return 0
    if what == "off":
        return compose("stop", "door-edge", "front-door")
    if what in ("code", "devices", "remove", "signout"):
        if compose("exec", "-T", "front-door", "python", "-m", "doorsvc.admin", *argv):
            print("If the door is not running, start it with:  ./securax door try")
            return 1
        return 0
    if what == "status":
        up = compose("exec", "-T", "front-door", "true", quiet=True) == 0
        print("The door is running. Only this machine can reach it." if up else "The door is off. Nobody can reach it.  Try it:  ./securax door try")
        return 0
    print(__doc__)
    return 0 if what in ("help", "-h", "--help") else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
