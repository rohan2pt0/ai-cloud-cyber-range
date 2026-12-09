"""The second static host (queue second-static-host): GitLab Pages builds the same site, and the apps know the address."""
import importlib.util
import json
import pathlib

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
CI = ROOT / ".gitlab-ci.yml"
IMAGE = "python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016"


def _job():
    return yaml.safe_load(CI.read_text("utf-8"))["pages"]


def test_pages_job_image_pinned():
    assert _job()["image"] == IMAGE


def test_pages_job_script_order():
    script = [str(s) for s in _job()["script"]]
    i = next(n for n, s in enumerate(script) if "pip install -r docs/requirements.txt" in s)
    j = next(n for n, s in enumerate(script) if "bash website/build.sh" in s)
    k = next(n for n, s in enumerate(script) if "cp -r website" in s and "public" in s)
    assert i < j < k


def test_pages_job_artifacts_and_rules():
    job = _job()
    assert job["artifacts"]["paths"] == ["public"]
    rules = job["rules"]
    assert len(rules) == 1 and rules[0]["if"].replace(" ", "") == "$CI_COMMIT_BRANCH==$CI_DEFAULT_BRANCH"


def test_ci_file_has_no_secrets():
    text = CI.read_text("utf-8")
    for bad in ("secrets", "TOKEN", "GITLAB_MIRROR", "vault"):
        assert bad not in text, bad


def _publish(tmp_path, monkeypatch, value):
    monkeypatch.setenv("SECOND_HOST_URL", value)
    spec = importlib.util.spec_from_file_location("pwa_publish_t", ROOT / "tools" / "pwa_publish.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.publish(tmp_path)
    return [json.loads((tmp_path / s / "build.json").read_text("utf-8"))["second_host"] for s in ("app", "command")]


def test_publish_writes_second_host(tmp_path, monkeypatch):
    assert _publish(tmp_path, monkeypatch, " https://example.gitlab.io/site/ ") == ["https://example.gitlab.io/site/"] * 2


def test_publish_rejects_non_https_and_empty(tmp_path, monkeypatch):
    assert _publish(tmp_path, monkeypatch, "http://example.test/") == ["", ""]
    # an empty variable means "not set here": brand.env's own address is used (https://securax.pages.dev/ since 2026-12-09)
    brand = next(ln.split("=", 1)[1].strip() for ln in (ROOT / "brand.env").read_text("utf-8").splitlines() if ln.startswith("SECOND_HOST_URL="))
    assert _publish(tmp_path, monkeypatch, "") == [brand if brand.startswith("https://") else ""] * 2


def test_apps_read_second_host():
    for f in ("guiding-map/command/door.js", "guiding-map/ops.js"):
        assert "second_host" in (ROOT / f).read_text("utf-8"), f
