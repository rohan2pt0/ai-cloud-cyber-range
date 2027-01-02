#!/usr/bin/env python3
"""One feature at a time (the owner's way of working, 2027-01-03): a story is written, built, used for a day or two, fixed, understood,
and only then does the next one start. Each is a file stories/PROJECT/NN-name.md with a "Status:" line; /grill-me moves them along.

    python3 lifecycle/stories.py               where you are, and the one next step
    python3 lifecycle/stories.py --may-start   exit 0 when the next story may be built, 1 when something is in the way
    python3 lifecycle/stories.py --check       exit 1 when a file breaks the rule
"""
import datetime
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
STATES = ("written", "building", "using", "understood")
MIN_DAYS = 1


def read(root: pathlib.Path) -> list[dict]:
    out = []
    for p in sorted((root / "stories").glob("*/[0-9][0-9]-*.md")):
        text = p.read_text("utf-8")
        get = lambda k: (re.search(rf"^{k}:[ \t]*(.*)$", text, re.M) or [None, ""])[1].strip()  # noqa: E731
        out.append({"file": p.relative_to(root).as_posix(), "project": p.parent.name, "title": text.split("\n", 1)[0].lstrip("# ").strip(),
                    "status": get("Status"), "since": get("Using since"), "words": text.partition("## In my words")[2].strip()})
    return out


def problems(stories: list[dict], root: pathlib.Path) -> list[str]:
    bad = [f"{s['file']}: Status must be one of {', '.join(STATES)}" for s in stories if s["status"] not in STATES]
    bad += [f"{s['file']}: no 'Using since:' date" for s in stories if s["status"] in ("using", "understood") and not _date(s["since"])]
    bad += [f"{s['file']}: understood, but 'In my words' is empty" for s in stories if s["status"] == "understood" and not s["words"]]
    bad += [f"stories/{n}: no PRD.md" for n in sorted({s["project"] for s in stories}) if not (root / "stories" / n / "PRD.md").is_file()]
    busy = [s["file"] for s in stories if s["status"] in ("building", "using")]
    return bad + ([f"more than one story at once: {', '.join(busy)}"] if len(busy) > 1 else [])


def _date(v: str):
    try:
        return datetime.date.fromisoformat(v)
    except ValueError:
        return None


def step(stories: list[dict], today: datetime.date) -> tuple[bool, str]:
    """(may the next story be built, the one next step in plain words)"""
    for s in stories:
        if s["status"] == "building":
            return False, f"Being built: {s['title']} ({s['file']}). Finish it first."
        if s["status"] == "using":
            day = _date(s["since"])
            if not day or (today - day).days < MIN_DAYS:
                return False, f"In use: {s['title']}. Use it for a day or two and note what bothers you."
            return False, f"In use since {s['since']}: {s['title']}. Fix what bothered you, then type  /grill-me check me"
    nxt = next((s for s in stories if s["status"] == "written"), None)
    if nxt:
        return True, f"Next: {nxt['title']} ({nxt['file']}). Type  /grill-me next"
    return False, "No story is waiting. Type  /grill-me  and your idea."


def main(argv: list[str], root: pathlib.Path = ROOT, today: datetime.date | None = None) -> int:
    stories = read(root)
    bad = problems(stories, root)
    if bad:
        print("\n".join(f"✗ {b}" for b in bad))
        return 1
    if "--check" in argv:
        print(f"✔ {len(stories)} stories, one at a time")
        return 0
    may, say = step(stories, today or datetime.date.today())
    done = sum(s["status"] == "understood" for s in stories)
    print(say + (f"\nUnderstood so far: {done} of {len(stories)}." if stories else ""))
    return 0 if may or "--may-start" not in argv else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
