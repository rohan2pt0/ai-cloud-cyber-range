"""The own front door (doc 140): your estate at one web address of your own, opened with a passkey. Nothing to install on a device.

    ./securax door try            start it on this machine only, at https://localhost:9445, to see and test it
    ./securax door code           a link that adds one new device: ten minutes, works once
    ./securax door devices        the devices that may open it, and what happened lately
    ./securax door remove ID      take a device off; it is signed out at once
    ./securax door signout        sign every device out
    ./securax door on NAME        start it under your own name; it gets and renews its own certificate once its port is open
    ./securax door off            stop it (your devices stay on the list)
    ./securax door status         is it running, who can reach it, and how long its certificate lasts

It is off until you start it, and neither `try` nor `on` opens it to the internet: only this machine can reach it. Opening its port is
taken on purpose, together, never by this command. The private network (doc 58) keeps working beside it.
"""
from __future__ import annotations

import os
import pathlib
import re
import socket
import ssl
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from governance import online, synclink  # noqa: E402

COMPOSE = ROOT / "local" / "compose"
TLS = ROOT / "vault" / "door-tls"
PORT = "9445"
ENVF = COMPOSE / ".env"
SOON = 10           # days: a door that renews itself never gets this close, whatever the certificate's length (90, 64 or 45 days)
TRY = {"DOOR_HOST": "localhost", "DOOR_TEST_PORT": PORT, "DOOR_TLS_DIR": str(TLS)}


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


def own() -> dict[str, str]:
    """The settings of a door switched on under a real name; empty when it is not."""
    e = synclink.read_env(ENVF)
    if e.get("DOOR_ON") != "1" or not e.get("DOOR_HOST"):
        return {}
    return {"DOOR_HOST": e["DOOR_HOST"], "DOOR_TEST_PORT": "", "DOOR_ACME": e.get("DOOR_ACME", "on"), "DOOR_TLS_DIR": e.get("DOOR_TLS_DIR") or str(TLS)}


def days_left(name: str, port: int = int(PORT), now: float | None = None) -> int | None:
    """Whole days the door's certificate still lasts, asked from the door itself; None when it shows none that a browser would trust."""
    try:
        with socket.create_connection(("127.0.0.1", port), 5) as s, ssl.create_default_context().wrap_socket(s, server_hostname=name) as t:
            return int((ssl.cert_time_to_seconds(t.getpeercert()["notAfter"]) - (now or time.time())) // 86400)
    except (OSError, KeyError, ValueError):
        return None


def certificate_check() -> str:
    """One word for the nightly watch: `ok`, `fail`, or nothing when there is no door of its own to watch."""
    mine = own()
    if not mine:
        return ""
    left = days_left(mine["DOOR_HOST"])
    return "ok" if left is not None and left >= SOON else "fail"


def compose(*args: str, quiet: bool = False) -> int:
    try:
        return subprocess.run(["docker", "compose", "--profile", "door", *args], cwd=COMPOSE, env={**os.environ, **(own() or TRY)},
                              capture_output=quiet).returncode
    except FileNotFoundError:
        print("Docker is not on this machine, so the door cannot start here.")
        return 1


def start() -> int:
    """The web server is made new each time, so a changed setting or a newer version is always the one that runs."""
    return compose("up", "-d", "--build", "front-door") or compose("up", "-d", "--no-deps", "--force-recreate", "door-edge")


def main(argv: list[str]) -> int:
    what = argv[0] if argv else "status"
    if what == "check":
        print(certificate_check())
        return 0
    if what == "refresh":                 # after an update: the newest web server and code, for a door that is on; else nothing
        return start() if own() else 0
    if what == "on":
        name = (argv[1] if len(argv) > 1 else own().get("DOOR_HOST") or synclink.read_env(ENVF).get("DOOR_HOST", "")).strip().lower()
        if not re.fullmatch(r"(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", name) or name.endswith((".invalid", ".localhost")):
            print("Say the door's full name, the way you would type it in a browser, after:  ./securax door on")
            return 2
    if what in ("try", "on"):
        if what == "try" and own():
            print("The door is already on under its own name. To try it on this machine only, first:  ./securax door off")
            return 1
        if synclink.read_env(ENVF).get("TLS_INTERNAL") == "1":
            print("The door cannot run while the services talk to each other over HTTPS. Turn that off first:  ./securax tls internal off")
            return 1
        make_cert()
        if what == "on":
            online.env_set({"DOOR_HOST": name, "DOOR_ACME": "on", "DOOR_ON": "1"}, ENVF)
        if start():
            print("The door did not start. See why:  ./securax doctor")
            return 1
        if what == "on":
            print("The door is on under its own name, and only this machine can reach it. It gets its certificate by itself once its port is open.")
            return 0
        print("The door is running, for this machine only. Add your first device with the link from:  ./securax door code")
        return 0
    if what == "off":
        if own():
            online.env_set({"DOOR_ON": "0"}, ENVF)
        return compose("stop", "door-edge", "front-door")
    if what in ("code", "devices", "remove", "signout"):
        if compose("exec", "-T", "front-door", "python", "-m", "doorsvc.admin", *argv):
            print("If the door is not running, start it with:  ./securax door try")
            return 1
        return 0
    if what == "status":
        up = compose("exec", "-T", "front-door", "true", quiet=True) == 0
        print("The door is running. Only this machine can reach it." if up else "The door is off. Nobody can reach it.  Try it:  ./securax door try")
        if up and own():
            left = days_left(own()["DOOR_HOST"])
            print("It has no certificate yet: it gets one by itself once its port is open." if left is None else f"Its certificate lasts {left} more days, and it renews by itself.")
        return 0
    print(__doc__)
    return 0 if what in ("help", "-h", "--help") else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
