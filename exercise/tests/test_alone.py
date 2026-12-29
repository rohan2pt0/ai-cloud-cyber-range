"""One person, no judge, no clock (owner 2026-12-29: "optimize from human perspectives ... even with extreme constraints"). A practice exercise opened through the
owner's front door moves at the person's pace, is marked at once by the person, and can always be finished. A team exercise keeps its clock and its judge."""
import json
import pathlib
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from exercise import __main__ as cli  # noqa: E402
from exercise import engine, portal  # noqa: E402


@pytest.fixture()
def alone(monkeypatch, tmp_path):
    monkeypatch.setattr(cli, "HOME", tmp_path / "ex")
    g = portal.door_game()
    g.start(at=1.0)                                      # started long ago: on a clock it would be over
    return g, g.teams[0]


def test_it_waits_for_the_person_and_can_always_be_finished(alone):
    g, team = alone
    assert g.solo and g.phase()["name"] == "Hardening", "days later, it is where the person left it"
    seen, news = [], []
    for _ in range(20):
        s = g.step(team)
        if not s["now"]:
            break
        seen.append(s["now"]["id"])
        news += [s["news"]["title"]] if s["news"] else []
        assert "points" not in s["now"], "what good looks like is not shown before the answer"
        g.submit_task(team, "blue", s["now"]["id"], "a few words")
        assert len(g.step(team)["now"]["points"]) >= 5
        g.self_mark(team, "blue", s["now"]["id"], [0, 1])
    assert len(seen) == len(set(seen)) == len(g.scenario(team)["tasks"]) and g.phase()["name"] == "Finished"
    assert len(news) == len(set(news)) and len(news) >= 2, "each piece of news comes once"
    assert g.verify() == [], "the score log still verifies"


def test_the_gaps_come_back_as_what_the_attackers_did(alone):
    g, team = alone
    g.submit_task(team, "blue", "p1-endpoints", "change passwords")
    r = g.self_mark(team, "blue", "p1-endpoints", [0, 4, 4])
    assert (r["covered"], r["of"], len(r["missed"])) == (2, 5, 3) and all(m["do"] and m["miss"] for m in r["missed"])
    assert g.totals(team)["solve_task"] == 20.0
    with pytest.raises(ValueError):
        g.self_mark(team, "blue", "p1-endpoints", [0])     # once marked, it is marked
    g.submit_task(team, "blue", "p1-network", "x")
    for bad in ([9], [-1]):
        with pytest.raises(ValueError):
            g.self_mark(team, "blue", "p1-network", bad)


def test_help_and_skipping_cost_nothing_when_alone(alone):
    g, team = alone
    assert g.use_hint(team, "blue", "p1-endpoints") and g.abandon_task(team, "blue", "p1-endpoints") == 0
    s = g.step(team)
    assert s["now"]["id"] == "p1-network" and s["past"][0]["skipped"] and len(s["past"][0]["missed"]) == 5 and g.totals(team)["total"] == 0


def test_a_team_exercise_keeps_its_clock_its_judge_and_its_secrets(monkeypatch, tmp_path):
    monkeypatch.setattr(cli, "HOME", tmp_path / "ex")
    g = portal.again(team=True)
    team = g.teams[0]
    assert not g.solo and not portal.door_game().solo, "it stays a team exercise after a restart"
    g.start(at=1.0)
    assert g.phase()["name"] == "Finished", "a clock is a clock"
    with pytest.raises(ValueError, match="exercise control"):
        g.self_mark(team, "blue", "p1-endpoints", [0])
    assert "what good looks like" not in json.dumps(g.tasks(team)) and "good" not in {k for t in g.tasks(team) for k in t}


def test_every_built_in_task_says_what_good_looks_like():
    d = json.loads((ROOT / "exercise" / "scenarios" / "sample.json").read_text("utf-8"))
    for t in d["tasks"]:
        assert len(t["good"]) == 5 and all(10 < len(p["do"]) < 110 and 10 < len(p["miss"]) < 90 for p in t["good"]), t["id"]
    assert len(engine.GOOD) == 5, "a scenario of one's own without points still gets them"


def test_what_is_typed_is_kept_and_the_theme_button_goes_both_ways():
    js = (ROOT / "exercise" / "web" / "app.js").read_text("utf-8")
    assert "rgb(27, 36, 48)" not in js and "prefers-color-scheme: dark" in js
    assert 'S.view !== "creds"' in js and "!typing()" in js and "hold Ctrl" not in js


def test_the_three_attacks_are_one_library_and_each_can_be_finished(monkeypatch, tmp_path):
    from exercise import stories
    monkeypatch.setattr(cli, "HOME", tmp_path / "ex")
    for s in stories.STORIES:
        g = portal.again(story=s["id"])
        g.start()
        team, tasks = g.teams[0], g._steps(g.teams[0])
        assert g.solo and g.phase()["name"] != "Finished"
        for t in tasks:
            now = g.step(team)["now"]
            assert now["id"] == t["id"] and "./securax" not in json.dumps(now) and "WORST CASE" not in json.dumps(now), "a phone never shows a terminal command"
            assert all(p["do"] and p["miss"] for p in t["good"])
            g.submit_task(team, "blue", t["id"], "a few words")
            g.self_mark(team, "blue", t["id"], [0] if s["id"] == "ransomware" else [0, 1])
        assert g.phase()["name"] == "Finished" and g.verify() == []
    rows = portal.played()
    assert [r["id"] for r in rows if r["next"]] == ["ransomware"], "the weakest comes next once each has been tried"
    with pytest.raises(ValueError):
        portal.again(story="../../etc/passwd")


def test_one_left_halfway_is_carried_on_and_old_runs_make_way(monkeypatch, tmp_path):
    monkeypatch.setattr(cli, "HOME", tmp_path / "ex")
    monkeypatch.setattr(portal, "KEEP", 3)
    a = portal.again(story="ransomware")
    a.start()
    a.submit_task(a.teams[0], "blue", "r1", "unplug the network")
    b = portal.again(story="payment-fraud")
    assert b.dir != a.dir
    assert portal.again(story="ransomware").dir == a.dir, "switching away never loses the half-done one"
    assert portal.door_game().dir == a.dir
    team = portal.again(team=True)
    c = portal.again(story="network")
    d = sorted(p.parent for p in cli.HOME.glob("*/game.db"))
    assert len(list((cli.HOME / "put-away").glob("*/game.db"))) == 1, "put away, not erased"
    assert len(d) == 3 and team.dir in d and c.dir in d, "the cap holds, and a team's exercise is never removed for practice"
