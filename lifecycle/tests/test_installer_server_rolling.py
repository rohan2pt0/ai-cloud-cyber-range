"""--server (rolling) from a git checkout hands over to the user `securax`, which has no GitHub sign-in. So the newest
release's signature is checked before the handover, securax gets only the verified installer, and a checkout that cannot be
verified stops with one next step."""
import hashlib
import importlib.util
import pathlib

_spec = importlib.util.spec_from_file_location("server_stable", pathlib.Path(__file__).with_name("test_installer_server_stable.py"))
_stable = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_stable)
ROOT, TAG, _install, _stubs = _stable.ROOT, _stable.TAG, _stable._install, _stable._stubs


def _server(tmp_path, gh_rc=0, released=True, **more):
    env, rel, log = _stubs(tmp_path, gh_rc=gh_rc, **more)
    (rel / "install.sh").write_bytes((ROOT / "install.sh").read_bytes())
    with (rel / "SHA256SUMS").open("a") as sums:
        sums.write(f"{hashlib.sha256((rel / 'install.sh').read_bytes()).hexdigest()}  install.sh\n")
    if not released:                                                 # GitHub answers /releases/latest with the empty list
        (tmp_path / "bin" / "curl").write_text("#!/bin/bash\necho https://github.com/owner/repo/releases\n")
        (tmp_path / "bin" / "gh").write_text("#!/bin/bash\nexit 1\n")
    extra = {"SUDO_USER": "person"} if more.get("sudo_user_signed_in") else {}
    assert (ROOT / ".git").exists(), "this test is about running from a checkout"
    return _install(tmp_path, {**env, **extra, "SECURAX_SERVER_DRYRUN": "1"}, "--server")


def test_server_rolling_from_a_checkout_verifies_before_it_hands_over(tmp_path):
    r, calls = _server(tmp_path)
    assert r.returncode == 0, r.stderr
    assert "gh attestation verify" in calls and "--signer-workflow owner/repo/.github/workflows/release.yml" in calls
    assert f"releases/download/{TAG}/install.sh" in calls
    out = r.stdout
    assert out.index("signature: published by") < out.index("checksum matches") < out.index("as securax:")
    handover = next(ln for ln in out.splitlines() if "as securax:" in ln)
    assert "release already verified" in handover and "/install.sh" in handover, "securax gets the installer root checked"


def test_server_rolling_uses_the_sign_in_of_the_person_who_ran_sudo(tmp_path):
    r, calls = _server(tmp_path, sudo_user_signed_in=True)
    assert r.returncode == 0, r.stderr
    assert "sudo -u person -H gh attestation verify" in calls


def test_server_rolling_hands_nothing_over_when_the_signature_fails(tmp_path):
    r, _ = _server(tmp_path, gh_rc=1)
    assert r.returncode != 0 and "signature could not be checked" in r.stderr
    assert "as securax" not in r.stdout and "1/6" not in r.stdout


def test_server_rolling_refuses_a_checkout_with_no_release_in_plain_words(tmp_path):
    r, _ = _server(tmp_path, released=False)
    assert r.returncode != 0 and r.stderr.count("\n") == 1, r.stderr
    assert "nothing was run" in r.stderr and "published installer" in r.stderr and "publish a release" in r.stderr
    assert "as securax" not in r.stdout and "1/6" not in r.stdout
