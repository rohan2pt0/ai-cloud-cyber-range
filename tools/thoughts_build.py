"""The thoughts, from one plain text file: python3 tools/thoughts_build.py writes guiding-map/thoughts/thoughts.json from thoughts.txt.

One line a thought: area|h or -|the thought|who|where to check it. To add one, add a line and run this. It refuses a repeat, a line over 140
characters, or a card over the word budget (governance/visual_budget.json), so a thought can never push Today's own content down the page.
A living author's idea is told in our own words with credit; whole passages and newsletters are never copied."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
HERE = ROOT / "guiding-map" / "thoughts"
AREAS = {"career", "money", "health", "family", "love", "growth", "fun", "env"}
GOALS = {"career": ["job"], "money": ["safety"]}


def build() -> dict:
    cap = json.loads((ROOT / "governance" / "visual_budget.json").read_text("utf-8"))["now"]["today"]["thought_words"]
    out, seen, n, bad = [], {}, {}, []
    for no, line in enumerate((HERE / "thoughts.txt").read_text("utf-8").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        part = [x.strip() for x in line.split("|")]
        if len(part) != 5 or part[0] not in AREAS or part[1] not in "h-" or not all(part[2:]):
            bad.append(f"line {no}: needs area|h or -|thought|who|source")
            continue
        area, heavy, text, who, src = part
        key = re.sub(r"[^a-z]", "", text.lower())
        words = len(f"Thought for today {text} {who} · {src}".split())
        if key in seen:
            bad.append(f"line {no}: the same as line {seen[key]}")
        if len(text) > 140 or words > cap:
            bad.append(f"line {no}: too long ({words} words on the card, {cap} allowed): {text[:50]}")
        seen[key] = no
        n[area] = n.get(area, 0) + 1
        t = {"id": f"{area}-{n[area]}", "area": area, "who": who, "src": src, "text": text}
        if area in GOALS:
            t["goals"] = GOALS[area]
        if heavy == "h":
            t["mood"] = "heavy"
        out.append(t)
    if bad:
        raise SystemExit("\n".join(bad))
    return {"about": " ".join(__doc__.split("\n\n")[1].split()), "version": 2, "thoughts": out}


def text() -> str:
    d = build()
    rows = ",\n".join("  " + json.dumps(t, ensure_ascii=False) for t in d["thoughts"])
    return f'{{\n "about": {json.dumps(d["about"])},\n "version": 2,\n "thoughts": [\n{rows}\n ]\n}}\n'


if __name__ == "__main__":
    new = text()
    f = HERE / "thoughts.json"
    if "--check" in sys.argv:
        sys.exit(0 if f.read_text("utf-8") == new else "thoughts.json is not built from thoughts.txt: python3 tools/thoughts_build.py")
    f.write_text(new, "utf-8")
    print(new.count('"id"'), "thoughts")
