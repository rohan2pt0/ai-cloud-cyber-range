"""actions-probe runs the same pinned cache and Pages actions that e2e.yml and docs.yml use, so a bump is proven on its PR."""
import pathlib
import re

WF = pathlib.Path(__file__).resolve().parents[2] / ".github" / "workflows"


def pins(name):
    return dict(re.findall(r"uses: (actions/(?:cache/save|cache/restore|configure-pages))@([0-9a-f]{40})", (WF / name).read_text()))


def test_probe_pins_match_the_real_workflows():
    probe = pins("actions-probe.yml")
    real = {**pins("e2e.yml"), **pins("docs.yml")}
    assert set(probe) == {"actions/cache/save", "actions/cache/restore", "actions/configure-pages"}
    for action, sha in probe.items():
        assert real.get(action) == sha, f"{action}: probe {sha} but the real workflow uses {real.get(action)}"


def test_restore_and_save_use_one_version():
    real = pins("e2e.yml")
    assert real["actions/cache/save"] == real["actions/cache/restore"]
