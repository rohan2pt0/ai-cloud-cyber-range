"""The pages SecuRAX draws for itself are drawn again after an update, not a day later (server, 2026-12-29: the Controls page kept its old design)."""
import importlib.util
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("cockpit_pages", ROOT / "governance" / "cockpit.py")
cockpit = importlib.util.module_from_spec(_s)
_s.loader.exec_module(cockpit)


def test_a_page_older_than_the_code_that_draws_it_is_stale(tmp_path):
    page, maker, now = tmp_path / "navigator.html", tmp_path / "controls.py", 1_000_000.0
    maker.write_text("x")
    os.utime(maker, (now - 5000, now - 5000))
    assert cockpit.stale_page(page, maker, now), "missing"
    page.write_text("x")
    for age, stale in ((60, False), (6000, True), (90_000, True)):
        os.utime(page, (now - age, now - age))
        assert cockpit.stale_page(page, maker, now) is stale, age
