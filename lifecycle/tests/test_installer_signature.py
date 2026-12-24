"""The installers check the release's signed checksum file (GitHub artifact attestation, the signing release.yml already
does) before they run a downloaded release, and refuse when that check fails."""
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
TAG, ARC = "v9.9.9", "securax-9.9.9.tar.gz"


def _run(tmp_path, *args, gh_rc=0, tamper=False, moved_tag=False):
    """install.sh with stub gh, curl and git: the 'release' is a folder, and every call is logged in order."""
    rel, b, log = tmp_path / "release", tmp_path / "bin", tmp_path / "calls.log"
    rel.mkdir(exist_ok=True)
    b.mkdir(exist_ok=True)
    subprocess.run(["git", "-C", str(ROOT), "archive", "--format=tar.gz", "--prefix=securax-9.9.9/", "-o", str(rel / ARC), "HEAD"], check=True)
    (rel / "SHA256SUMS").write_text(subprocess.run(["sha256sum", ARC], cwd=rel, capture_output=True, text=True, check=True).stdout)
    if tamper:
        with (rel / ARC).open("ab") as f:
            f.write(b"tampered")
    extra = '/usr/bin/git -C "$d" -c user.name=t -c user.email=t@example.invalid -c commit.gpgsign=false commit -q --allow-empty -m moved' if moved_tag else ":"
    stubs = {
        "gh": f'echo "gh $*" >> {log}\nexit {gh_rc}\n',
        "curl": f'echo "curl $*" >> {log}\nwhile [ $# -gt 0 ]; do [ "$1" = -o ] && o="$2"; u="$1"; shift; done\ncp {rel}/"${{u##*/}}" "$o"\n',
        "git": f'if [ "$1" = clone ]; then echo "git $*" >> {log}; d="${{@: -1}}"; /usr/bin/git clone -q {ROOT} "$d"; {extra}; exit 0; fi\nexec /usr/bin/git "$@"\n',
    }
    for name, body in stubs.items():
        (b / name).write_text("#!/bin/bash\n" + body)
        (b / name).chmod(0o755)
    env = {"PATH": f"{b}:/usr/bin:/bin", "HOME": str(tmp_path), "SECURAX_REPO": "owner/repo"}
    r = subprocess.run(["bash", str(ROOT / "install.sh"), *args, "--dir", str(tmp_path / "s")], capture_output=True, text=True, env=env, timeout=120)
    return r, (log.read_text() if log.exists() else "")


def test_stable_verifies_the_signature_before_it_fetches_the_code(tmp_path):
    r, calls = _run(tmp_path, "--version", TAG, "--no-start")
    assert r.returncode == 0, r.stderr
    assert "gh attestation verify" in calls and "--repo owner/repo" in calls
    assert "--signer-workflow owner/repo/.github/workflows/release.yml" in calls
    assert calls.index("gh attestation verify") < calls.index("git clone")


def test_stable_refuses_a_failed_signature_and_says_the_next_step(tmp_path):
    r, calls = _run(tmp_path, "--version", TAG, "--no-start", gh_rc=1)
    assert r.returncode != 0 and "signature could not be checked" in r.stderr and "gh auth login" in r.stderr
    assert "git clone" not in calls and not (tmp_path / "s").exists()


def test_stable_refuses_an_archive_that_does_not_match_the_signed_checksums(tmp_path):
    r, calls = _run(tmp_path, "--version", TAG, "--no-start", tamper=True)
    assert r.returncode != 0 and "Checksum mismatch" in r.stderr
    assert "git clone" not in calls and not (tmp_path / "s").exists()


def test_stable_removes_code_that_is_not_the_signed_commit(tmp_path):
    r, _ = _run(tmp_path, "--version", TAG, "--no-start", moved_tag=True)
    assert r.returncode != 0 and "not the code the release signed" in r.stderr and not (tmp_path / "s").exists()


def test_offline_refuses_a_signature_file_that_fails(tmp_path):
    _run(tmp_path, "--version", TAG, "--no-start", gh_rc=1)          # builds the release folder
    (tmp_path / "release" / "SHA256SUMS.sigstore.json").write_text("{}")
    r, calls = _run(tmp_path, "--offline", str(tmp_path / "release" / ARC), gh_rc=1)
    assert r.returncode != 0 and "signature could not be checked" in r.stderr and "--bundle" in calls
    assert not (tmp_path / "s").exists()


def test_powershell_runs_only_a_signed_release_installer():
    ps1 = (ROOT / "install.ps1").read_text()
    code = "\n".join(ln for ln in ps1.splitlines() if not ln.lstrip().startswith("#"))
    assert "raw.githubusercontent.com" not in code, "an unsigned copy from main is never downloaded"
    run = code.index("bash ~/.securax-install/install.sh")
    assert code.index("gh attestation verify SHA256SUMS") < code.index("sha256sum -c") < run
    assert "signature could not be checked" in code[:run] and "Stop-Here" in code[code.index("sha256sum -c"):run]


def test_the_release_publishes_the_signature_next_to_the_checksums():
    wf = (ROOT / ".github/workflows/release.yml").read_text()
    assert "dist/SHA256SUMS.sigstore.json" in wf
