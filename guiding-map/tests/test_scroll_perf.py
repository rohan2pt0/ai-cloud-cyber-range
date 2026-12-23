"""The scroll and screen-length budget of scroll_perf.py holds (Money with More open stays within its screens).

    python3 guiding-map/tests/test_scroll_perf.py            (needs playwright + chromium)
"""
import importlib.util
import pathlib
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent


def test_scroll_perf():
    if not importlib.util.find_spec("playwright"):
        import pytest
        pytest.skip("playwright is not installed")
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run([sys.executable, str(HERE / "scroll_perf.py"), str(pathlib.Path(d) / "out.json")],
                           capture_output=True, text=True, timeout=600)
    print(r.stdout + r.stderr)
    assert r.returncode == 0, r.stdout + r.stderr


if __name__ == "__main__":
    test_scroll_perf()
