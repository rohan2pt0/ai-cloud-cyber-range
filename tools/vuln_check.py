#!/usr/bin/env python3
"""KNOWN HOLES in what we pin: every pinned npm, Python and GitHub Actions package against OSV, the open vulnerability database.

    python3 tools/vuln_check.py            list them; exit 1 when one is high or critical, or when the database cannot be read

Only package names and versions, already public in this repository, are sent. No key is needed. It exists because the alerts page
of the repository is visible only to its owner: a critical one waited there for two weeks (2026-12-25).
"""
from __future__ import annotations

import json
import pathlib
import re
import subprocess
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://api.osv.dev/v1/"


def pins(files: dict[str, str]) -> dict[tuple[str, str, str], list[str]]:
    """{(ecosystem, name, version): [files]} from the text of the repository's files."""
    out: dict[tuple[str, str, str], list[str]] = {}

    def add(eco: str, name: str, version: str, f: str) -> None:
        got = out.setdefault((eco, name, version), [])
        if f not in got:
            got.append(f)

    for f, text in files.items():
        base = f.rsplit("/", 1)[-1]
        if re.fullmatch(r"requirements.*\.txt", base):
            for m in re.finditer(r"^\s*([A-Za-z0-9_.-]+)(?:\[[^\]]*\])?\s*==\s*([^\s;#\\]+)", text, re.M):
                add("PyPI", m[1], m[2], f)
        elif base == "package-lock.json":
            for k, v in json.loads(text).get("packages", {}).items():
                if "node_modules/" in k and v.get("version"):
                    add("npm", k.split("node_modules/")[-1], v["version"], f)
        elif f.startswith(".github/workflows/"):
            for m in re.finditer(r"uses:\s*([\w.-]+/[\w.-]+)[\w./-]*@[0-9a-f]{40}\s*#\s*v?(\d+\.\d+[\d.]*)", text):
                add("GitHub Actions", m[1], m[2], f)
    return out


def post(path: str, data: dict | None = None) -> dict:
    req = urllib.request.Request(API + path, data=json.dumps(data).encode() if data else None, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def holes(found: dict[tuple[str, str, str], list[str]], ask=post) -> list[dict]:
    keys, out = list(found), []
    for i in range(0, len(keys), 500):
        part = keys[i:i + 500]
        res = ask("querybatch", {"queries": [{"package": {"ecosystem": e, "name": n}, "version": v} for e, n, v in part]})["results"]
        for key, r in zip(part, res):
            for x in r.get("vulns", []):
                d = ask("vulns/" + x["id"])
                if d.get("withdrawn") or (not x["id"].startswith("GHSA") and any(a.startswith("GHSA") for a in d.get("aliases", []))):
                    continue                         # the same hole under its other name
                fixed = sorted({e["fixed"] for a in d.get("affected", []) if a.get("package", {}).get("name", "").lower() == key[1].lower()
                                for g in a.get("ranges", []) for e in g.get("events", []) if "fixed" in e})
                out.append({"severity": (d.get("database_specific") or {}).get("severity") or "UNKNOWN", "id": x["id"], "name": key[1], "version": key[2],
                            "what": str(d.get("summary", ""))[:100], "fixed": fixed, "files": found[key]})
    order = ["CRITICAL", "HIGH", "UNKNOWN", "MODERATE", "LOW"]
    return sorted(out, key=lambda h: (order.index(h["severity"]) if h["severity"] in order else 2, h["name"]))


def main() -> int:
    names = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines()
    found = pins({f: (ROOT / f).read_text(encoding="utf-8", errors="replace") for f in names
                  if re.search(r"(^|/)(requirements[^/]*\.txt|package-lock\.json)$|^\.github/workflows/", f)})
    try:
        bad = holes(found)
    except (OSError, ValueError, KeyError) as e:
        print(f"The vulnerability database could not be read ({type(e).__name__}): nothing was checked.")
        return 1
    for h in bad:
        print(f"{h['severity']:<9} {h['name']} {h['version']}  {h['id']}  {h['what']}\n          fixed in {', '.join(h['fixed']) or 'no release yet'}  ({', '.join(h['files'])})")
    print(f"{len(found)} pinned packages checked, {len(bad)} known hole(s).")
    return 1 if any(h["severity"] in ("CRITICAL", "HIGH", "UNKNOWN") for h in bad) else 0


if __name__ == "__main__":
    sys.exit(main())
