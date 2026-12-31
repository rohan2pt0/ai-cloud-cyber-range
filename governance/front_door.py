"""The own front door (doc 140): your estate at one web address of your own, opened with a passkey. Nothing to install on a device.

    ./securax door try            start it on this machine only, at https://localhost:9445, to see and test it
    ./securax door code           a link that adds one new device: ten minutes, works once
    ./securax door looks          what you marked as looking wrong on your phone: a day, a tab, a screen size and names of parts, never a word
    ./securax door devices        the devices that may open it, and what happened lately
    ./securax door remove ID      take a device off; it is signed out at once
    ./securax door signout        sign every device out
    ./securax door on NAME        start it under your own name; it gets and renews its own certificate once its port is open
    ./securax door open           open its one port to the internet (asks first; the name must already point here)
    ./securax door pdf NAME       the bigger PDF tools at an address of their own, such as pdf.example.org (off: `door pdf off`)
    ./securax door close          close that port again; the door keeps answering this machine
    ./securax door off            stop it (your devices stay on the list)
    ./securax door status         is it running, who can reach it, and how long its certificate lasts

It is off until you start it, and neither `try` nor `on` opens it to the internet: only this machine can reach it. `open` does, after you
type OPEN, and nothing else ever does. The private network (doc 58) keeps working beside it.
"""
from __future__ import annotations

import ipaddress
import json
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
from governance import online, synclink, voice  # noqa: E402

COMPOSE = ROOT / "local" / "compose"
TLS = ROOT / "vault" / "door-tls"
ADDRESS = pathlib.Path(__file__).resolve().parents[1] / "portal" / "front-door.json"
THEATRE = pathlib.Path.home() / ".securax" / "door-theatre"           # the same folder as governance/media.py (SOCK)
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
    out = {"DOOR_HOST": e["DOOR_HOST"], "DOOR_TEST_PORT": "", "DOOR_ACME": e.get("DOOR_ACME", "on"), "DOOR_TLS_DIR": e.get("DOOR_TLS_DIR") or str(TLS)}
    if e.get("DOOR_PDF_HOST"):
        out["DOOR_PDF_HOST"] = e["DOOR_PDF_HOST"]
    if e.get("DOOR_PUBLIC_IP") and e["DOOR_PUBLIC_IP"] == public_ip():       # a restored copy on another machine never opens by itself
        out |= {"DOOR_PUBLIC_IP": e["DOOR_PUBLIC_IP"], "COMPOSE_FILE": (e.get("COMPOSE_FILE") or "docker-compose.yml") + ":door-open.yml"}
    return out


