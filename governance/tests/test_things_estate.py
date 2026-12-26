"""The estate's device rail (governance/things.py, owner 2026-12-26: "not just the workout but the entire estate"): one contract, only the safer side, only plain
fields, and no new feature without its way out."""

import json

import pytest

from governance import aicontrol, repairs, things


def test_the_list_is_real():
    assert things.problems() == []


@pytest.mark.parametrize("bad", ["resume", "approve", "start", "unlock", "pay", "send", "erase"])
def test_no_unsafe_action_exists(bad):
    assert bad not in things.registry()["actions"]
    for t in things.registry()["things"]:
        assert things.ask(t["id"], bad) is False


def test_a_device_can_stop_the_ai_and_only_a_person_starts_it(tmp_path, monkeypatch):
    seen = []
    monkeypatch.setattr(aicontrol, "stop", lambda scope, reason, by: seen.append((scope, reason, by)))
    monkeypatch.setattr(aicontrol, "resume", lambda *a: pytest.fail("a device resumed the AI"))
    assert things.ask("ai", "stop", "a mirror") and seen == [("all", "asked from a mirror", "a mirror")]
    assert not things.ask("estate", "stop") and not things.ask("workout", "pause") and len(seen) == 1


def test_the_estate_says_how_many_never_what(monkeypatch):
    item = {"level": "act", "title": "Fake secret finding on fake-host", "fix": "x"}
    monkeypatch.setattr(repairs, "collect", lambda: {"items": [item, {**item, "level": "soon"}], "act": 1, "snapshot_ts": 1.0, "errors": []})
    s = things.state("estate")
    assert s["words"] == "1 to fix today" and "fake" not in json.dumps(s).lower().replace("securax", "")


@pytest.mark.parametrize("ts,errors,words", [(None, [], "Not checked yet"), (1.0, ["x"], "Not checked yet"), (1.0, [], "All is well")])
def test_nothing_found_is_not_nothing_wrong(monkeypatch, ts, errors, words):
    monkeypatch.setattr(repairs, "collect", lambda: {"items": [], "act": 0, "snapshot_ts": ts, "errors": errors})
    assert things.state("estate")["words"] == words


def test_the_ai_switch_is_told_truly(monkeypatch):
    for data, running, words in (({"all": None, "models": {}}, True, "The AI is on"), ({"all": {"by": "x"}}, False, "The AI is stopped"), ({"all": None, "models": {"m": {}}}, True, "1 stopped, the rest running")):  # fmt: skip
        monkeypatch.setattr(aicontrol, "read", lambda d=data: d)
        s = things.state("ai")
        assert s["running"] is running and s["words"] == words

    def broken():
        raise ValueError("half a file")

    monkeypatch.setattr(aicontrol, "read", broken)
    assert things.state("ai")["running"] is False


def test_only_listed_fields_leave():
    assert things.clean({"words": "x" * 500, "name": "Fake Person", "count": "3", "tip": {"a": 1}}) == {"words": "x" * 120, "count": "3"}


def test_home_assistant_and_web_of_things_forms():
    for t in things.registry()["things"]:
        ha, td = things.home_assistant(t["id"], "my home/#+"), things.describe(t["id"])
        assert ha["topic"] == f"homeassistant/device/securax_myhome_{t['id']}/config"
        assert ha["payload"]["dev"]["ids"] and ha["payload"]["o"]["name"]
        assert all(c["p"] and c["unique_id"] == k for k, c in ha["payload"]["cmps"].items())
        assert [c["payload_press"] for c in ha["payload"]["cmps"].values() if c["p"] == "button"] == t["actions"] == list(td["actions"])
        assert all(p["readOnly"] for p in td["properties"].values()) and td["security"] == "token"


def test_a_new_feature_must_say_how_a_device_sees_it():
    assert things.problems([{"id": "fake-new", "added": "2027-01-05"}])
    assert things.problems([{"id": "fake-old", "added": "2026-12-01"}]) == []


def test_the_command(capsys):
    assert things.main([]) == 0 and "Never shown" in capsys.readouterr().out
    assert things.main(["check"]) == 0 and things.main(["state"]) == 0
    assert things.main(["home"]) == 2 and things.main(["ask", "ai", "resume"]) == 1 and things.main(["home", "ai"]) == 0
