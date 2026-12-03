"""The cockpit wears the same calm look as the Life OS (estate-follows-look: soft blue for chosen, tonal surfaces, one
filled action), built from the one shared file guiding-map/shared/lux.css (reuse-first, never a private copy), and every
compliance score tile says its target and the gap in points next to its percentage, so a bare % never sits alone."""
import json
import os
import pathlib
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import cockpit  # noqa: E402


def _static(tmp_path):
    """Run the exact static step website/build.sh adds, into a throwaway folder."""
    out = tmp_path / "portal" / "cockpit.html"
    env = {**os.environ, "SECURAX_HOME_DIR": str(tmp_path / "home")}
    r = subprocess.run([sys.executable, str(ROOT / "governance" / "cockpit.py"), "--fast", "--static", "--quiet", "--out", str(out)],
                       capture_output=True, text=True, cwd=ROOT, env=env)
    assert r.returncode == 0, f"the static step failed: {r.stderr[-800:]}"
    assert out.is_file(), "the step writes the page"
    jf = out.with_suffix(".json")
    assert jf.is_file(), "the step writes the JSON snapshot"
    return json.loads(jf.read_text("utf-8")), out.read_text("utf-8")


def _metric(**over):
    m = {"id": "cov-cscrf", "label": "SEBI CSCRF: what software covers", "kind": "KPI", "area": "Govern",
         "status": "amber", "value": "47.3%", "why": "why", "action": "", "cmd": ""}
    m.update(over)
    return m


def test_the_page_inlines_the_shared_look(tmp_path):
    _, page = _static(tmp_path)
    assert "SecuRAX shared look" in page, "the page builds in guiding-map/shared/lux.css, never a private copy"


def test_the_page_defines_light_and_dark_and_the_soft_blue_in_both(tmp_path):
    _, page = _static(tmp_path)
    assert ":root{" in page and "prefers-color-scheme:dark" in page, "light and dark are both defined"
    assert page.count("--gold:#8ab4f8") >= 2, "the soft blue for chosen is set in both themes"


def test_a_compliance_score_tile_shows_its_target_and_gap():
    out = cockpit.tile(_metric(target=60.0))
    assert "47.3%" in out and "target 60%" in out and "12.7 points to go" in out


def test_a_score_without_a_target_keeps_only_its_value():
    out = cockpit.tile(_metric(value="42%", target=None))
    assert "target" not in out and "points to go" not in out


def test_a_score_on_target_reads_on_target():
    assert "on target" in cockpit.tile(_metric(value="60%", target=60.0))


def test_a_score_ahead_shows_points_ahead():
    assert "10.0 points ahead" in cockpit.tile(_metric(value="70%", target=60.0))


def test_target_line_is_empty_when_there_is_no_target():
    assert cockpit.target_line(_metric(target=None)) == ""


def test_target_line_is_empty_when_the_value_is_not_a_percentage():
    assert cockpit.target_line(_metric(value="n/a%", target=60.0)) == ""


def test_coverage_target_is_the_radar_target_on_a_percentage_scale():
    assert cockpit.coverage_target(3.0) == 60.0
    assert cockpit.coverage_target(3.333) == pytest.approx(66.7, abs=0.02)


def test_the_compliance_tiles_carry_the_radar_target_and_gap(tmp_path):
    data, page = _static(tmp_path)
    by = {m["id"]: m for m in data["metrics"]}
    tgt = cockpit.cfg()["target_maturity"] / 5 * 100
    for mid in ("cov-cscrf", "cov-rbi"):
        assert mid in by, f"{mid} is a score a person expects to see"
        m = by[mid]
        assert m["value"].endswith("%"), f"{mid} reads as a percentage"
        assert m.get("target") == pytest.approx(tgt), f"{mid} carries the radar's target as a coverage percentage"
    assert f"target {tgt:g}%" in page, "the page shows the target next to the score"
    assert "points to go" in page, "and the gap in points"
