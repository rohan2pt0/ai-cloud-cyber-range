"""Quantum-safe trust anchors, rehearsed for real (doc 40, CERT-In CIAD-2026-0063 priorities 2 and 3): a throw-away authority that signs with
ML-DSA-87, a web server with a certificate from it, and the key exchange the estate uses between its own services (ML-KEM-1024 first).

    python3 sandbox/pqc_rehearsal.py        prints each check; exit 1 if one fails. Needs Docker; no network leaves it, nothing is kept."""
from __future__ import annotations

import importlib.util
import pathlib
import re
import secrets
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
COMPOSE = ROOT / "local" / "compose"


def sh(*a: str, timeout: int = 90) -> tuple[int, str]:
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout, stdin=subprocess.DEVNULL)
    return r.returncode, r.stdout + r.stderr


def tls():
    s = importlib.util.spec_from_file_location("pqc_tls", ROOT / "governance" / "tls.py")
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


MAKE = """set -e; cd /r; umask 022
openssl req -x509 -newkey ML-DSA-87 -nodes -keyout ca.key -out ca.crt -days 2 -subj '/CN=Rehearsal ML-DSA-87 authority' -addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign
openssl req -new -newkey ML-DSA-87 -nodes -keyout s.key -out s.csr -subj /CN=rehearsal.internal
printf 'subjectAltName=DNS:rehearsal.internal\\nbasicConstraints=CA:FALSE\\n' > e
openssl x509 -req -in s.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 1 -extfile e -out s.crt; chmod 644 s.key
openssl x509 -in s.crt -noout -text | grep -E 'Signature Algorithm|Public Key Algorithm'"""


def walk() -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    text = (COMPOSE / "docker-compose.yml").read_text("utf-8")
    web_image = re.search(r"  door-edge:\n    image: (\S+)", text).group(1)
    tool = re.search(r"image:\s*(ghcr.io/berriai/litellm\S+)", text).group(1)      # the one image of the estate that carries the openssl command, 3.5 or later
    tag = "pqc-rehearsal-" + secrets.token_hex(3)
    side = tls().sidecar_conf("rehearsal", 9)
    groups = re.search(r"ssl_ecdh_curve ([^;]+);", side).group(1)
    ours = re.search(r"proxy_ssl_conf_command Groups ([^;]+);", tls().render_edge_conf("home.test", internal=True)).group(1)
    conf = f"server {{ listen 8443 ssl; ssl_certificate /r/s.crt; ssl_certificate_key /r/s.key; ssl_protocols TLSv1.3; ssl_ecdh_curve {groups}; return 200 ok; }}"

    def ask(*more: str) -> str:
        return sh("docker", "run", "--rm", "--network", tag, "-v", f"{tag}:/r:ro", "--entrypoint", "sh", tool, "-c",
                  "echo | timeout 10 openssl s_client -connect web:8443 -servername rehearsal.internal -verify_hostname rehearsal.internal -CAfile /r/ca.crt " + " ".join(more) + " 2>&1")[1]
    try:
        sh("docker", "network", "create", "--internal", tag)
        sh("docker", "volume", "create", tag)
        rc, o = sh("docker", "run", "--rm", "--network", "none", "--user", "0", "-v", f"{tag}:/r", "--entrypoint", "sh", tool, "-c", MAKE)
        out.append((rc == 0 and o.count("ML-DSA-87") >= 2, "an ML-DSA-87 authority signs an ML-DSA-87 certificate", o[-400:]))
        rc, o = sh("docker", "run", "-d", "--name", tag, "--network", tag, "--network-alias", "web", "-v", f"{tag}:/r:ro", "--entrypoint", "sh", web_image, "-c",
                   f"echo '{conf}' > /etc/nginx/conf.d/default.conf; exec nginx -g 'daemon off;'")
        sh("sleep", "2")
        a = ask("-groups", ours)
        log = a[-500:] + sh("docker", "logs", "--tail", "5", tag)[1][-300:]
        out.append(("Verify return code: 0" in a or "Verification: OK" in a, "our web server shows it, and a caller that trusts the authority accepts it", log))
        out.append(("SecP384r1MLKEM1024" in a, "our own services agree their key with ML-KEM-1024 and P-384 together", log))
        b = ask("-groups", "X25519MLKEM768")
        out.append(("X25519MLKEM768" in b and "Verification: OK" in b, "a caller that knows only ML-KEM-768 still connects", b[-300:]))
        c = sh("docker", "run", "--rm", "--network", tag, "--entrypoint", "sh", tool, "-c", "echo | timeout 10 openssl s_client -connect web:8443 -servername rehearsal.internal 2>&1")[1]
        out.append(("Verification: OK" not in c and "Verification error" in c, "a caller that does not trust the authority says so", c[-300:]))
    finally:
        sh("docker", "rm", "-f", tag)
        sh("docker", "volume", "rm", tag)
        sh("docker", "network", "rm", tag)
    return out


if __name__ == "__main__":
    res = walk()
    for ok, what, detail in res:
        print("PASS" if ok else "FAIL", what, "" if ok else "\n" + detail)
    sys.exit(0 if all(r[0] for r in res) else 1)
