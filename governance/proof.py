#!/usr/bin/env python3
"""Delivery numbers for the public: one small set of safe totals a page can show, and nothing else (owner 2026-12-04).

    python3 governance/proof.py                         the totals as JSON to the screen; no file is written
    python3 governance/proof.py --runs R.json --facts F.json --out proof.json   read two JSON files and write the totals
    python3 governance/proof.py --repo                  gather the facts from this repository (git, the catalogs)

The only keys that may appear are updates_per_week, checks_broken_share, time_to_put_right_hours, tests, threat_models,
open_model_share and as_of. Every value is a number or a date: a name, an e-mail, an address or money raises ValueError, so
personal data can never reach a public page. A number that cannot be measured is left out, never shown as a false zero.

It reuses the estate's own counting, never a second way: checks_broken_share and time_to_put_right_hours come from
governance/delivery.py's run_metrics; tests come from tools/features_sync.py's facts; updates_per_week from
governance/delivery.py; open_model_share from lifecycle/share.py. Standard library only.
"""
from __future__ import annotations

import argparse
import datetime as dt
import importlib.util
import json
import math
import pathlib
import re
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")
# The one list a public page may show. The two run keys are read from the checks on main; the rest are the repository's.
ALLOWED = ("updates_per_week", "checks_broken_share", "time_to_put_right_hours", "tests", "threat_models",
           "open_model_share", "as_of")


def _load(name: str, rel: str):
    """A sibling module by path, so this file never depends on how the estate is installed."""
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _safe(value):
    """A value a public page may carry: a finite number or an ISO date. Anything else (a name, an e-mail, an address,
    money) is refused, so no personal data can slip through."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        if isinstance(value, str) and DATE_RE.fullmatch(value):
            return value
        raise ValueError(f"not a public number or date: {value!r}")
    if not math.isfinite(value):
        raise ValueError(f"not a finite number: {value!r}")
    return value


def numbers(runs: list[dict] | None, repo_facts: dict | None, now: float | None = None) -> dict:
    """The safe totals: run_metrics(runs) for the two checks keys, merged with the repository's own facts. Only the allowed
    keys, only numbers and dates; a value that cannot be measured is left out, never a false zero."""
    facts = dict(repo_facts or {})
    for key in facts:
        if key not in ALLOWED:
            raise ValueError(f"not a public number: {key}")
    m = _load("proof_delivery", "governance/delivery.py").run_metrics(runs, now if now is not None else time.time())
    raw = {
        "updates_per_week": facts.get("updates_per_week"),
        "checks_broken_share": m["red_rate"] if m["red_rate"] is not None else facts.get("checks_broken_share"),
        "time_to_put_right_hours": m["mend_hours"] if m["mend_hours"] is not None else facts.get("time_to_put_right_hours"),
        "tests": facts.get("tests"),
        "threat_models": facts.get("threat_models"),
        "open_model_share": facts.get("open_model_share"),
        "as_of": facts.get("as_of") or dt.date.today().isoformat(),
    }
    return {key: _safe(value) for key, value in raw.items() if value is not None}


def _count_tests() -> int | None:
    """The test count from tools/features_sync.py's facts (a string like "750+"), as a plain number. None when it cannot be read."""
    try:
        return int(re.sub(r"\D", "", _load("proof_facts", "tools/features_sync.py").facts()["tests"]))
    except (OSError, KeyError, ValueError):
        return None


def _count_threat_models() -> int | None:
    try:
        return len(json.loads((ROOT / "governance" / "threat-models.json").read_text("utf-8"))["models"])
    except (OSError, KeyError, ValueError):
        return None


def _open_model_share() -> float | None:
    """The share of recent commits written by the open models, from lifecycle/share.py over the last three months."""
    try:
        share = _load("proof_share", "lifecycle/share.py")
        first = dt.date.today().replace(day=1)
        since = (first - dt.timedelta(days=62)).replace(day=1).isoformat()
        dep = share.dependency(share.report(share.commits(since)))
        return round(dep["open_model_commits"] / dep["commits"], 3) if dep["commits"] else None
    except (OSError, RuntimeError, KeyError, ValueError):
        return None


def _ships_per_week() -> float | None:
    try:
        return _load("proof_delivery2", "governance/delivery.py").compute()["ships_per_week"]
    except (OSError, KeyError, ValueError):
        return None


def repo_facts() -> dict:
    """The repository's own counts, gathered from the estate's engines (never a second way). Anything that cannot be read is
    left out, so numbers() omits it rather than showing a false zero."""
    gather = {"updates_per_week": _ships_per_week, "tests": _count_tests, "threat_models": _count_threat_models,
              "open_model_share": _open_model_share}
    return {key: value for key, fn in gather.items() if (value := fn()) is not None}


def _read_json(path: str | None):
    if not path:
        return None
    try:
        return json.loads(pathlib.Path(path).read_text("utf-8"))
    except (OSError, ValueError):
        return None


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="proof", description=__doc__.split("\n")[0],
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--runs", help="a JSON file of the checks on main (name, conclusion, created_at, head_sha)")
    ap.add_argument("--facts", help="a JSON file of the repository's own counts")
    ap.add_argument("--repo", action="store_true", help="gather the facts from this repository instead of --facts")
    ap.add_argument("--out", help="write the totals here; without it the screen is the only place they appear")
    a = ap.parse_args(argv)
    facts = _read_json(a.facts) or (repo_facts() if a.repo else {})
    text = json.dumps(numbers(_read_json(a.runs), facts), indent=1, sort_keys=True)
    if a.out:
        pathlib.Path(a.out).write_text(text + "\n", "utf-8")
    else:
        print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
