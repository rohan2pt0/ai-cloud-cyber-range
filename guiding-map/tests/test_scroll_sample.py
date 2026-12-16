import pathlib
import re

SRC = (pathlib.Path(__file__).resolve().parent / "scroll_perf.py").read_text()


def scroll_js():
    m = re.search(r'SCROLL_JS = """(.*?)"""', SRC, re.S)
    assert m, "SCROLL_JS not found in scroll_perf.py"
    return m.group(1)


def test_scroll_js_samples_at_least_60_frames():
    js = scroll_js()
    assert re.search(r"frames\.length\s*<\s*60(?!\d)", js) or re.search(r">=\s*60(?!\d)", js)


def test_p95_threshold_unchanged():
    m = re.search(r"^P95_MS = ([0-9.]+)$", SRC, re.M)
    assert m, "P95_MS not found in scroll_perf.py"
    assert float(m.group(1)) == 20.0


def test_money_screen_ceiling_only_goes_down():
    # queue lifeos-money-short (2026-12-15): Money on a Pixel 7, closed and with More open
    m = re.search(r"^MAX_SCREENS = \{\"money\": ([0-9.]+), \"money\+more\": ([0-9.]+)\}$", SRC, re.M)
    assert m, "MAX_SCREENS not found in scroll_perf.py"
    assert float(m.group(1)) <= 1.2 and float(m.group(2)) <= 2.4
