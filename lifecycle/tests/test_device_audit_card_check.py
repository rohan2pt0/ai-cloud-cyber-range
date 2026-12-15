"""The device audit catches a flag or picture drawn outside its card (queue webkit-flag-check).

WebKit ignores the SVG scale for a foreignObject (bug 23113), so the flag drifted off its card on iPad while every
Chromium check passed. CHECK now walks every visible svg, canvas and img inside a .card and reports one whose box
reaches more than 1 px outside the card, unless the card clips its overflow.
"""
import importlib.util
import pathlib
import unittest

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
AUDIT = ROOT / "guiding-map" / "tests" / "device_audit.py"


def load_audit():
    spec = importlib.util.spec_from_file_location("device_audit_under_test", AUDIT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_check_names_the_card_overflow_rule():
    text = AUDIT.read_text("utf-8")
    assert "outside its card" in text
    assert ".card" in text


def test_svg_outside_its_card_is_reported():
    sync_api = pytest.importorskip("playwright.sync_api")
    mod = load_audit()
    with sync_api.sync_playwright() as p:
        try:
            browser = p.chromium.launch(executable_path=mod.exe) if mod.exe else p.chromium.launch()
        except Exception as e:
            raise unittest.SkipTest(f"chromium will not launch: {e}")
        try:
            page = browser.new_page()
            page.set_content(
                '<div class="card" style="width:100px;height:100px">'
                '<svg width="80" height="20" style="margin-left:60px"></svg></div>'
            )
            issues = page.evaluate(mod.CHECK, [False, False, False])
            assert any("outside its card" in s for s in issues), issues

            page.set_content(
                '<div class="card" style="width:100px;height:100px">'
                '<svg width="50" height="20"></svg></div>'
            )
            issues = page.evaluate(mod.CHECK, [False, False, False])
            assert not any("outside its card" in s for s in issues), issues
        finally:
            browser.close()
