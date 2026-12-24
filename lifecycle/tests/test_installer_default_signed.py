"""The default (rolling) install, run from a downloaded install.sh, verifies the release signature before it fetches
code or runs any install.sh, and stops with one next step when it cannot."""
import os
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
TAG = "v9.9.9"


def _run(tmp_path, *args, gh=True, gh_rc=0):
    """A lone install.sh (no checkout around it) with stub gh, curl, git, docker and sudo; calls are logged in order."""
    rel, b, dl, log = tmp_path / "release", tmp_path / "bin", tmp_path / "downloads", tmp_path / "calls.log"
    for d in (rel, b, dl):
        d.mkdir()
    shutil.copy(ROOT / "install.sh", dl / "install.sh")
    shutil.copy(ROOT / "install.sh", rel / "install.sh")
    (rel / "SHA256SUMS").write_text(subprocess.run(["sha256sum", "install.sh"], cwd=rel, capture_output=True, text=True, check=True).stdout)
    for d in ("/usr/bin", "/bin"):                                   # every system tool except the ones stubbed (or absent)
        for tool in os.listdir(d):
            if tool not in ("gh", "curl", "git", "docker", "sudo") and not os.path.lexists(b / tool):
                (b / tool).symlink_to(f"{d}/{tool}")
    stubs = {
        "curl": f'echo "curl $*" >> {log}\ncase "$*" in *url_effective*) echo https://github.com/owner/repo/releases/tag/{TAG}; exit 0 ;; esac\n'
                f'while [ $# -gt 0 ]; do [ "$1" = -o ] && o="$2"; u="$1"; shift; done\ncp {rel}/"${{u##*/}}" "$o"\n',
        "git": f'echo "git $*" >> {log}\nd="${{@: -1}}"; mkdir -p "$d/.git"; cp {ROOT}/securax {ROOT}/install.sh "$d"\n',
        "docker": "exit 1\n",
        "sudo": f'echo "sudo $*" >> {log}\nexit 1\n',
    }
    if gh:
        stubs["gh"] = f'echo "gh $*" >> {log}\nexit {gh_rc}\n'
    for name, body in stubs.items():
        (b / name).write_text("#!/bin/bash\n" + body)
        (b / name).chmod(0o755)
    env = {"PATH": str(b), "HOME": str(tmp_path), "SECURAX_REPO": "owner/repo"}
    r = subprocess.run(["bash", str(dl / "install.sh"), *args, "--dir", str(tmp_path / "s")], capture_output=True, text=True, env=env, timeout=120)
    return r, (log.read_text() if log.exists() else "")


def test_the_default_install_verifies_the_signature_before_it_runs_install_sh(tmp_path):
    r, calls = _run(tmp_path, "--yes")
    assert "gh attestation verify" in calls and "--signer-workflow owner/repo/.github/workflows/release.yml" in calls, r.stderr
    assert calls.index("gh attestation verify") < calls.index("git clone") < calls.index("sudo ")
    ran = next(ln for ln in calls.splitlines() if ln.startswith("sudo "))
    assert f"{tmp_path / 's'}/.git/signed-install.sh --docker" in ran, "root runs the verified copy, not main's"


def test_a_failed_signature_stops_the_default_install(tmp_path):
    r, calls = _run(tmp_path, "--yes", gh_rc=1)
    assert r.returncode != 0 and "signature could not be checked" in r.stderr
    assert "git clone" not in calls and "sudo " not in calls and not (tmp_path / "s").exists()


def test_without_github_cli_the_default_install_names_the_one_next_step(tmp_path):
    r, calls = _run(tmp_path, "--yes", gh=False)
    assert r.returncode != 0 and "GitHub CLI is not installed" in r.stderr and "Next step:" in r.stderr and "gh auth login" in r.stderr
    assert r.stderr.count("\n") == 1
    assert calls == "" and not (tmp_path / "s").exists()
