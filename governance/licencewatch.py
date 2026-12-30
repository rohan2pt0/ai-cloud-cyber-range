#!/usr/bin/env python3
"""Has a component we lean on changed its licence? (doc 110)

    ./securax venture licences            what each component is under, what we could not see, and the way out if it turns
    ./securax venture licences --check    ask now (the weekly routine does): one message when a licence has turned

Projects that many people relied on have changed their licence overnight, and the ones that came through well had somewhere to go. So once a
week the licence of every bundled component is read from deps.dev, an open index of public code, and compared with `source.says` in
governance/licences.json, which a person has read. Only the public names of the projects are sent. An index that cannot name a licence says
"non-standard": those are listed as needing a person's eyes, never counted as fine. No answer is never a turn.
What we already run stays under the licence it came with, so a turn is a reason to stop updating that part and read, not to panic.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
REGISTER = ROOT / "governance" / "licences.json"
KEPT = ROOT / "vault" / "licence-watch.json"
INDEX = "https://api.deps.dev/v3/projects/"
UNSEEN = "non-standard"


def says(repo: str) -> str:
    """The licence the index names for this project."""
    req = urllib.request.Request(INDEX + urllib.parse.quote(repo, safe=""), headers={"User-Agent": "licence-check/1"})
    with urllib.request.urlopen(req, timeout=20) as r:  # noqa: S310 - one fixed https address
        got = json.loads(r.read(200_000)).get("license")
    if not isinstance(got, str) or not 1 < len(got) < 80:
        raise ValueError("no licence in the answer")
    return got


def parts(register: pathlib.Path = REGISTER) -> list[dict]:
    return [c for c in json.loads(register.read_text("utf-8"))["components"] if c.get("source")]


def check(asker=says, register: pathlib.Path = REGISTER, kept: pathlib.Path = KEPT, tell=None, today: str = "") -> dict:
    """Compare each component with what a person read. A turn is told once; it stays on the list until licences.json is brought up to date."""
    try:
        old = json.loads(kept.read_text("utf-8"))
    except (OSError, ValueError):
        old = {}
    was, told, turned, silent = old.get("turned") or {}, old.get("told") or {}, {}, []
    for c in parts(register):
        try:
            now = asker(c["source"]["repo"])
        except Exception:  # noqa: BLE001 - an index that does not answer says nothing about a licence
            silent.append(c["id"])
            if c["id"] in was and was[c["id"]]["was"] == c["source"]["says"]:
                turned[c["id"]] = was[c["id"]]
            continue
        if now != c["source"]["says"]:
            turned[c["id"]] = {"was": c["source"]["says"], "now": now}
    new = {k: v for k, v in turned.items() if told.get(k) != v}
    said = not new or (tell is not None and tell(message(new, register)) == 0)       # not told: it is tried again next time
    out = {"at": today or dt.date.today().isoformat(), "turned": turned, "silent": silent, "told": turned if said else {k: v for k, v in turned.items() if k not in new}}
    kept.parent.mkdir(parents=True, exist_ok=True)
    kept.write_text(json.dumps(out, indent=1), "utf-8")
    return {**out, "new": sorted(new)}


def message(new: dict, register: pathlib.Path = REGISTER) -> str:
    by = {c["id"]: c for c in parts(register)}
    return " ".join(f"{k} changed its licence from {v['was']} to {v['now']}. The version you run keeps its old one, so nothing stops today."
                    + (f" If it does not suit you: {by[k]['way_out']}." if by[k].get("way_out") else "") for k, v in sorted(new.items()))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="securax venture licences", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args(argv)
    if a.check:
        def tell(text: str) -> int:
            sys.path.insert(0, str(ROOT / "governance"))
            import notify  # noqa: PLC0415 - only when there is something to say
            return 0 if notify.deliver(text, title="A licence has changed") in (0, 1) else 2       # 1: kept, and sent later by itself
        r = check(tell=tell)
        print(message(r["turned"]) if r["turned"] else f"No licence has changed ({len(parts()) - len(r['silent'])} checked, {len(r['silent'])} gave no answer).")
        return 0
    for c in parts():
        eyes = "  (an index cannot name it: read it yourself once a year)" if c["source"]["says"] == UNSEEN else ""
        print(f"{c['id']}: {c['licence']}{eyes}" + (f"\n    way out: {c['way_out']}" if c.get("way_out") else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
