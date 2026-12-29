"""The range's crises as rooms to face (owner 2026-12-29: reusable across the estate). One source, governance/wargames.json: the terminal scores them, the
range tells them step by step (exercise/stories.py), and this writes them for Face the room.

    python3 tools/stories_to_rooms.py          write guiding-map/presence/stories.js
    python3 tools/stories_to_rooms.py check    fail when it is out of date
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "guiding-map" / "presence" / "stories.js"
NAMES = {"ransomware": "Every screen shows a ransom note", "payment-fraud": "The money has gone"}      # as in exercise/stories.py; a test holds the two in step
BRIEF = {"ransomware": ["Your servers are locked, and the screens ask for money.", "The backups are the next thing they want.", "Two hours decide how long people go without you."],
         "payment-fraud": ["Money has left, and the books do not match.", "More payments are waiting to go.", "The police, the press and the regulator will all call today."]}
BY = {"SOC": "The security desk", "Infra": "The server team", "Sectoral CERT": "The response agency", "Beneficiary bank": "The other bank", "Press": "A journalist", "HR": "The staff office",
      "Police": "The police", "Regulator": "The regulator", "Staff": "The staff", "Operations": "Payments", "Estate": "The machine room"}      # a new voice needs a plain name here
HEAD = "// Written by tools/stories_to_rooms.py from governance/wargames.json: the range's crises, asked aloud. Change them there, never here.\n"


def ask(i: dict, seat: int) -> dict:
    return {"who": seat, "by": BY[i["from"]], "ask": i["aloud"],
            **({"cut": i["presses"]} if i.get("presses") else {}), "hold": [g["do"] for g in i["good"]], "miss": [g["miss"] for g in i["good"]]}


def rooms() -> dict:
    lib, out = json.loads((ROOT / "governance" / "wargames.json").read_text("utf-8"))["scenarios"], {}
    for k, name in NAMES.items():
        line = sorted(lib[k]["injects"], key=lambda i: int(i["at_min"]))
        out[k] = {"name": name, "people": ["", "", ""], "brief": BRIEF[k],
                  "asks": [ask(i, (n + 1) % 3) for n, i in enumerate(line)]}
    return out


def text() -> str:
    return HEAD + "export const STORIES = " + json.dumps(rooms(), ensure_ascii=False, indent=1) + ";\n"


if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        sys.exit(0 if OUT.exists() and OUT.read_text("utf-8") == text() else "out of date: run python3 tools/stories_to_rooms.py")
    OUT.write_text(text(), "utf-8")
    print("written", OUT.relative_to(ROOT))
