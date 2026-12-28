"""The front door's certificate, rehearsed for real (doc 140): the door's own web server and script against Let's Encrypt's own test authority
(Pebble), on a private Docker network. Certificates last 30 seconds here, so a renewal is seen at once instead of two months.

    python3 sandbox/door_rehearsal.py        prints each check; exit 1 if one fails. Needs Docker and openssl, touches nothing else."""
from __future__ import annotations

import json
import pathlib
import re
import secrets
import shutil
import socket
import ssl
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
COMPOSE = ROOT / "local" / "compose"
NAME = "door.rehearsal.test"
CA = "ghcr.io/letsencrypt/pebble:2.10.3@sha256:0c81f05db371f436c97fb894bd6d2ab8fc9c8e2ce40f8bef8a8e15941bcd75ef"


def sh(*a: str, timeout: int = 180) -> tuple[int, str]:
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout, stdin=subprocess.DEVNULL)
    return r.returncode, r.stdout + r.stderr


def image() -> str:
    """The very web server the door uses, read from the compose file, so a newer one is rehearsed the day it is chosen."""
    return re.search(r"  door-edge:\n    image: (\S+)", (COMPOSE / "docker-compose.yml").read_text("utf-8")).group(1)


def walk(seconds: int = 50) -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    tag = "door-rehearsal-" + secrets.token_hex(3)
    d = pathlib.Path(tempfile.mkdtemp(prefix="door-rehearsal-"))
    d.chmod(0o755)
    net, ca, web = tag, tag + "-ca", tag + "-web"
    ip, look = "", ["docker", "exec", web, "sh", "-c"]

    def serial(name: str = NAME) -> str:
        # asked over the private network of the rehearsal: no port is published for it
        ctx = ssl.create_default_context(cafile=str(d / "ca.crt"))
        ctx.check_hostname, ctx.verify_mode = False, ssl.CERT_NONE        # the authority's own root is made new inside it each time
        try:
            with socket.create_connection((ip, 9445), 3) as s, ctx.wrap_socket(s, server_hostname=name) as q:
                return subprocess.run(["openssl", "x509", "-inform", "der", "-noout", "-serial"], input=q.getpeercert(True), capture_output=True).stdout.decode().strip()
        except OSError:
            return ""
    try:
        sh("openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2", "-subj", "/CN=rehearsal", "-addext", "subjectAltName=DNS:rehearsal-ca",
           "-keyout", str(d / "ca.key"), "-out", str(d / "ca.crt"))
        (d / "ca.key").chmod(0o644)                          # a throw-away key, read by another user inside a container
        (d / "p.json").write_text(json.dumps({"pebble": {"listenAddress": "0.0.0.0:14000", "managementListenAddress": "0.0.0.0:15000", "certificate": "/r/ca.crt", "privateKey": "/r/ca.key", "httpPort": 5002,
                                                         "tlsPort": 9445, "ocspResponderURL": "", "externalAccountBindingRequired": False, "profiles": {"default": {"description": "short", "validityPeriod": 30}}}}))
        sh("docker", "network", "create", net)
        # the authority first, as on the internet; it finds the door by name through the private network's own name service
        rc, o = sh("docker", "run", "-d", "--name", ca, "--network", net, "--network-alias", "rehearsal-ca", "-e", "PEBBLE_VA_NOSLEEP=1", "-v", f"{d}:/r:ro", CA, "-config", "/r/p.json", "-dnsserver", "127.0.0.11:53")
        out.append((rc == 0, "the test authority starts", o[-300:]))
        time.sleep(1)
        rc, o = sh("docker", "run", "-d", "--name", web, "--network", net, "--network-alias", NAME, "--security-opt", "no-new-privileges:true", "-e", f"DOOR_HOST={NAME}", "-e", "NGINX_ENVSUBST_FILTER=^DOOR_HOST$", "-e", "DOOR_ACME=on",
                   "-e", "DOOR_ACME_URL=https://rehearsal-ca:14000/dir", "-e", "DOOR_ACME_CA=/r/ca.crt", "-v", f"{COMPOSE}/front-door.conf.template:/etc/nginx/templates/default.conf.template:ro",
                   "-v", f"{COMPOSE}/door-edge/40-own-certificate.sh:/docker-entrypoint.d/40-own-certificate.sh:ro", "-v", f"{d}/ca.crt:/r/ca.crt:ro", image())
        out.append((rc == 0, "the door's web server starts with no certificate at all", o[-300:]))
        ip = sh("docker", "inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}", web)[1].strip()
        t0, seen = time.time(), []
        while time.time() - t0 < seconds and len(seen) < 2:
            s = serial()
            if s and s not in seen:
                seen.append(s)
            time.sleep(1)
        log = sh("docker", "logs", "--tail", "8", web)[1][-900:]
        out.append((len(seen) >= 1, "it gets its own certificate over its one port", log))
        out.append((len(seen) >= 2, "it renews the certificate by itself before the old one ends", log))
        out.append((sh("docker", "inspect", "-f", "{{.RestartCount}}", web)[1].strip() == "0" and "reconfiguring" not in log, "nothing was restarted for it", log))
        out.append((not serial("a-stranger.test"), "a caller with another name still gets no certificate", ""))
        loose = sh(*look, r"find /var/lib/door-certificate -type f \! -perm 600 ; find /var/lib/door-certificate -type f | wc -l")[1].split()
        out.append((len(loose) == 1 and loose[0] != "0", "its key is kept, readable by the web server only", " ".join(loose)))
    finally:
        sh("docker", "rm", "-f", "-v", web, ca)
        sh("docker", "network", "rm", net)
        shutil.rmtree(d, ignore_errors=True)
    return out


if __name__ == "__main__":
    res = walk()
    for ok, what, detail in res:
        print("PASS" if ok else "FAIL", what, "" if ok else "\n" + detail)
    sys.exit(0 if all(r[0] for r in res) else 1)
