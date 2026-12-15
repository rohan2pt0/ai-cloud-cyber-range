"""n8n is checked by its major version and the update path can roll it back to the last working one."""
import importlib.util
import pathlib
import re
import subprocess
import types

_s = importlib.util.spec_from_file_location("n8n_major", pathlib.Path(__file__).resolve().parent.parent / "n8n_major.py")
nm = importlib.util.module_from_spec(_s)
_s.loader.exec_module(nm)

SECURAX = pathlib.Path(__file__).resolve().parents[2] / "securax"


def update_branch():
    text = SECURAX.read_text()
    m = re.search(r"(?m)^  update\)\n(.*?)(?=^  [A-Za-z0-9_-]+\)\n)", text, re.S)
    assert m, "securax has no update) branch"
    return m.group(0)


def test_major_reads_the_tag_and_ignores_a_digest():
    assert nm.major("image: n8nio/n8n:3.4.3@sha256:ab") == 3
    assert nm.major("") is None
    assert nm.major("image: n8nio/n8n:latest") is None
    both = "image: n8nio/n8n:2.10.1\nimage: n8nio/n8n:9.0.0"
    assert nm.major(both) == 2


def test_the_update_branch_checks_n8n_major_and_can_restore_it():
    branch = update_branch()
    assert "n8n_major.py" in branch
    assert "restore latest --yes --only n8n" in branch


def test_major_at_reads_the_compose_file_at_a_commit(monkeypatch):
    seen = {}

    def fake_run(cmd, **kwargs):
        seen["cmd"], seen["kwargs"] = cmd, kwargs
        return types.SimpleNamespace(returncode=0, stdout="image: n8nio/n8n:3.4.3@sha256:ab")

    monkeypatch.setattr(nm.subprocess, "run", fake_run)
    assert nm._major_at("abc123") == 3
    assert seen["cmd"] == ["git", "-C", str(nm.ROOT), "show", "abc123:local/compose/docker-compose.yml"]
    assert seen["kwargs"] == {"capture_output": True, "text": True, "timeout": 10}


def test_major_at_returns_none_when_git_or_the_tag_is_missing(monkeypatch):
    monkeypatch.setattr(nm.subprocess, "run",
                        lambda *a, **k: types.SimpleNamespace(returncode=1, stdout="image: n8nio/n8n:3.4.3"))
    assert nm._major_at("abc123") is None

    monkeypatch.setattr(nm.subprocess, "run",
                        lambda *a, **k: types.SimpleNamespace(returncode=0, stdout="no image here"))
    assert nm._major_at("abc123") is None

    def fail(*a, **k):
        raise OSError("no git")

    monkeypatch.setattr(nm.subprocess, "run", fail)
    assert nm._major_at("abc123") is None

    def timeout(*a, **k):
        raise subprocess.TimeoutExpired("git", 10)

    monkeypatch.setattr(nm.subprocess, "run", timeout)
    assert nm._major_at("abc123") is None


def test_main_exits_zero_only_when_new_major_is_greater(monkeypatch, capsys):
    majors = {"prev": 2, "new": 3, "same": 3, "older": 1, "none": None}
    monkeypatch.setattr(nm, "_major_at", lambda sha: majors[sha])

    assert nm.main(["prev", "new"]) == 0
    assert nm.main(["new", "same"]) == 1
    assert nm.main(["new", "older"]) == 1
    assert nm.main(["none", "new"]) == 1
    assert nm.main(["prev", "none"]) == 1
    assert nm.main(["none", "none"]) == 1
    assert nm.main([]) == 1
    assert nm.main(["prev"]) == 1
    assert nm.main(["prev", "new", "extra"]) == 1
    assert "usage:" in capsys.readouterr().out


def test_rollback_restores_n8n_before_moving_back():
    text = (pathlib.Path(__file__).resolve().parents[2] / "securax").read_text("utf-8")
    block = text[text.index("_N8N_RAISED=0"):]
    restore, reset = block.index("restore latest --yes --only n8n"), block.index('reset --hard "$PREV"')
    assert restore < reset, "the newer script must restore n8n before the reset to the previous version"
    assert "n8n may not start" not in block[reset:reset + 400], "no warning on an ordinary rollback"


def test_restore_only_n8n_never_restarts_the_estate():
    text = (pathlib.Path(__file__).resolve().parents[2] / "securax").read_text("utf-8")
    block = text[text.index("--only n8n is used by update's rollback"):]
    only_exit = block.index('if [ -n "$ONLY" ]; then rm -rf')
    assert only_exit < block.index('C "Restarting…"'), "restarting would start the newer n8n on restored data"
    assert "exit 0" in block[only_exit:block.index("\n", only_exit)]
