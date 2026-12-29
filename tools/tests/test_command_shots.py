"""The Command Center's pages open on one thing to do and keep the rest one tap away (owner 2026-12-29; tools/command_shots.py measures them in a browser)."""
import importlib.util
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _load(rel, name):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_a_page_over_its_budget_is_named():
    cs = _load("tools/command_shots.py", "command_shots_t")
    calm = {"screens": 1.0, "words": 40, "tiny": 0, "low": 0, "sideways": False}
    assert cs.over("controls", "phone", calm) == [] and cs.over("controls", "wide", {**calm, "words": 9999}) == []
    said = " ".join(cs.over("controls", "phone", {"screens": 9.3, "words": 1216, "tiny": 103, "low": 2, "sideways": True}))
    for word in ("9.3 screens", "1216 words", "103 pieces", "2 controls", "sideways"):
        assert word in said


def test_the_controls_page_has_one_action_and_folds_the_rest(tmp_path):
    ct = _load("governance/controls.py", "controls_calm_t")
    ct.LIB, ct._risks = tmp_path / "none.json", lambda: ([], None)
    data = ct.load()
    for cls in [ct.CEILING, *data["classes"][:2]]:
        page = ct.page(data, cls, ct.sx_map(), ct.dominance(data))
        assert page.count("class='go'") == 1, "one primary action"
        front = re.sub(r"<details.*?</details>", "", page.split("<main>")[1].split("class='det'")[0], flags=re.S)
        assert front.count("class='row'") <= 2 and "<table" not in front and "<svg" not in front, "two more steps at most; tables and charts wait"
        assert page.count("<details class='card'>") == 6 and "<details open" not in page
    assert "alone is not enough" not in ct.page(data, ct.CEILING, ct.sx_map(), {c: [] for c in data["classes"]}), "it never says both yes and no"


def test_the_rules_page_opens_on_one_rule_and_keeps_every_part():
    t = (ROOT / "portal" / "index.html").read_text("utf-8")
    for part in ("pillars", "principles", "catalog", "roadmap", "compliance"):
        assert f'<details class="part" id="{part}">' in t, part
    assert t.index('id="tiers"') < t.index('id="pillars"') and "hashchange" in t, "the data rule leads; an old link still opens its part"
