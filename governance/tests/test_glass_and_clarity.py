"""Principle glass-and-clarity (owner 2026-12-08; docs/specs/glass-and-clarity.md) is held, not hoped for: pinch-zoom is never
blocked anywhere we ship, every frosted-glass rule has a solid way back (a ratchet that only goes down), the browser audit
judges reading size and contrast, and every future build is told the rule before it starts."""
import importlib.util
import json
import pathlib
import re
import sys
import types

from lifecycle import brief, clarity, fitness

ROOT = pathlib.Path(__file__).resolve().parents[2]


# ---- 1. pinch-zoom is never blocked --------------------------------------------------------------------------------
def test_a_viewport_that_blocks_zoom_is_caught_in_html_js_and_python_strings():
    bad = [
        '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">',
        '<meta name="viewport" content="width=device-width,maximum-scale=1">',
        '<meta content="width=device-width, user-scalable=0" name="viewport">',
        'h += "<meta name=\\"viewport\\" content=\\"width=device-width,maximum-scale=1.0\\">";',
    ]
    for b in bad:
        assert clarity.zoom_problems(b), b
    good = ['<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
            "<meta name='viewport' content='width=device-width, maximum-scale=5'>"]
    for g in good:
        assert clarity.zoom_problems(g) == [], g


def test_no_page_we_ship_blocks_pinch_zoom():
    files = clarity.shipped()
    assert any(f.startswith("guiding-map/") for f in files) and any(f.startswith("website/") for f in files)
    assert any(f.startswith("portal/") for f in files) and "governance/oskit.py" in files, "the kit editions' generator is scanned"
    blockers = {f: v["zoom"] for f, v in clarity.scan(files).items() if v["zoom"]}
    assert not blockers, blockers


# ---- 2. glass has a solid way back -----------------------------------------------------------------------------------
def test_glass_without_a_reduced_transparency_fallback_is_caught():
    css = ".bar{background:rgba(0,0,0,.9);backdrop-filter:blur(20px)}"
    assert len(clarity.glass_problems(css)) == 1
    fenced = css + "@media (prefers-reduced-transparency:reduce){.bar{background:#111;backdrop-filter:none}}"
    assert clarity.glass_problems(fenced) == []
    other = css + "@media (prefers-reduced-transparency:reduce){.sheet{backdrop-filter:none}}"
    assert len(clarity.glass_problems(other)) == 1, "a fallback for another selector does not count"
    universal = css + "@media (prefers-reduced-transparency: reduce){*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}}"
    assert clarity.glass_problems(universal) == []
    assert clarity.glass_problems(".x{backdrop-filter:none}") == [], "turning glass off is not glass"


def test_glass_inside_a_js_string_is_read_with_its_real_selector():
    js = 'const css = ".a{color:red}" +\n  "#gmToast{background:rgba(1,2,3,.9);backdrop-filter:blur(8px)}";'
    probs = clarity.glass_problems(js)
    assert len(probs) == 1 and "#gmToast" in probs[0] and '"' not in probs[0].split(" has ")[0], probs


def test_the_glass_ratchet_only_goes_down_and_a_zoom_blocker_always_fails():
    assert fitness.clarity_ratchet_problems(0, 5, 5) == []
    assert fitness.clarity_ratchet_problems(0, 6, 5), "one more unfenced glass rule fails"
    assert fitness.clarity_ratchet_problems(1, 0, 5), "a zoom blocker fails whatever the baseline"
    res = fitness.check_glass_and_clarity(json.loads((ROOT / "lifecycle" / "fitness.json").read_text())["budgets"]["glass_unfenced_baseline"])
    assert res["ok"], res["note"]


def test_glass_tokens_stay_readable_with_no_blur():
    std = json.loads((ROOT / "governance" / "design.json").read_text())
    floor = std["rules"]["clarity"]["glass_opaque_floor"]
    g = std["premium"]["material"]["glass"]
    for k in ("light", "dark", "obsidian"):
        assert float(g[k].rsplit(",", 1)[1].rstrip(")")) >= floor, f"glass {k} must read with no blur (Safari never reports Reduce Transparency)"


# ---- 3. clear reading, judged in a real browser ----------------------------------------------------------------------
def _audit_module():
    """Load clarity_audit.py without a browser: its judgement is pure; only measure() needs playwright."""
    fake = types.ModuleType("playwright")
    fake.sync_api = types.ModuleType("playwright.sync_api")
    fake.sync_api.sync_playwright = None
    saved = {k: sys.modules.get(k) for k in ("playwright", "playwright.sync_api")}
    sys.modules.update({"playwright": fake, "playwright.sync_api": fake.sync_api})
    try:
        spec = importlib.util.spec_from_file_location("clarity_audit_t", ROOT / "guiding-map" / "tests" / "clarity_audit.py")
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod
    finally:
        for k, v in saved.items():
            if v is None:
                sys.modules.pop(k, None)
            else:
                sys.modules[k] = v


def test_the_browser_audit_fails_small_text_low_contrast_and_sideways_scroll():
    a = _audit_module()
    ok = {"errors": [], "sideways": False, "body": 17, "small": [], "contrast": []}
    assert a.problems_for("p.html", "dark", ok, None) == []
    assert a.problems_for("p.html", "dark", {**ok, "body": 15}, None)
    assert a.problems_for("p.html", "dark", {**ok, "small": [{"px": 14}]}, None)
    assert a.problems_for("p.html", "dark", {**ok, "contrast": [{"ratio": 3.1}]}, None)
    assert a.problems_for("p.html", "dark", {**ok, "sideways": True}, None)
    assert a.problems_for("p.html", "dark", {**ok, "small": [{"px": 15}]}, 1) == [], "a measured page may keep its count"
    assert a.problems_for("p.html", "dark", {**ok, "small": [{"px": 15}] * 2}, 1), "…but never grow it"


