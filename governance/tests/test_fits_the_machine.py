"""Fits the machine (principle fits-the-machine, owner 2027-01-02): one place on a device answers how strong it is. Found that day: seven places
each asked for themselves. The list below may only get shorter; a new place asks the one sense instead (queue machine-sense-1)."""
import json
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
SENSE = {"guiding-map/studio/fit.js", "guiding-map/shared/sense.js"}                  # the one sense, now and next
STILL = {"guiding-map/shared/immersive.js", "guiding-map/presence/room.js", "guiding-map/presence/people.js", "guiding-map/presence/atelier.js",
         "guiding-map/wall/score.js", "guiding-map/wall/wall.js"}
OTHERS = re.compile(r"/(tests|vendor|node_modules|wasm|ocr|pdf|vantage)/|\.min\.js$|/scan/scanic|/hear/tinyasr\.js$|moves/3d/view\.js$")       # not our own source, or built from it


def asks_the_hardware() -> set[str]:
    files = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "guiding-map/*.js"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\n")
    return {f for f in files if f and not OTHERS.search(f) and (ROOT / f).is_file()
            and re.search(r"hardwareConcurrency|deviceMemory", (ROOT / f).read_text(encoding="utf-8", errors="replace"))}


def test_no_new_place_asks_the_hardware_for_itself():
    new = asks_the_hardware() - SENSE - STILL
    assert not new, f"ask the one sense (SXFit, then SXSense) instead: {sorted(new)}"


def test_the_rule_is_written_where_every_builder_reads_it():
    text = next(p["text"] for p in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"] if p["id"] == "fits-the-machine")
    assert all(w in text for w in ("Full, Light, Floor", "never go", "stays on that device"))
    assert "`fits-the-machine`" in (ROOT / "AGENTS.md").read_text("utf-8")
