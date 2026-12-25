"""No single point of failure that a person or an assistant has to carry (owner 2026-12-25, doc 131): the code has a second home that opens,
an outage is retried by itself, builds are not dropped, and the ladder of builders tells the truth about who can pay."""
import json
import pathlib
import subprocess
import urllib.request

import pytest
import yaml

from lifecycle import autobuild_ci as ci
from tools import code_copy as cc
from tools import retry_outage as ro

ROOT = pathlib.Path(__file__).resolve().parents[2]
WF = ROOT / ".github" / "workflows"
KEY = "ab" * 32


@pytest.fixture()
def repo(tmp_path):
    r = tmp_path / "repo"
    r.mkdir()

    def g(*a):
        subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.test", *a], cwd=r, check=True, capture_output=True)
    g("init", "-q", "-b", "main")
    (r / "a.txt").write_text("the first line of fake code\n")
    g("add", "-A")
    g("commit", "-qm", "one")
    g("tag", "v1")
    g("branch", "side")
    return r


def _serve(folder):
    return lambda url: (folder / url.rsplit("/", 1)[1]).read_bytes()


def test_the_copy_is_noise_without_the_key_and_the_whole_code_with_it(repo, tmp_path, monkeypatch):
    monkeypatch.setattr(cc, "PART", 100)          # many small parts, as a large repository has
    m = cc.pack(repo, tmp_path / "copy", KEY)
    assert len(m["parts"]) > 2 and m["refs"] == 3
    sealed = b"".join(p.read_bytes() for p in sorted((tmp_path / "copy").glob("part-*")))
    assert b"git bundle" not in sealed and b"fake code" not in sealed and KEY not in (tmp_path / "copy" / "copy.json").read_text()
    out = tmp_path / "back"
    assert cc.restore("https://copy.example", out, KEY, fetch=_serve(tmp_path / "copy"))["commit"] == m["commit"]
    assert (out / "a.txt").read_text() == "the first line of fake code\n"
    refs = subprocess.run(["git", "for-each-ref", "--format=%(refname)"], cwd=out, capture_output=True, text=True, check=True).stdout
    assert "origin/side" in refs and "tags/v1" in refs
    assert (tmp_path / "copy" / "code_copy.py").read_bytes() == (ROOT / "tools" / "code_copy.py").read_bytes(), "the way back travels with it"


def test_a_wrong_key_or_a_changed_copy_never_opens(repo, tmp_path):
    cc.pack(repo, tmp_path / "copy", KEY)
    get = _serve(tmp_path / "copy")
    with pytest.raises(ValueError, match="does not fit"):
        cc.restore("https://c", tmp_path / "x1", "cd" * 32, fetch=get)
    p = tmp_path / "copy" / "part-000.bin"
    b = bytearray(p.read_bytes())
    b[50] ^= 1
    p.write_bytes(bytes(b))
    with pytest.raises(ValueError, match="damaged"):
        cc.restore("https://c", tmp_path / "x2", KEY, fetch=get)
    full = tmp_path / "full"
    full.mkdir()
    (full / "mine.txt").write_text("x")
    with pytest.raises(ValueError, match="not empty"):
        cc.restore("https://c", full, KEY, fetch=get)


def test_the_copy_is_restored_from_its_new_home_every_day_with_no_token_to_renew():
    y = (WF / "code-copy.yml").read_text("utf-8")
    assert "schedule:" in y and y.index("pages deploy") < y.index(" restore ") and "CODE_COPY_WANT" in y
    assert "GITLAB" not in y and "schedule" not in yaml.safe_load((WF / "mirror.yml").read_text("utf-8"))[True]
    k = (ROOT / "tools" / "code_copy_key.py").read_text("utf-8")
    assert k.index("::add-mask::") < k.index('"CODE_COPY_KEY=" + key'), "masked before it is used"


OUTAGE = "##[error]Failed to fetch manifest data: 503 Backend.max_conn reached"


def test_only_an_outage_is_retried():
    assert ro.outage({"lint": OUTAGE})
    assert not ro.outage({"lint": OUTAGE, "tests": "FAILED tests/test_a.py::test_b - AssertionError"}), "one real failure and nothing is retried"
    assert not ro.outage({"tests": OUTAGE + "\nE       AssertionError: 1 != 2"}), "in doubt it stays red"
    assert not ro.outage({"tests": "something odd"}) and not ro.outage({})


def test_the_retry_asks_once_and_wakes_the_merge_gate(monkeypatch):
    for k, v in {"GITHUB_REPOSITORY": "o/r", "RUN_ID": "7", "HEAD_SHA": "a" * 40}.items():
        monkeypatch.setenv(k, v)
    asked = []

    def ask(*a):
        asked.append(a)
        return "1\tlint\n" if "jobs?" in a[0] else OUTAGE if a[0].endswith("/logs") else "9\n" if "all-green" in a[0] else ""
    assert ro.main(ask, sleep=lambda s: None) == 0
    assert [a[2] for a in asked if a[0] == "-X"] == ["repos/o/r/actions/runs/7/rerun-failed-jobs", "repos/o/r/actions/runs/9/rerun-failed-jobs"]
    y = (WF / "retry-outage.yml").read_text("utf-8")
    assert "run_attempt == 1" in y and "ref:" not in y, "once, and never a pull request's own code"


def test_builds_wait_for_nobody_and_have_time_to_finish():
    w = yaml.safe_load((WF / "autobuild.yml").read_text("utf-8"))
    assert "inputs.item" in w["concurrency"]["group"], "one shared group dropped every third build in ten seconds"
    assert w["jobs"]["build"]["timeout-minutes"] >= 120


def test_a_key_at_its_own_cap_is_not_called_ready():
    def http(url, env, body=None, headers=None):
        if url.endswith("/credits"):
            return json.dumps({"data": {"total_credits": 20, "total_usage": 12}})
        if url.endswith("/key"):
            return json.dumps({"data": {"limit": 10.71, "limit_remaining": 0, "limit_reset": "monthly"}})
        return "{}"
    a = ci.allowance({}, http=http)[ci.OR_PROVIDER]
    assert a["ok"] is False and "own cap" in a["why"]


def test_nothing_here_reaches_the_network(monkeypatch):
    monkeypatch.setattr(urllib.request, "urlopen", lambda *a, **k: (_ for _ in ()).throw(AssertionError("network")))
    with pytest.raises(ValueError):
        cc.restore("http://plain.example", ROOT / "does-not-exist-here", KEY)


def test_a_log_with_colour_codes_is_read_by_old_and_new_gh():
    def new(path, *flags):
        if "--allow-escape-sequences" not in flags:
            raise RuntimeError("the response contains terminal escape sequences; pass --allow-escape-sequences to output it anyway")
        return "log"

    def old(path, *flags):
        if flags:
            raise RuntimeError("unknown flag: --allow-escape-sequences")
        return "log"
    assert ro.log(new, "x") == ro.log(old, "x") == "log"


def test_the_outage_that_stopped_the_lint_twice_is_known():
    assert ro.outage({"lint": "Fetching manifest data from https://raw.githubusercontent.com/x ...\n##[error]Failed to fetch manifest data: 503 Backend.max_conn reached"})
    assert "ruff-action" not in "".join(p.read_text("utf-8") for p in WF.glob("*.yml")).replace("the ruff action", "")
