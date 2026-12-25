"""Best by evidence (principle best-by-evidence, owner 2026-12-25): one rule picks, and it cannot be talked into hype."""
import json
import pathlib

from governance import best_fit as B

ROOT = pathlib.Path(__file__).resolve().parents[2]


def row(name, gain, cost, low=None):
    return {"name": name, "gain": gain, "cost": cost, "low": low}


def names(rows):
    return [r["name"] for r in rows]


ROWS = [row("small", 35, 13), row("beaten", 30, 20), row("mid", 70, 20, 64), row("same score, dearer", 70, 25), row("big", 77, 33, 71), row("huge", 82, 201, 76)]


def test_only_what_nothing_beats_is_on_the_frontier():
    assert names(B.frontier(ROWS)) == ["small", "mid", "big", "huge"]


def test_the_pick_fits_the_limit_and_is_the_best_that_does():
    assert B.pick(ROWS, 24)["name"] == "mid"
    assert B.pick(ROWS, 16)["name"] == "small"
    assert B.pick(ROWS, 8) is None


def test_inside_the_margin_of_error_the_cheaper_one_wins():
    close = [row("cheap", 74, 20), row("dear", 77, 33, 71)]
    assert B.pick(close, 48)["name"] == "cheap"
    assert B.pick([row("cheap", 60, 20), row("dear", 77, 33, 71)], 48)["name"] == "dear"


def board():
    index = {"rows": [{"model": "Fake A Q4", "deepswe_model": "Fake A Q4 (run)", "index": 70, "index_ci_low": 65},
                      {"model": "Fake A Uncensored Q4", "index": 60, "index_ci_low": 55},
                      {"model": "Fake API", "index": 90}, {"model": "Fake unfinished", "index": None}],
             "meta": [{"label": "updated", "value": "2026-12-25"}]}
    memory = {"rows": [{"model": "Fake A Q4 (run)", "min_vram_gb": 20}, {"model": "Fake A Uncensored Q4", "min_vram_gb": 10},
                       {"model": "Fake API", "min_vram_gb": None}, {"model": "Fake unfinished", "min_vram_gb": 5}]}
    return index, memory


def test_the_leaderboard_is_read_and_unmeasured_or_unfinished_rows_are_left_out():
    index, memory = board()
    assert B.models(index, memory) == [{"name": "Fake A Q4", "gain": 70.0, "cost": 20.0, "low": 65.0},
                                       {"name": "Fake A Uncensored Q4", "gain": 60.0, "cost": 10.0, "low": 55.0}]   # every variant competes (owner's choice)


def test_the_command_recommends_and_never_switches(tmp_path, capsys):
    paths = []
    for n, d in zip(("i.json", "r.json"), board()):
        (tmp_path / n).write_text(json.dumps(d))
        paths.append(str(tmp_path / n))
    assert B.main(["models", "--gb", "24", "--file", ",".join(paths)]) == 0
    out = capsys.readouterr().out
    assert "For 24 GB: Fake A Q4" in out and "securax bench" in out and "2026-12-25" in out
    assert B.main(["models", "--file", str(tmp_path / "missing.json")]) == 1
    assert "Nothing was changed" in capsys.readouterr().out


def test_the_rule_is_written_down_and_named_in_every_brief():
    ids = [p["id"] for p in json.loads((ROOT / "governance" / "principles.json").read_text(encoding="utf-8"))["principles"]]
    assert "best-by-evidence" in ids and "`best-by-evidence`" in (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    src = (ROOT / "lifecycle" / "brief.py").read_text(encoding="utf-8")
    assert src.count("EVIDENCE") >= 2
