"""What each change did, in three plain kinds: product code, checks, or paperwork.

`./securax ai share` says how much of the work reached a person, not only who wrote it. File paths only:
no git, no network.
"""
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _mod(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / "lifecycle" / f"{name}.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


share = _mod("share")


def test_product_when_any_file_is_app_or_tool_code():
    assert share.kind_of(["apps/llm-gateway/main.py"]) == "product"
    assert share.kind_of(["guiding-map/ops.js", "guiding-map/tests/test1.js"]) == "product"
    assert share.kind_of(["tools/readme_sync.py", "CHANGELOG.md"]) == "product"


def test_checks_when_the_only_code_is_under_tests_or_github():
    assert share.kind_of(["lifecycle/tests/test_share_kinds.py"]) == "checks"
    assert share.kind_of([".github/workflows/devsecops.yml"]) == "checks"
    assert share.kind_of(["guiding-map/tests/test1.js", "CHANGELOG.md"]) == "checks"


def test_paperwork_when_every_file_is_text_a_register_or_a_picture():
    assert share.kind_of(["CHANGELOG.md", "README.md"]) == "paperwork"
    assert share.kind_of(["governance/queue.json", "docs/status.yml"]) == "paperwork"
    assert share.kind_of(["guiding-map/icon-192.png"]) == "paperwork"


def test_the_json_carries_kinds_that_add_up_to_the_commits_counted(capsys, monkeypatch):
    rows = [("2026-12", "a", ["apps/llm-gateway/main.py"]),
            ("2026-12", "b", ["lifecycle/tests/test_x.py"]),
            ("2026-12", "c", ["CHANGELOG.md"]),
            ("2026-12", "d", ["guiding-map/tests/test_y.js", "README.md"])]
    monkeypatch.setattr(share, "commits", lambda *a, **k: rows)
    assert share.main(["--json"]) == 0
    out = json.loads(capsys.readouterr().out)
    assert out["kinds"] == {"product": 1, "checks": 2, "paperwork": 1}
    assert sum(out["kinds"].values()) == sum(r["total"] for r in out["months"])


def test_commits_pairs_each_commit_with_its_own_file_list(monkeypatch):
    sep = share.SEP
    text = (sep + "2026-12-01\nsubject A\n\nbody\n" + sep + "\napps/x.py\nREADME.md\n"
            + sep + "2026-11-10\nsubject B\n" + sep + "\ntests/test_z.py\n")

    class Done:
        returncode, stderr, stdout = 0, "", text

    monkeypatch.setattr(share.subprocess, "run", lambda *a, **k: Done())
    assert share.commits("2026-01-01") == [
        ("2026-12", "subject A\n\nbody", ["apps/x.py", "README.md"]),
        ("2026-11", "subject B", ["tests/test_z.py"]),
    ]


def test_only_the_three_most_recent_months_are_shown(capsys, monkeypatch):
    rows = [(m, "x", ["apps/a.py"]) for m in ("2026-12", "2026-11", "2026-10", "2026-09")]
    monkeypatch.setattr(share, "commits", lambda *a, **k: rows)
    assert share.main(["--json"]) == 0
    out = json.loads(capsys.readouterr().out)
    assert [m["month"] for m in out["months"]] == ["2026-12", "2026-11", "2026-10"]
