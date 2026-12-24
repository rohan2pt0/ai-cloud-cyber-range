"""The delegate path writes only inside the repository (queue delegate-reliability): a build that reached for the system
temp folder met a sandbox refusal and stalled. Its worktree, temp files and logs live under .claude/scratch/, git-ignored,
and the brief tells the model the same."""
import os
import pathlib
import shutil
import subprocess

from lifecycle import autobuild_ci

ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "lifecycle" / "delegate_here.sh"
SYSTEM_TMP = "/" + "tmp"


def test_neither_the_script_nor_the_brief_names_the_system_temp_folder():
    assert SYSTEM_TMP not in SCRIPT.read_text("utf-8")
    for strong in (True, False):
        sent = autobuild_ci.prompt({"AUTOBUILD_TASK": "a small task"}, strong)
        assert SYSTEM_TMP not in sent
        assert ".claude/scratch/" in sent and "outside this checkout" in sent


def test_the_build_and_its_temp_files_stay_inside_the_repository(tmp_path):
    def git(*args, cwd):
        subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=cwd, check=True, capture_output=True)

    repo, seen, bin_ = tmp_path / "repo", tmp_path / "seen", tmp_path / "bin"
    (repo / "lifecycle").mkdir(parents=True)
    bin_.mkdir()
    shutil.copy(SCRIPT, repo / "lifecycle" / "delegate_here.sh")
    (repo / "lifecycle" / "autobuild_ci.py").write_text("print('{}')\n")
    # stands in for the build: says where it runs and where a temp file lands, then stops red
    (repo / "securax").write_text('{ pwd; mktemp; git -C "$(mktemp -d)" rev-parse 2>/dev/null && echo INSIDE-GIT; git status --porcelain; } > "$SEEN"\nexit 1\n')
    for name in ("opencode",):
        (bin_ / name).write_text("#!/bin/sh\nexit 0\n")
        (bin_ / name).chmod(0o755)
    # the gate's packages count as installed, so the script never reaches for the network here (the CI job has no ruff module)
    mods = tmp_path / "mods"
    mods.mkdir()
    for name in ("fastapi", "httpx", "ruff"):
        (mods / f"{name}.py").write_text("")
    git("init", "-q", "-b", "main", cwd=repo)
    git("add", "-A", cwd=repo)
    git("commit", "-qm", "base", cwd=repo)
    git("remote", "add", "origin", str(repo), cwd=repo)
    env = {k: v for k, v in os.environ.items() if k not in ("TMPDIR", "DELEGATE_BASE")}
    env.update(PATH=f"{bin_}{os.pathsep}{env['PATH']}", SEEN=str(seen), DELEGATE_FORCE="1", PYTHONPATH=str(mods))

    run = subprocess.run(["bash", "lifecycle/delegate_here.sh", "a task", "1"], cwd=repo, env=env, capture_output=True, text=True)

    assert run.returncode == 1, run.stdout + run.stderr
    lines = seen.read_text().splitlines()
    scratch = str(repo.resolve() / ".claude" / "scratch") + os.sep
    assert lines[0].startswith(scratch), lines                            # the throwaway worktree
    assert lines[1].startswith(scratch), lines                            # temp files: in the repository
    assert not lines[1].startswith(lines[0] + os.sep), lines              # but beside the checkout, which the gates scan
    assert lines[2:] == []                                                # nothing of it shows up to be committed
    status = subprocess.run(["git", "status", "--porcelain"], cwd=repo, capture_output=True, text=True).stdout
    assert status == ""