def public_ip() -> str:
    """This machine's own address on the internet, or nothing when it has none (behind a home router, say). It asks nobody: no packet is sent."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.0.2.1", 9))
            ip = s.getsockname()[0]
    except OSError:
        return ""
    return ip if ipaddress.ip_address(ip).is_global else ""


def points_to(name: str) -> set[str]:
    try:
        return {str(x[4][0]) for x in socket.getaddrinfo(name, 443, type=socket.SOCK_STREAM)}
    except OSError:
        return set()


def open_port(ask=input, wait_s: float = 120) -> int:
    name, ip = own().get("DOOR_HOST", ""), public_ip()
    if not name:
        print("Switch the door on under its own name first:  ./securax door on")
        return 1
    if not ip:
        print("This machine has no address of its own on the internet, so there is no port to open here. The private network keeps working.")
        return 1
    if points_to(name) != {ip}:
        print("The door's name does not point to this machine yet, so its certificate could not arrive. Point it here (one A record, nothing else), then run this again.")
        return 1
    print("This opens one port of this machine to everybody on the internet. Strangers see the sign-in page and nothing else.\nTo close it again:  ./securax door close")
    if ask("Type OPEN to go on: ").strip() != "OPEN":
        print("Nothing changed.")
        return 0
    online.env_set({"DOOR_PUBLIC_IP": ip}, ENVF)
    if start():
        online.env_set({"DOOR_PUBLIC_IP": ""}, ENVF)
        start()
        print("The port could not be opened, so it is closed as before. See why:  ./securax doctor")
        return 1
    end = time.monotonic() + wait_s
    while time.monotonic() < end:
        left = days_left(name)
        if left is not None:
            print(f"✔ The door is open, with its own certificate ({left} days, renewed by itself). Add a device:  ./securax door code")
            return 0
        time.sleep(2)
    print("The port is open, but the certificate has not arrived yet. If your hosting company has its own firewall, let TCP 443 in there. Nobody can sign in until it arrives; it keeps trying. Look again:  ./securax door status")
    return 1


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
        return subprocess.run(["docker", "compose", "--profile", "door", *args], cwd=COMPOSE, env={**os.environ, **(own() or TRY), "DOOR_THEATRE_DIR": str(THEATRE)},
                              capture_output=quiet).returncode
    except FileNotFoundError:
        print("Docker is not on this machine, so the door cannot start here.")
        return 1


def tell_devices() -> None:
    """The door's address, for the person's own devices on the private network (local/compose/guiding-map.conf, /_frontdoor.json); none while it is shut."""
    mine = own()
    door = mine.get("DOOR_HOST", "") if mine.get("DOOR_PUBLIC_IP") else ""      # a door only this machine can reach helps no phone
    if door:
        ADDRESS.parent.mkdir(parents=True, exist_ok=True)
        ADDRESS.write_text(json.dumps({"url": f"https://{door}"}), "utf-8")
        ADDRESS.chmod(0o644)
    elif ADDRESS.exists():
        ADDRESS.write_text("{}", "utf-8")


def start() -> int:
    """The web server is made new each time, so a changed setting or a newer version is always the one that runs."""
    tell_devices()
    THEATRE.mkdir(parents=True, exist_ok=True)          # made here, else Docker makes it as root and the Theatre cannot put its file in it
    THEATRE.chmod(0o711)
    if own().get("DOOR_PDF_HOST") and compose("--profile", "pdf", "up", "-d", "--build", "pdf-suite"):
        print("The PDF tools did not start; the door goes on without them. See why:  ./securax doctor")
    voice.start_if_wanted()
    return compose("up", "-d", "--build", "front-door") or compose("up", "-d", "--no-deps", "--force-recreate", "door-edge")


def pdf_tools(name: str) -> int:
    """The bigger PDF tools, at an address of their own beside the door's (apps/pdf-suite): never the same one, so they can touch nothing of the app."""
    door = own().get("DOOR_HOST", "")
    if name == "off":
        online.env_set({"DOOR_PDF_HOST": ""}, ENVF)
        compose("--profile", "pdf", "stop", "pdf-suite")
        return start() if door else 0
    if not door:
        print("Switch the door on under its own name first:  ./securax door on")
        return 1
    if not re.fullmatch(r"(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", name) or name == door:
        print(f"Say the address the PDF tools should have, such as pdf.{door}:  ./securax door pdf pdf.{door}")
        return 2
    ip = public_ip()
    if ip and points_to(name) != {ip}:
        print("That name does not point to this machine yet, so its certificate could not arrive. Point it here (one A record), then run this again.")
        return 1
    online.env_set({"DOOR_PDF_HOST": name}, ENVF)
    if start():
        online.env_set({"DOOR_PDF_HOST": ""}, ENVF)
        start()
        print("The door did not start with them, so it is back as it was. See why:  ./securax doctor")
        return 1
    print("The PDF tools are on. In the app: PDF tools, then More PDF tools. Their certificate arrives within a minute or two.")
    return 0


def main(argv: list[str]) -> int:
    what = argv[0] if argv else "status"
    if what == "tell":                       # asked by `./securax up`, never by a person
        tell_devices()
        return 0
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
    if what == "pdf":
        return pdf_tools(argv[1].strip().lower() if len(argv) > 1 else "")
    if what == "open":
        return open_port(ask=(lambda q: "OPEN") if "--yes" in argv else input)
    if what == "close":
        online.env_set({"DOOR_PUBLIC_IP": ""}, ENVF)
        if own() and start():
            print("The door did not start again; it may still be open. Stop it completely:  ./securax door off")
            return 1
        print("The port is closed. Only this machine can reach the door.")
        return 0
    if what == "off":
        if own():
            online.env_set({"DOOR_ON": "0", "DOOR_PUBLIC_IP": ""}, ENVF)
        tell_devices()
        return compose("stop", "door-edge", "front-door")
    if what in ("code", "devices", "looks", "remove", "signout"):
        if compose("exec", "-T", "front-door", "python", "-m", "doorsvc.admin", *argv):
            print("If the door is not running, start it with:  ./securax door try")
            return 1
        return 0
    if what == "status":
        up = compose("exec", "-T", "front-door", "true", quiet=True) == 0
        print(("The door is open to the internet." if own().get("DOOR_PUBLIC_IP") else "The door is running. Only this machine can reach it.") if up else "The door is off. Nobody can reach it.  Try it:  ./securax door try")
        if up and own():
            left = days_left(own()["DOOR_HOST"])
            print("It has no certificate yet: it gets one by itself once its port is open." if left is None else f"Its certificate lasts {left} more days, and it renews by itself.")
        return 0
    print(__doc__)
    return 0 if what in ("help", "-h", "--help") else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
