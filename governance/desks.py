#!/usr/bin/env python3
"""The desks: every part of SecuRAX has a named desk with its duties, limits and handbook, so it can be handed to a team later.

    ./securax desks                    every desk: what it is for and what it may do alone
    ./securax desks list               the same list
    ./securax desks show ID            one desk: duties, tools, limits, handbook and measures
    ./securax desks can ID ACTION      who decides one action: alone, asks or no
    ./securax desks handover ID        print the handover: duties, limits, handbook and the first week
    ./securax desks check              every desk is whole and no action is both alone and asks

The desks are public in governance/desks.json and hold no person's name. Who holds a desk is kept only in vault/desks.json.
A desk may do its alone actions by itself. It asks a person before anything that sends, signs, pays, deletes or changes a public
promise, and it never does what its never list says. Standard library only. Exit codes: 0 ok, 1 a problem, 2 bad usage.
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
REG = ROOT / "governance" / "desks.json"

FIELDS = ("id", "name", "outcome", "duties", "tools", "alone", "asks", "never", "handbook", "measures", "backup")
DESK_IDS = ("launch", "press", "content", "legal", "money", "sales", "support", "product")
WORDS = ("id", "name", "outcome", "backup")
LISTS = ("duties", "tools", "alone", "asks", "never", "handbook", "measures")


def registry() -> dict:
    return json.loads(REG.read_text("utf-8"))


def desk(did: str) -> dict:
    for d in registry().get("desks", []):
        if d.get("id") == did:
            return d
    raise KeyError(did)


def can(did: str, action: str) -> str:
    """Who decides one action for a desk: 'alone', 'asks' or 'no'."""
    try:
        d = desk(did)
    except KeyError:
        return "no"
    if action in (d.get("alone") or []):
        return "alone"
    if action in (d.get("asks") or []):
        return "asks"
    return "no"


def limits(d: dict) -> list[str]:
    return [
        "Alone: " + (", ".join(d.get("alone") or []) or "nothing"),
        "Asks a person first: " + (", ".join(d.get("asks") or []) or "nothing"),
        "Never: " + (", ".join(d.get("never") or []) or "nothing"),
    ]


def first_week(d: dict) -> list[str]:
    steps = [s for s in (d.get("handbook") or [])[:3] if isinstance(s, str)]
    if steps:
        return steps
    return [s for s in (d.get("duties") or [])[:2] if isinstance(s, str)] or ["Read the desk and do the first duty"]


def handover(did: str) -> str:
    """Print the handover for one desk, with no person's name, and return the same text."""
    d = desk(did)
    lines = [
        f"Handover: {d['name']} ({d['id']})",
        "",
        f"Outcome: {d['outcome']}",
        "",
        "Duties:",
        *[f"  - {x}" for x in d["duties"]],
        "",
        "Limits:",
        *[f"  - {x}" for x in limits(d)],
        "",
        "Tools: " + ", ".join(d["tools"]),
        "",
        "Handbook:",
        *[f"  - {x}" for x in d["handbook"]],
        "",
        "First week:",
        *[f"  - {x}" for x in first_week(d)],
        "",
        "Measures:",
        *[f"  - {x}" for x in d["measures"]],
        "",
        f"Backup desk: {d['backup']}",
    ]
    text = "\n".join(lines)
    print(text)
    return text


def _shape(d: dict, did: str) -> list[str]:
    bad = [f"{did}: missing {f}" for f in FIELDS if f not in d]
    bad += [f"{did}: {f} must be words" for f in WORDS if not isinstance(d.get(f), str) or not d.get(f).strip()]
    for f in LISTS:
        v = d.get(f)
        if not isinstance(v, list) or not v or any(not isinstance(x, str) or not x.strip() for x in v):
            bad.append(f"{did}: {f} must be a non-empty list of words")
    return bad


def _action_problems(d: dict, did: str) -> list[str]:
    bad = []
    for one, two in (("alone", "asks"), ("alone", "never"), ("asks", "never")):
        shared = set(d.get(one) or []) & set(d.get(two) or [])
        if shared:
            bad.append(f"{did}: {', '.join(sorted(shared))} is both {one} and {two}")
    return bad


def _backup_problems(d: dict, did: str, ids: list[str]) -> list[str]:
    b = d.get("backup")
    if not isinstance(b, str) or not b:
        return []
    if b == d.get("id"):
        return [f"{did}: backup cannot be itself"]
    if b not in ids:
        return [f"{did}: backup {b} is not a desk"]
    return []


