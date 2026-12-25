"""A failed schema download is tried again; a wrong manifest never is, and nothing unchecked passes."""
import os
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
LOST = "stdin - ResourceQuota q failed validation: failed downloading schema at https://example.invalid/q.json: timeout"
WRONG = "stdin - Service s is invalid: problem validating schema"


def run(tmp_path, *answers, args=(), text="kind: Service\n"):
    """A stand-in kubeconform gives these (exit code, lines) one after another, and notes what it was asked."""
    for i, (code, lines) in enumerate(answers, 1):
        (tmp_path / f"{i}.out").write_text("\n".join(lines) + "\n")
        (tmp_path / f"{i}.code").write_text(str(code))
    fake = tmp_path / "bin" / "kubeconform"
    fake.parent.mkdir()
    fake.write_text(f'#!/bin/bash\ncd {tmp_path}\nn=$(($(cat n 2>/dev/null || echo 0) + 1)); echo $n > n\necho "$@" >> asked\n[[ "$*" == *file.yaml* ]] || cat > "$n.in"\ncat $n.out\nexit $(cat $n.code)\n')
    fake.chmod(0o755)
    env = {**os.environ, "PATH": f"{fake.parent}:{os.environ['PATH']}", "KUBE_PAUSE": "0", "KUBE_TRIES": "3", "KUBE_SCHEMAS": str(tmp_path / "kept")}
    done = subprocess.run([str(ROOT / "lifecycle/kube_check.sh"), *args], input=text, env=env, capture_output=True, text=True, timeout=30)
    return done, int((tmp_path / "n").read_text())


def summary(invalid, errors):
    return f"Summary: 13 resources found parsing stdin - Valid: 11, Invalid: {invalid}, Errors: {errors}, Skipped: 1"


def test_a_lost_download_is_tried_again_with_the_same_manifest(tmp_path):
    done, tries = run(tmp_path, (1, [LOST, summary(0, 1)]), (0, [summary(0, 0)]))
    assert (done.returncode, tries) == (0, 2)
    assert (tmp_path / "2.in").read_text() == "kind: Service\n"
    assert "-strict" in (tmp_path / "asked").read_text() and "-cache" in (tmp_path / "asked").read_text()


def test_a_wrong_manifest_fails_at_once(tmp_path):
    done, tries = run(tmp_path, (1, [WRONG, summary(1, 0)]), (0, [summary(0, 0)]))
    assert (done.returncode, tries) == (1, 1)


def test_a_wrong_manifest_beside_a_lost_download_fails_at_once(tmp_path):
    done, tries = run(tmp_path, (1, [LOST, WRONG, summary(1, 1)]), (0, [summary(0, 0)]))
    assert (done.returncode, tries) == (1, 1)


def test_another_error_is_not_mistaken_for_a_download(tmp_path):
    done, tries = run(tmp_path, (1, ["stdin - error while parsing: bad yaml", summary(0, 1)]), (0, [summary(0, 0)]))
    assert (done.returncode, tries) == (1, 1)


def test_downloads_that_never_work_still_fail(tmp_path):
    done, tries = run(tmp_path, *[(1, [LOST, summary(0, 1)])] * 3, args=["file.yaml"])
    assert (done.returncode, tries) == (1, 3)
    assert "NOT checked" in done.stdout


def test_ci_uses_it_everywhere():
    text = (ROOT / ".github/workflows/lifecycle.yml").read_text()
    assert text.count("lifecycle/kube_check.sh") == 2 and "kubeconform -strict" not in text
