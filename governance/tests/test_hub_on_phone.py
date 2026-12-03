"""The Command Center on a phone with no machine of yours (owner 2026-12-03, phone-first, slice 1 of 3; doc 130).
The static site publishes the REAL hub.html -- not a stub -- so a phone opens the same page. Where no SecuRAX machine is
behind the address, a plain host 404s its /_up/ probes and the page enters phone mode: what opens without a laptop is here,
Chat and the full health check are named and told what they need, and no terminal command appears. This runs the real
page the way a phone meets it (the page's own jsdom proof, guiding-map/tests/test255.js, is a named check). The publish
invariant lives in test_pwa_publish.py; the real-browser proof is in the pull request.
"""
import pathlib
import shutil
import subprocess

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
GM = ROOT / "guiding-map"


def _jsdom_ready() -> bool:
    if shutil.which("node") is None:
        return False
    try:
        return subprocess.run(["node", "-e", "require('jsdom')"], cwd=str(GM), capture_output=True, timeout=60).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


# The guiding-map job (npm test) runs tests/test255.js with jsdom; the app-tests job has no jsdom, so this proof skips there
# rather than failing for an environment it was never given. test_command_door.py sets the same bar for the door's logic.
pytestmark = pytest.mark.skipif(not _jsdom_ready(), reason="node + jsdom run the Command Center's page logic")


def test_the_command_center_tells_the_truth_on_a_static_host():
    out = subprocess.run(["node", "tests/test255.js"], cwd=str(GM), capture_output=True, text=True, timeout=180)
    assert out.returncode == 0, out.stdout + out.stderr
    assert "test255" in out.stdout and "0 failed" in out.stdout, out.stdout