def _desk_items(items: list[dict] | dict | None) -> tuple[bool, list | None]:
    if items is None:
        return True, registry().get("desks", [])
    if isinstance(items, dict):
        return False, items.get("desks", [])
    return False, items if isinstance(items, list) else None


def _shipped_problems(rows: list, ids: list) -> list[str]:
    bad = []
    if len(rows) != len(DESK_IDS):
        bad.append(f"{len(rows)} desks: expected {len(DESK_IDS)}")
    present = {x for x in ids if isinstance(x, str)}
    missing = [x for x in DESK_IDS if x not in present]
    if missing:
        bad.append("missing desks: " + ", ".join(missing))
    extra = sorted(present - set(DESK_IDS))
    if extra:
        bad.append("unknown desks: " + ", ".join(extra))
    return bad


def problems(items: list[dict] | dict | None = None) -> list[str]:
    shipped, rows = _desk_items(items)
    if rows is None:
        return ["the desk list is missing"]
    bad: list[str] = []
    ids = [d.get("id") for d in rows if isinstance(d, dict)]
    if len(ids) != len(set(ids)):
        bad.append("two desks share an id")
    if shipped:
        bad += _shipped_problems(rows, ids)
    for d in rows:
        if not isinstance(d, dict):
            bad.append("a desk is not a record")
            continue
        did = d.get("id") or "(no id)"
        bad += _shape(d, did)
        bad += _action_problems(d, did)
        bad += _backup_problems(d, did, ids)
    return bad


def _list(items: list[dict]) -> None:
    print("The desks and what each is for:\n")
    for d in items:
        print(f"  {d['id']:9} {d['name']}: {d['outcome']}")
    print("\nTry one:  ./securax desks show press   or   ./securax desks handover press")


def _show(d: dict) -> None:
    print(f"\n{d['name']} ({d['id']})\n\nOutcome: {d['outcome']}\n")
    print("Duties:")
    for x in d["duties"]:
        print(f"  - {x}")
    print("\nTools: " + ", ".join(d["tools"]))
    print("\nLimits:")
    for x in limits(d):
        print(f"  - {x}")
    print("\nHandbook:")
    for x in d["handbook"]:
        print(f"  - {x}")
    print("\nMeasures:")
    for x in d["measures"]:
        print(f"  - {x}")
    print(f"\nBackup desk: {d['backup']}")


def _need_desk(a: list[str], items: list[dict], cmd: str) -> str | None:
    ids = [d.get("id") for d in items]
    if len(a) < 2 or a[1] not in ids:
        print(f"Say which desk: {', '.join(ids)}. For example:  ./securax desks {cmd} press")
        return None
    return a[1]


def _show_cmd(a: list[str], items: list[dict]) -> int:
    did = _need_desk(a, items, "show")
    if did is None:
        return 2
    if len(a) != 2:
        print(__doc__)
        return 2
    _show(desk(did))
    return 0


def _can_cmd(a: list[str], items: list[dict]) -> int:
    did = _need_desk(a, items, "can")
    if did is None:
        return 2
    if len(a) != 3:
        print("Say the desk and the action, for example:  ./securax desks can press send-email")
        return 2
    print(can(did, a[2]))
    return 0


def _handover_cmd(a: list[str], items: list[dict]) -> int:
    did = _need_desk(a, items, "handover")
    if did is None:
        return 2
    if len(a) != 2:
        print(__doc__)
        return 2
    handover(did)
    return 0


def main(argv: list[str] | None = None) -> int:
    a = list(sys.argv[1:] if argv is None else argv)
    cmd = a[0] if a else "list"
    if cmd in ("-h", "--help", "help"):
        print(__doc__)
        return 0
    items = registry().get("desks", [])
    if cmd == "check":
        bad = problems()
        print("\n".join("bad: " + b for b in bad) if bad else f"ok: {len(items)} desks, all whole and inside the limits")
        return 1 if bad else 0
    if cmd in ("list", "page"):
        _list(items)
        return 0
    run = {"show": _show_cmd, "can": _can_cmd, "handover": _handover_cmd}.get(cmd)
    if run is None:
        print(__doc__)
        return 2
    return run(a, items)


if __name__ == "__main__":
    raise SystemExit(main())