def test_the_audit_reads_one_set_of_numbers_and_runs_in_the_sandbox():
    cl = json.loads((ROOT / "governance" / "design.json").read_text())["rules"]["clarity"]
    assert cl["body_min_px_phone"] >= 16 and cl["reading_min_px_phone"] >= 16 and cl["contrast_min"] >= 4.5
    assert cl["measure_max_ch"] <= 75 and cl["zoom_min_max_scale"] >= 5 and cl["zoom_min_max_scale"] == clarity.MIN_MAX_SCALE
    std = json.loads((ROOT / "governance" / "design.json").read_text())["rules"]
    assert set(std["pages_on_the_standard"]) <= set(cl["audited_pages"]), "every page on the standard is audited"
    assert (ROOT / "guiding-map" / "tests" / "ui_audit.py").read_text().count("CONTRAST_JS = ") == 1
    assert "clarity_audit.py" in (ROOT / "sandbox" / "run.py").read_text() and "CLARITY AUDIT: PASS" in (ROOT / "sandbox" / "run.py").read_text()


# ---- 4. the rule is the principle, and every future build hears it first -----------------------------------------------
def test_the_principle_is_core_and_says_the_vital_few():
    p = {x["id"]: x for x in json.loads((ROOT / "governance" / "principles.json").read_text())["principles"]}["glass-and-clarity"]
    assert p["core"] is True
    for must in ("glass", "glow", "prefers-reduced-transparency", "zoom", "16 px", "4.5:1", "75 characters", "44 px", "80/20"):
        assert must in p["text"], must
    agents = (ROOT / "AGENTS.md").read_text()
    assert "(`glass-and-clarity`, owner 2026-12-08)" in agents and "docs/specs/glass-and-clarity.md" in agents
    note = (ROOT / "docs" / "specs" / "glass-and-clarity.md").read_text()
    for src in ("developer.apple.com", "material", "fluent2.microsoft.design", "developer.samsung.com", "w3.org/TR/WCAG22", "nngroup.com"):
        assert src in note, f"the research cites {src}"
    assert "specs/glass-and-clarity.md" in (ROOT / "mkdocs.yml").read_text()


def test_every_ui_brief_names_the_principle_and_others_do_not():
    assert any("glass-and-clarity" in c for c in brief.checks(["guiding-map/shared/lux.css"]))
    assert any("glass-and-clarity" in c for c in brief.checks([], "make the Life OS cards calmer to look at"))
    assert not any("glass-and-clarity" in c for c in brief.checks(["apps/estate-sync/merge.py"], "fix the sync token check"))
    gold = (ROOT / ".claude" / "skills" / "delegate" / "GOLDEN-BRIEF.md").read_text()
    assert "glass-and-clarity" in gold and "lifecycle.clarity" in gold


def test_the_owner_rule_is_held_by_this_test():
    rules = {r["id"]: r for r in json.loads((ROOT / "governance" / "owner_rules.json").read_text())["rules"]}
    r = rules["glass-and-clarity"]
    assert r["state"] == "held" and r["check"] == "governance/tests/test_glass_and_clarity.py"


# ---- 5. the one dated exception: liquid glass over the page scene, on the wide overview only (owner 2026-12-22) ----------------
def test_glass_on_the_page_scene_stays_inside_the_wide_overview():
    lux = (ROOT / "guiding-map" / "shared" / "lux.css").read_text()
    ops = (ROOT / "guiding-map" / "ops.js").read_text()
    assert clarity.glass_page_problems(lux, ops) == [], "glass on a scene only inside body.gm-glass, turned on by the wide frame alone"
    assert clarity.glass_page_problems(".sx-ov-card.sx-glass{color:red}"), "a card made glass outside the scope is caught"
    assert clarity.glass_page_problems("body.gm-wide .sx-side{backdrop-filter:blur(4px)}"), "…and so is a blurred sidebar"
    assert clarity.glass_page_problems("", "x"), "the frame must turn it on, in one place"
    p = {x["id"]: x for x in json.loads((ROOT / "governance" / "principles.json").read_text())["principles"]}["glass-and-clarity"]
    assert "owner 2026-12-22" in p["text"] and "body.gm-glass" in p["text"]
    assert "(owner, 2026-12-22)" in (ROOT / "AGENTS.md").read_text() and "body.gm-glass" in (ROOT / "AGENTS.md").read_text()


def test_the_glass_primitive_has_its_solid_way_back_and_reads_through_its_scrim():
    lux = (ROOT / "guiding-map" / "shared" / "lux.css").read_text()
    for tok in ("--sx-glass-blur", "--sx-glass-a", "--sx-glass-solid", "--sx-glass-ink", "--sx-glass-rim"):
        assert tok in lux, tok
    assert re.search(r"prefers-reduced-transparency: reduce\)\{\.sx-glass\{background-color:var\(--sx-glass-solid\)", lux)
    sky = (ROOT / "guiding-map" / "shared" / "sky.js").read_text()
    assert "function glassAlpha(" in sky and "API.glassAlpha" in sky, "the scrim is worked out by one pure function"
