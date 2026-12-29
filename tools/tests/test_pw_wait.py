"""A wait on a page that refuses eval still waits, and still gives up in time (tools/pw_wait.py)."""
import pathlib
import sys

import pytest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import pw_wait  # noqa: E402

sync = pytest.importorskip("playwright.sync_api")
PAGE = """<!doctype html><meta http-equiv="Content-Security-Policy" content="script-src 'none'"><p id="p">x</p>"""


def test_it_waits_and_gives_up_on_a_page_that_refuses_eval():
    exe = pathlib.Path("/opt/pw-browsers/chromium")
    with sync.sync_playwright() as p:
        try:
            b = p.chromium.launch(executable_path=str(exe)) if exe.exists() else p.chromium.launch()
        except sync.Error:
            pytest.skip("no browser here")
        page = b.new_page()
        page.set_content(PAGE)
        page.evaluate("() => { setTimeout(() => { window.late = 7; }, 300); }")
        assert page.evaluate("window.late === undefined")
        assert pw_wait.wait(page, "window.late", timeout=5000).json_value() == 7
        assert pw_wait.wait(page, "() => window.late === 7", timeout=5000)
        assert pw_wait.wait(page, "n => window.late === n", arg=7, timeout=5000)
        with pytest.raises(sync.TimeoutError, match="never"):
            pw_wait.wait(page, "window.never", timeout=200)
        with pytest.raises(sync.Error):
            pw_wait.wait(page, "no such thing(", timeout=5000)
        b.close()
