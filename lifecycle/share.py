#!/usr/bin/env python3
"""How much of the work Claude did, measured from git history, so you change your subscription on evidence, not on feel.

    ./securax ai share              this month and the two before it
    ./securax ai share --json       the same, for the cockpit

Every commit counts once, by who wrote it:
- **claude**: a `Co-Authored-By: Claude` trailer, or an `Assisted-by: ... (path C)` Claude subagent.
- **open models**: an `autobuild:` subject, or an `Assisted-by: SecuRAX` trailer (work done in `./securax opencode`, doc 83).
- **you**: anything else.

Each commit also carries the builder rung that wrote it, read from its `Built-by: <provider>/<model>` trailer (OpenCode Go,
OpenRouter, Gemini, the laptop), or `path-c` for a Claude subagent, `claude` for a plain Claude commit, `unknown` for an old
open-model commit with no trailer, `you` for the owner. The rungs are listed per month.

Merge commits are skipped. The goal is Claude at about a fifth of the commits (doc 23); the cockpit lights a caution lamp
above GOAL once a month has at least MIN_COMMITS commits. Commits are a proxy for effort, not tokens: a Claude commit can
be large. Standard library only. Exit codes: 0 ok, 1 not a git checkout.
"""
from __future__ import annotations

import datetime as dt
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
GOAL = 0.20
MIN_COMMITS = 10
SEP = "\x1e"
RUNG_NAMES = {"gocode": "opencode-go"}      # the provider's id -> the rung the owner knows it by
KINDS = ("product", "checks", "paperwork")  # what a change did, shown next to who wrote it
CODE_EXT = {".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".html", ".htm", ".css", ".scss", ".sh", ".bash", ".zsh", ".bat", ".ps1", ".tf", ".hcl", ".rego", ".go", ".rs", ".java", ".rb", ".php", ".c", ".cc", ".cpp", ".h", ".hpp", ".sql", ".lua", ".pl", ".swift", ".kt", ".dart", ".cs", ".vue", ".svelte"}
CODE_NAMES = {"securax", "dockerfile", "containerfile", "makefile"}


def _is_code(path: str) -> bool:
    p = pathlib.PurePosixPath(path)
    return p.suffix.lower() in CODE_EXT or p.name.lower() in CODE_NAMES


def _is_check(path: str) -> bool:
    p = "/" + path.lower().lstrip("/")
    return "/tests/" in p or "/.github/" in p


def kind_of(files: list[str]) -> str:
    """What a change did, in three plain kinds: product code, checks, or paperwork."""
    if any(_is_code(f) and not _is_check(f) for f in files):
        return "product"
    if any(_is_check(f) for f in files):
        return "checks"
    return "paperwork"


def kind(message: str) -> str:
    if re.search(r"^co-authored-by:\s*claude\b", message, re.I | re.M):
        return "claude"
    if re.search(r"^assisted-by:\s*claude\b", message, re.I | re.M):      # a Claude subagent (path C)
        return "claude"
    if message.lstrip().lower().startswith("autobuild:") or re.search(r"^assisted-by:\s*securax\b", message, re.I | re.M):
        return "cheap"
    if re.search(r"^built-by:\s*\S+", message, re.I | re.M):
        return "cheap"
    return "you"


def rung(message: str) -> str:
    """The builder rung that wrote this commit, from its own trailer."""
    m = re.search(r"^built-by:\s*([^\s/]+)", message, re.I | re.M)
    if m:
        provider = m.group(1).lower()
        return RUNG_NAMES.get(provider, provider)
    if re.search(r"^assisted-by:\s*claude\b", message, re.I | re.M):
        return "path-c" if re.search(r"\bpath\s*c\b", message, re.I) else "claude"
    if re.search(r"^co-authored-by:\s*claude\b", message, re.I | re.M):
        return "claude"
    return "unknown" if kind(message) == "cheap" else "you"


def commits(since: str, root: pathlib.Path = ROOT) -> list[tuple[str, str, list[str]]]:
    """(YYYY-MM, message, files) for every non-merge commit since a date. One pass: the names come with the log."""
    out = subprocess.run(["git", "-C", str(root), "log", "--no-merges", f"--since={since}",
                          f"--format={SEP}%cs%n%B{SEP}", "--name-only"],
                         capture_output=True, text=True)
    if out.returncode:
        raise RuntimeError(out.stderr.strip() or "not a git checkout")
    parts = out.stdout.split(SEP)
    rows = []
    for chunk, names in zip(parts[1::2], parts[2::2]):      # SEP date+message SEP, then the file names
        chunk = chunk.strip("\n")
        if chunk:
            day, _, msg = chunk.partition("\n")
            files = [f for f in names.split("\n") if f.strip()]
            rows.append((day[:7], msg, files))
    return rows


def report(rows: list[tuple]) -> list[dict]:
    months: dict[str, dict] = {}
    for row in rows:
        m, msg = row[0], row[1]        # rows may be (month, message, files) or a plain (month, message)
        r = months.setdefault(m, {"month": m, "claude": 0, "cheap": 0, "you": 0, "rungs": {}})
        r[kind(msg)] += 1
        rk = rung(msg)
        r["rungs"][rk] = r["rungs"].get(rk, 0) + 1
    out = []
    for m in sorted(months, reverse=True):
        r = months[m]
        r["total"] = r["claude"] + r["cheap"] + r["you"]
        r["claude_share"] = round(r["claude"] / r["total"], 3) if r["total"] else 0.0
        r["over_goal"] = r["total"] >= MIN_COMMITS and r["claude_share"] > GOAL
        out.append(r)
    return out


def dependency(rep: list[dict]) -> dict:
    """The build's single point of failure: if, over the window, the open models wrote nothing while real work shipped, the
    estate can only be CHANGED by one external AI — whatever the runtime's own resilience. An inert open-model build (its CI
    secret OPENCODE_GO_API_KEY unset, so autobuild and the open-model review never run) is the usual cause."""
    total = sum(r["total"] for r in rep)
    open_models = sum(r["cheap"] for r in rep)
    claude = sum(r["claude"] for r in rep)
    return {"commits": total, "open_model_commits": open_models, "claude_commits": claude,
            "single_ai_dependency": total >= MIN_COMMITS and open_models == 0 and claude > 0}


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    first = dt.date.today().replace(day=1)
    since = (first - dt.timedelta(days=62)).replace(day=1).isoformat()
    try:
        rows = commits(since)
    except RuntimeError as e:
        print(f"Cannot read history: {e}")
        return 1
    rep = report(rows)[:3]
    dep = dependency(rep)
    kinds = {k: 0 for k in KINDS}
    for row in rows:
        kinds[kind_of(row[2])] += 1
    if "--json" in argv:
        print(json.dumps({"goal": GOAL, "months": rep, "dependency": dep, "kinds": kinds}))
        return 0
    if not rep:
        print("No commits in the last three months.")
        return 0
    print(f"Who did the work (commits; goal: Claude at or under {GOAL:.0%})")
    for r in rep:
        print(f"  {r['month']}  Claude {r['claude']:>3}   open models {r['cheap']:>3}   you {r['you']:>3}   "
              f"→ Claude {r['claude_share']:.0%}" + ("  ⚠ over the goal" if r["over_goal"] else ""))
        if r["rungs"]:
            print("      rungs: " + "   ".join(f"{k} {v}" for k, v in sorted(r["rungs"].items())))
    print("What the work did: " + "   ".join(f"{k} {kinds[k]}" for k in KINDS))
    if dep["single_ai_dependency"]:
        print("\n  ⚠ SINGLE POINT OF FAILURE (how the estate is BUILT): the open models wrote none of the last "
              f"{dep['commits']} commits, so only one external AI can change this estate today.")
        print("    The open-model build is inert until its CI secret is set: add OPENCODE_GO_API_KEY (doc 83, section 4),")
        print("    then `./securax autobuild \"task\"` and the open-model review run, and this line clears as they land commits.")
    print("Lower it: ./securax route \"task\" before you start; ./securax autobuild for everything it calls local.")
    print("Commits are a proxy for effort, not tokens. Change your plan only after two months under the goal.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
