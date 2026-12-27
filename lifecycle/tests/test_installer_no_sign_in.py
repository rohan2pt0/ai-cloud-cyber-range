"""A brand-new server has no GitHub sign-in (found by the rehearsal, 2026-12-27: the install stopped there). The signature is still
checked, by the same tool against the same workflow, from the public copy of it; a wrong or missing one still stops everything."""
import os
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _check(tmp_path, bundle: str, tool_says: int):
    src = (ROOT / "install.sh").read_text("utf-8")
    part = src[src.index("GH_AS="):src.index("check_sum(){")]
    b = tmp_path / "bin"
    b.mkdir()
    (b / "gh").write_text(f"""#!/bin/sh
case "$*" in *"--bundle "*.jsonl*) echo "$*" >> {tmp_path}/asked; exit {tool_says} ;; *) exit 4 ;; esac
""")
    (b / "curl").write_text(f"#!/bin/sh\ncat <<'X'\n{bundle}\nX\n")
    for f in b.iterdir():
        f.chmod(0o755)
    (tmp_path / "SHA256SUMS").write_text("x")
    script = 'REPO=o/r\nsay(){ echo "$*"; }\ndie(){ echo "DIE $*"; exit 1; }\n' + part + f'\ncheck_signature "{tmp_path}/SHA256SUMS"\n'
    r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, env={**os.environ, "PATH": f"{b}:{os.environ['PATH']}"})
    asked = (tmp_path / "asked").read_text() if (tmp_path / "asked").exists() else ""
    return r.returncode, r.stdout, asked


def test_the_public_signature_is_checked_against_our_workflow(tmp_path):
    rc, out, asked = _check(tmp_path, '{"attestations":[{"bundle":{"a":1}}]}', 0)
    assert rc == 0 and "✔ signature" in out
    assert "--signer-workflow o/r/.github/workflows/release.yml" in asked and "--repo o/r" in asked


def test_a_bad_or_missing_signature_still_stops_everything(tmp_path):
    (tmp_path / "bad").mkdir()
    (tmp_path / "none").mkdir()
    rc, out, _ = _check(tmp_path / "bad", '{"attestations":[{"bundle":{"a":1}}]}', 1)
    assert rc == 1 and "DIE" in out and "nothing was run" in out
    rc, out, asked = _check(tmp_path / "none", '{"attestations":[]}', 0)
    assert rc == 1 and "DIE" in out and not asked


def _newest(tmp_path, curl: str):
    src = (ROOT / "install.sh").read_text("utf-8")
    part = src[src.index("newest_release(){"):src.index("fetch_signed(){")]
    b = tmp_path / "bin"
    b.mkdir()
    (b / "curl").write_text("#!/bin/sh\n" + curl)
    (b / "curl").chmod(0o755)
    script = 'set -euo pipefail\nREPO=o/r\ngh_(){ return 1; }\n' + part + '\nnewest_release; echo "[$WANT]"\n'
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True, env={**os.environ, "PATH": f"{b}:{os.environ['PATH']}"}).stdout.strip()


def test_a_refused_question_does_not_stop_a_new_server(tmp_path):
    """Found 2026-12-27: api.github.com answers an address only 60 times an hour, and a shared one was used up. The public feed answers."""
    feed = '''case "$*" in *releases.atom*) echo '<link href="https://github.com/o/r/releases/tag/v9.9.9"/>'; echo '<link href="https://github.com/o/r/releases/tag/v1.0.0"/>' ;; *) exit 22 ;; esac\n'''
    assert _newest(tmp_path, feed) == "[v9.9.9]"


def test_only_a_plain_version_name_is_taken_from_the_feed(tmp_path):
    bad = '''case "$*" in *releases.atom*) echo '<link href="https://github.com/o/r/releases/tag/v1$(reboot)"/>'; echo '<link href="https://github.com/o/r/releases/tag/../x"/>' ;; *) exit 22 ;; esac\n'''
    assert _newest(tmp_path, bad) == "[]"


def test_no_step_of_the_first_boot_can_hang_or_be_invisible():
    s = (ROOT / "infra" / "server" / "first-boot.sh").read_text("utf-8")
    assert s.index("step network network") < s.index("step checker checker"), "join the private network first, so the rest can be watched"
    assert "timeout 1800 sudo -iu securax" in s and "timeout 3600 bash" in s


def test_the_first_boot_is_a_service_that_goes_on_after_it_is_ended():
    """Found 2026-12-27 on a real server: Ubuntu's first security updates restarted the provider's agent, and the install died with it."""
    s = (ROOT / "infra" / "server" / "first-boot.sh").read_text("utf-8")
    for must in ("Restart=on-failure", "WantedBy=multi-user.target", "ConditionPathExists=!$OUT/first-boot.done", "TimeoutStartSec=infinity",
                 "override_rc", "DPkg::Lock::Timeout", "tailscale status >/dev/null 2>&1 && return 0"):
        assert must in s, must
    assert "KEY=/run/" in s and 'rm -f "$KEY"' in s, "the join key stays in memory and goes once it is used"
    unit = s.split("<<UNIT")[1].split("\nUNIT")[0]
    assert "AUTHKEY" not in unit, "no key in the service's own file"
    assert "systemctl kill -s KILL securax-first-boot" in (ROOT / ".github/workflows/server-rehearsal.yml").read_text("utf-8")
