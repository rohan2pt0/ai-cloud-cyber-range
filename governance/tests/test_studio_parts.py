"""The design studio's shelf (governance/studio-parts.json, principle `living-parts`, owner 2026-12-29): every 3D program we ship is on it, each part still
has the interface it promises, somebody uses it, nobody keeps a second copy, and a next use is a dated queue item, not a wish."""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
PARTS = json.loads((ROOT / "governance" / "studio-parts.json").read_text("utf-8"))["parts"]


def read(f: str) -> str:
    return (ROOT / f).read_text("utf-8")


def test_each_part_is_real_and_keeps_its_interface():
    assert len({p["id"] for p in PARTS}) == len(PARTS)
    models = json.loads(read("governance/threat-models.json"))["models"]
    for p in PARTS:
        assert all((ROOT / f).is_file() for f in [*p["source"], p["file"], *p["used_by"]]), p["id"]
        assert p["gives"] and p["use"] and p["licence"] and p["used_by"], p["id"]
        text = "\n".join(read(f) for f in p["source"])
        for n in p["needs"]:
            assert n in text, f"{p['id']} no longer offers {n}: keep it, or change every page that uses it and this shelf"
        assert p["threat_model"] is None or p["threat_model"] in models, p["id"]


def test_every_3d_program_is_on_the_shelf():
    files = subprocess.run(["git", "ls-files", "guiding-map", "website", "portal"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
    ours = {f for f in files if f.endswith(".js") and "/tests/" not in f and "Three.js Authors" in read(f)}
    assert ours == {p["file"] for p in PARTS if (ROOT / p["file"]).suffix == ".js" and "Three.js Authors" in read(p["file"])}


def test_a_next_use_has_a_date():
    items = {i["id"]: i for i in json.loads(read("governance/queue.json"))["items"]}
    for p in PARTS:
        if p["next"]:
            assert items[p["queue"]]["due"], p["id"]


def test_the_principle_and_the_guide_point_here():
    ids = [x["id"] for x in json.loads(read("governance/principles.json"))["principles"]]
    assert "living-parts" in ids and "studio-parts.json" in read("governance/design.json") and "studio-parts.json" in read("AGENTS.md")
