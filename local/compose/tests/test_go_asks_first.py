"""`./securax go` sets nothing to run in the background until the person says yes (a reviewer's point, 2027-01-03). The real script runs
here with a stand-in docker, crontab and tailscale; `up` and the like are recorded, not run."""
import os
import pathlib
import subprocess

import pytest

REPO = pathlib.Path(__file__).resolve().parent.parent.parent.parent
OTHER = "5 4 * * * /usr/bin/true  # somebody else's job"


@pytest.fixture
def box(tmp_path):
    root, b = tmp_path / "estate", tmp_path / "bin"
    (root / "local" / "compose").mkdir(parents=True)
    b.mkdir()
    for d in ("governance", "integrations.txt", "brand.env"):
        (root / d).symlink_to(REPO / d)
    (root / "vault").mkdir()
    (root / "vault" / "regwatch.json").write_text("{}")
    (root / "local" / "compose" / ".env").write_text("X=1\n")
    script = (REPO / "securax").read_text("utf-8")
    (root / "securax").write_text(script.replace('"$0" ', f'"{b}/inner" '))     # the steps `go` calls, written down instead of run
    (tmp_path / "cron").write_text(OTHER + "\n")
    stubs = {"inner": f'echo "$@" >> {tmp_path}/calls', "docker": "exit 0", "curl": "exit 0", "pgrep": "exit 0", "git": f'echo "git $@" >> {tmp_path}/calls; echo 0',
             "crontab": f'if [ "$1" = -l ]; then cat {tmp_path}/cron; else cat > {tmp_path}/cron.new; mv {tmp_path}/cron.new {tmp_path}/cron; fi',
             "tailscale": f'echo "tailscale $@" >> {tmp_path}/calls; case "$1 $2" in "status --json") echo \'{{"Self":{{"DNSName":"box.example.ts.net."}}}}\';; esac',
             "xdg-open": "exit 0"}
    for n, body in stubs.items():
        (b / n).write_text("#!/bin/sh\n" + body + "\n")
        (b / n).chmod(0o755)

    def go(*args):
        (tmp_path / "calls").write_text("")
        p = subprocess.run(["bash", str(root / "securax"), *args], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=90,
                           env={**os.environ, "HOME": str(tmp_path), "PATH": f"{b}:{os.environ['PATH']}"})
        return p, (tmp_path / "calls").read_text()
    go.root, go.cron = root, tmp_path / "cron"
    return go


def background(calls):
    return [w for w in ("routines install", "tailscale serve --bg", "fetch -q origin main", "update") if w in calls]


def test_the_plan_names_everything_with_its_undo_and_changes_nothing(box):
    before = (box.root / "local/compose/.env").read_text()
    p, calls = box("go", "--plan")
    assert p.returncode == 0 and calls == ""
    for word in ("Schedules", "Updates", "Phones", "routines uninstall", "tailscale serve --https=443 off", "securax down"):
        assert word in p.stdout, word
    assert (box.root / "local/compose/.env").read_text() == before and box.cron.read_text() == OTHER + "\n"


@pytest.mark.parametrize("args", [["go", "--no-open"], ["go", "--minimal", "--no-open"]])
def test_without_a_yes_it_only_starts(box, args):
    p, calls = box(*args)
    assert "up" in calls.split() and background(calls) == [], p.stdout + calls
    assert "Nothing runs in the background" in p.stdout


def test_a_yes_is_kept_and_sets_everything_up(box):
    _, calls = box("go", "--all", "--no-open")
    assert "routines install" in calls and "tailscale serve --bg" in calls
    assert "SECURAX_GO_BACKGROUND=1" in (box.root / "local/compose/.env").read_text()
    assert "routines install" in box("go", "--no-open")[1], "the answer is remembered"


def test_someone_already_set_up_is_not_asked_again(box):
    box.cron.write_text(f'{OTHER}\n* * * * * cd "{box.root}" && ./securax routines run >> routines/.log 2>&1\n')
    p, calls = box("go", "--no-open")
    assert "fetch -q origin main" in calls and "tailscale serve --bg" in calls and "Schedules running" in p.stdout


def test_uninstall_takes_out_only_this_folders_line(box):
    elsewhere = '* * * * * cd "/srv/other" && ./securax routines run'
    box.cron.write_text(f'{OTHER}\n{elsewhere}\n* * * * * cd "{box.root}" && ./securax routines run >> routines/.log 2>&1\n')
    p, _ = box("routines", "uninstall")
    assert p.returncode == 0 and box.cron.read_text() == f"{OTHER}\n{elsewhere}\n"
    assert background(box("go", "--no-open")[1]) == []


def test_a_word_it_does_not_know_stops_it(box):
    p, calls = box("go", "--minimul")
    assert p.returncode == 2 and calls == "" and "--minimal" in p.stdout


def test_the_readme_is_a_page_not_a_wall():
    text = (REPO / "README.md").read_text("utf-8")
    shown = text.split("<details>")[0]
    assert len(shown) < 9000 and "## Pick one door" in shown and "go --plan" in shown and "not independently audited" in shown
