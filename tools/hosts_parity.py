"""Both hosts serve every public door (no single point of failure, owner 2026-12-09).

The hosted site lives on two static hosts: GitHub Pages (from REPO_SLUG) and the second host (SECOND_HOST_URL, Cloudflare
Pages). If one is down, a person on a phone must still reach every door the Life OS, the Command Center and the site open.
This fetches each door on BOTH hosts and fails when one answers with an error, so a page missing on either host is caught
the day it is published, not the day the other host is down.

    python3 tools/hosts_parity.py            # fetch every door on both hosts; exit 1 if one is missing anywhere
    python3 tools/hosts_parity.py --list     # print the doors only (no network)

Standard library only. Redirects are followed (the second host sends map.html to /app/map).
"""
from __future__ import annotations

import importlib.util
import pathlib
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]

# Every public door a person can open from the Life OS menu, All apps, the Command Center or the site, relative to a host.
# The private-data apps (app/, vantage/, command/) answer on GitHub Pages with a page that sends the person on.
DOORS = (
    "", "docs/", "docs/securax/138-ARCHITECTURE-MAP/",
    "app/", "app/map.html", "app/hub.html", "vantage/", "command/",
    "portal/", "portal/estate-map.html", "portal/cockpit.html", "portal/board.html", "portal/navigator.html", "portal/papers/",
    "assurance/",
)


def hosts() -> list[str]:
    spec = importlib.util.spec_from_file_location("securax_config", ROOT / "governance" / "config.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    v = mod.values()
    out = []
    slug = v.get("REPO_SLUG", "").strip()
    if "/" in slug:
        owner, repo = slug.split("/", 1)
        out.append(f"https://{owner}.github.io/{repo}/")
    second = v.get("SECOND_HOST_URL", "").strip()
    if second.startswith("https://"):
        out.append(second.rstrip("/") + "/")
    return out


def status(url: str, timeout: float = 20.0) -> int:
    req = urllib.request.Request(url, headers={"User-Agent": "securax-hosts-parity"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except OSError:
        return 0


def check(bases: list[str], fetch=status) -> list[str]:
    """Return one line per door that does not answer 2xx on a host."""
    bad = []
    for base in bases:
        for door in DOORS:
            code = fetch(base + door)
            if not 200 <= code < 300:
                bad.append(f"{code or 'no answer'}  {base}{door}")
    return bad


def main(argv: list[str]) -> int:
    if "--list" in argv:
        print("\n".join(d or "/" for d in DOORS))
        return 0
    bases = hosts()
    if len(bases) < 2:
        print("hosts parity: only one host is set (REPO_SLUG and SECOND_HOST_URL in brand.env); nothing to compare")
        return 0
    bad = check(bases)
    if bad:
        print("A door is missing on a host, so that host is a single point of failure for it:\n  " + "\n  ".join(bad))
        print("Fix: publish the page on both hosts (tools/pwa_publish.py ghpages keeps data-free pages in PUBLIC_KEEP).")
        return 1
    print(f"hosts parity: {len(DOORS)} doors answer on all {len(bases)} hosts")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
