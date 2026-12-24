"""--server --stable runs as root, then hands over to the user `securax`, which has no GitHub sign-in. So the release's
signature is checked before the handover, with the installing person's sign-in, and securax gets only the verified file."""
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
TAG, ARC = "v9.9.9", "securax-9.9.9.tar.gz"


def _stubs(tmp_path, gh_rc=0, moved_tag=False, sudo_user_signed_in=False):
    """A 'release' folder and stub id, gh, curl, git and sudo; calls are logged in order. `id -u` says root."""
    rel, b, log = tmp_path / "release", tmp_path / "bin", tmp_path / "calls.log"
    rel.mkdir()
    b.mkdir()
    subprocess.run(["git", "-C", str(ROOT), "archive", "--format=tar.gz", "--prefix=securax-9.9.9/", "-o", str(rel / ARC), "HEAD"], check=True)
    (rel / "SHA256SUMS").write_text(subprocess.run(["sha256sum", ARC], cwd=rel, capture_output=True, text=True, check=True).stdout)
    extra = '/usr/bin/git -C "$d" -c user.name=t -c user.email=t@example.invalid -c commit.gpgsign=false commit -q --allow-empty -m moved' if moved_tag else ":"
    stubs = {
        "id": 'case "$*" in -u) echo 0 ;; securax) exit 1 ;; *) exec /usr/bin/id "$@" ;; esac\n',
        "gh": f'echo "gh $*" >> {log}\nexit {gh_rc}\n',
        "curl": f'echo "curl $*" >> {log}\ncase "$*" in *url_effective*) echo https://github.com/owner/repo/releases/tag/{TAG}; exit 0 ;; esac\nwhile [ $# -gt 0 ]; do [ "$1" = -o ] && o="$2"; u="$1"; shift; done\ncp {rel}/"${{u##*/}}" "$o"\n',
        "git": f'if [ "$1" = clone ]; then echo "git $*" >> {log}; d="${{@: -1}}"; /usr/bin/git clone -q {ROOT} "$d"; {extra}; exit 0; fi\nexec /usr/bin/git "$@"\n',
        "sudo": f'echo "sudo $*" >> {log}\nshift 3\nSIGNED_IN=1 exec "$@"\n',      # sudo -u USER -H command
    }
    if sudo_user_signed_in:                                          # only the person who ran sudo is signed in, root is not
        stubs["gh"] = f'echo "gh $*" >> {log}\n[ "${{SIGNED_IN:-0}}" = 1 ]\n'
    for name, body in stubs.items():
        (b / name).write_text("#!/bin/bash\n" + body)
        (b / name).chmod(0o755)
    env = {"PATH": f"{b}:/usr/sbin:/usr/bin:/sbin:/bin", "HOME": str(tmp_path), "SECURAX_REPO": "owner/repo"}
    return env, rel, log


def _install(tmp_path, env, *args):
    r = subprocess.run(["bash", str(ROOT / "install.sh"), *args], capture_output=True, text=True, env=env, timeout=120)
    log = tmp_path / "calls.log"
    return r, (log.read_text() if log.exists() else "")


def _server(tmp_path, env):
    return _install(tmp_path, {**env, "SECURAX_SERVER_DRYRUN": "1"}, "--server", "--stable")


def test_server_stable_verifies_the_release_before_it_hands_over(tmp_path):
    env, _, _ = _stubs(tmp_path)
    r, calls = _server(tmp_path, env)
    assert r.returncode == 0, r.stderr
    assert "gh attestation verify" in calls and "--signer-workflow owner/repo/.github/workflows/release.yml" in calls
    out = r.stdout
    assert out.index("signature: published by") < out.index("checksum matches") < out.index("as securax:")
    handover = next(ln for ln in out.splitlines() if "as securax:" in ln)
    assert f"--version {TAG}" in handover and ARC in handover, "securax gets the release root checked, and its file"


def test_server_stable_hands_nothing_over_when_the_signature_fails(tmp_path):
    env, _, _ = _stubs(tmp_path, gh_rc=1)
    r, _ = _server(tmp_path, env)
    assert r.returncode != 0 and "signature could not be checked" in r.stderr
    assert "as securax" not in r.stdout and "1/6" not in r.stdout


def test_server_stable_uses_the_sign_in_of_the_person_who_ran_sudo(tmp_path):
    env, _, _ = _stubs(tmp_path, sudo_user_signed_in=True)
    r, calls = _server(tmp_path, {**env, "SUDO_USER": "person"})
    assert r.returncode == 0, r.stderr
    assert "sudo -u person -H gh attestation verify" in calls


def test_the_securax_user_installs_the_verified_file_without_a_github_sign_in(tmp_path):
    env, rel, _ = _stubs(tmp_path, gh_rc=1)                          # securax: any gh call would fail
    r, calls = _install(tmp_path, {**env, "SECURAX_VERIFIED_ARCHIVE": str(rel / ARC)},
                        "--stable", "--version", TAG, "--no-start", "--dir", str(tmp_path / "s"))
    assert r.returncode == 0, r.stderr
    assert "gh " not in calls and "curl " not in calls
    assert (tmp_path / "s" / "securax").exists()


def test_the_securax_user_runs_nothing_that_differs_from_the_verified_file(tmp_path):
    env, rel, _ = _stubs(tmp_path, moved_tag=True)
    for handed, why in ((rel / ARC, "not the code the release signed"), (rel / "gone.tar.gz", "verified release file is missing")):
        r, _ = _install(tmp_path, {**env, "SECURAX_VERIFIED_ARCHIVE": str(handed)},
                        "--stable", "--version", TAG, "--no-start", "--dir", str(tmp_path / "s"))
        assert r.returncode != 0 and why in r.stderr, r.stderr
        assert not (tmp_path / "s").exists()
