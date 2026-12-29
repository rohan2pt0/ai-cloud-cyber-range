"""The attacks one person can practise from a phone: the network one, and the two crises of `./securax wargame` told in the same steps.

The crises stay in ONE place, governance/wargames.json: the terminal scores them against `expect`, this turns each inject into a step with a plain title and
the three points a good answer covers. A crisis has no machines of its own, so it borrows the sample's made-up company and never shows a machine screen.
"""
from __future__ import annotations

import json
import pathlib

from . import scenario as scn

WARGAMES = pathlib.Path(__file__).resolve().parents[1] / "governance" / "wargames.json"
STORIES = [{"id": "network", "name": "Someone is breaking in", "about": "Defend a small company's machines before and during an attack."},
           {"id": "ransomware", "name": "Every screen shows a ransom note", "about": "Lead the first two hours: contain, restore, report, tell people."},
           {"id": "payment-fraud", "name": "The money has gone", "about": "Stop the payments while the police, the press and the regulator call."}]


def _within(minutes: int) -> str:
    return f"{minutes} minutes" if minutes < 60 else "an hour" if minutes == 60 else f"{minutes // 60} hours"


def build(story: str) -> dict:
    """A crisis as a scenario: one step per inject, opened in order."""
    lib = json.loads(WARGAMES.read_text("utf-8"))
    if story not in lib["scenarios"]:
        raise ValueError(f"no story called {story!r}")
    w, sample = lib["scenarios"][story], json.loads(scn.SAMPLE.read_text("utf-8"))
    line = sorted(w["injects"], key=lambda i: int(i["at_min"]))
    end = int(line[-1]["at_min"]) + 60
    return {**{k: sample[k] for k in ("org", "domain", "team_default", "zones", "admin", "hosts")}, "name": next(s["name"] for s in STORIES if s["id"] == story), "about": w["about"],
            "crisis": True, "duration_minutes": end, "phases": [{"name": "Attack", "until_minute": end, "attacks_allowed": True, "about": w["about"]}],
            "tasks": [{"id": i["id"], "phase": "The crisis", "points": 30, "opens_at_minute": int(i["at_min"]), "title": i["title"],
                       "description": i["text"].removeprefix("WORST CASE: ")[:1].upper() + i["text"].removeprefix("WORST CASE: ")[1:],
                       "question": f"You have {_within(int(i['sla_min']))}. What do you do, and who does it?",
                       "hint": f"This belongs to {lib['owners'][i['owner']]}. What must they do before anything else?", "good": i["good"]} for i in line]}


def path(story: str, folder: pathlib.Path) -> pathlib.Path | None:
    """The scenario file for a story: None is the built-in sample."""
    if story == "network":
        return None
    folder.mkdir(parents=True, exist_ok=True)
    p = folder / f".story-{story}.json" if story in {s["id"] for s in STORIES} else None
    if p is None:
        raise ValueError(f"no story called {story!r}")
    p.write_text(json.dumps(build(story)), "utf-8")
    return p
