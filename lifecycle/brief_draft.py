"""Draft a golden brief (.claude/skills/delegate/GOLDEN-BRIEF.md) from a queue item's ask and next fields, and check it.

    python3 lifecycle/brief_draft.py <queue-id>           print the draft and the check result; change nothing
    python3 lifecycle/brief_draft.py <queue-id> --write   also save a fit draft in the item's "brief" field

No model is called: code fills the template and lifecycle/autobuild_ci.py check judges it. --write is for the owner: the
dispatcher sends a saved brief to a builder, so read the draft first. A brief already there is never overwritten.
--queue PATH reads another queue file. Exit: 0 fit, 1 not fit or not written, 2 wrong use.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUEUE = ROOT / "governance" / "queue.json"
CHECK = ROOT / "lifecycle" / "autobuild_ci.py"


def clip(text: str, limit: int) -> str:
    """One line of at most `limit` characters, cut at a word."""
    text = " ".join(str(text or "").split()).rstrip(".")
    return text if len(text) <= limit else text[:limit - 3].rsplit(" ", 1)[0] + "..."


def draft(item: dict) -> str:
    """The six template lines. The limits keep the whole brief under 1,500 characters."""
    ident = item["id"]
    test = "lifecycle/tests/test_" + re.sub(r"\W+", "_", ident).strip("_") + ".py"
    ask = clip(re.sub(r"^Owner [\d-]+:\s*", "", str(item.get("ask", ""))), 320) or ident
    step = clip(item.get("next", ""), 420) or "find where this lives and make the smallest change that delivers the outcome"
    return "\n".join([
        f"{ident}: {ask} (owner {item.get('added', 'undated')}; queue id {ident}, slice 1).",
        f"Test first: add {test}. It must fail now because the outcome is missing. It passes when the outcome above and "
        "the next step below are each asserted.",
        f"Change: {step}. At most four files. Do not touch: anything this step does not need.",
        "Reuse: the existing helper or pattern nearest to this (grep for it first), never a new one.",
        "Paperwork: one CHANGELOG.md line under [Unreleased]; python3 tools/readme_sync.py.",
        "Out of scope (a later slice): everything past this one step.",
    ])


def check(text: str) -> tuple[int, str]:
    r = subprocess.run([sys.executable, str(CHECK), "check"], env={**os.environ, "TASK": text},
                       capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("queue_id")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--queue", type=pathlib.Path, default=QUEUE)
    a = ap.parse_args(argv)
    queue = json.loads(a.queue.read_text("utf-8"))
    item = next((i for i in queue["items"] if i.get("id") == a.queue_id), None)
    if item is None:
        print(f"no queue item '{a.queue_id}' in {a.queue}: ./securax backlog lists the ids", file=sys.stderr)
        return 2
    text = draft(item)
    rc, said = check(text)
    print(text)
    print("\ncheck: " + ("fit" if rc == 0 else "not fit\n" + said))
    if not a.write:
        return rc
    if rc or item.get("brief"):
        print("not written: " + ("the draft is not fit" if rc else "the item already has a brief"))
        return 1
    item["brief"] = text
    tmp = a.queue.with_name(a.queue.name + ".tmp")
    tmp.write_text(json.dumps(queue, indent=2, ensure_ascii=False) + "\n", "utf-8")
    tmp.replace(a.queue)
    print(f"written to the brief of {a.queue_id}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
