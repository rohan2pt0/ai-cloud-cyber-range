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
