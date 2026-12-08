"""Govern marks from the phone reach the machine (queue govern-on-device, threat model govern-on-device).

The phone sends one sync key, securax-govern-sync-v1: {"v": 1, "marks": {capability id: {"state": ..., "at": ms}}}. The machine
reads it from its own sync service and merges it into vault/govern.json, capability by capability. The rule, stated once:
the later mark wins; on an exact tie the machine's mark stays; a phone mark with no time only fills a capability the machine
has not marked. Everything that is not a catalogue id, one of the three states and a sane time is dropped and counted.
"""
import datetime as dt
import importlib.util
import json
import pathlib

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("securax_govern_pull_t", ROOT / "governance" / "govern.py")
gv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gv)

IDS = [c["id"] for c in gv.catalog()["capabilities"]]
A, B, C = IDS[0], IDS[1], IDS[2]
NOW = 1_800_000_000_000                       # a fixed clock, in ms
DAY = 86_400_000


@pytest.fixture(autouse=True)
def vault(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_VAULT_DIR", str(tmp_path))
    return tmp_path


def payload(marks, raw=False):
    body = {"v": 1, "marks": marks}
    return {gv.SYNC_KEY: body if raw else json.dumps(body)}


def iso(ms):
    return dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).isoformat(timespec="seconds")


# ---------------------------------------------------------------------------------------------- validation (gp-t1, gp-e1)
def test_only_catalogue_ids_three_states_and_sane_times_are_kept():
    got, rejected = gv.phone_marks(payload({
        A: {"state": "done", "at": NOW - 5},
        B: {"state": "partial", "at": NOW},
        "../../etc/passwd": {"state": "done", "at": NOW},           # not a catalogue id, and a path: dropped
        C: {"state": "<script>", "at": NOW},                        # not a state
        IDS[3]: {"state": "done", "at": NOW + 2 * DAY},             # too far ahead: would always win
        IDS[4]: {"state": "done", "at": "yesterday"},               # not a number
        IDS[5]: {"state": "done", "at": True},                      # a boolean is not a time
        IDS[6]: "done",                                             # wrong shape
    }), now_ms=NOW)
    assert set(got) == {A, B}
    assert got[A] == {"state": "done", "at": NOW - 5}
    assert rejected == 6


def test_no_text_from_the_phone_is_kept():
    got, _ = gv.phone_marks(payload({A: {"state": "done", "at": NOW, "note": "free text", "who": "x"}}), now_ms=NOW)
    assert got[A] == {"state": "done", "at": NOW}


@pytest.mark.parametrize("bad", [None, {}, {gv.SYNC_KEY: "not json"}, {gv.SYNC_KEY: "[]"}, {gv.SYNC_KEY: json.dumps({"v": 2, "marks": {}})},
                                 {gv.SYNC_KEY: json.dumps({"v": 1, "marks": []})}])
def test_a_missing_or_damaged_key_gives_nothing_and_never_raises(bad):
    got, _ = gv.phone_marks(bad, now_ms=NOW)
    assert got == {}


def test_the_key_may_arrive_as_an_object_too():
    got, _ = gv.phone_marks(payload({A: {"state": "none", "at": NOW}}, raw=True), now_ms=NOW)
    assert got == {A: {"state": "none", "at": NOW}}


# ---------------------------------------------------------------------------------------------------- the rule (gp-t2)
def test_the_later_mark_wins_either_way():
    machine = {A: {"state": "none", "note": "kept", "at": iso(NOW - DAY)},
               B: {"state": "done", "note": "", "at": iso(NOW)}}
    phone = {A: {"state": "done", "at": NOW}, B: {"state": "none", "at": NOW - DAY}}
    merged, taken = gv.merge_phone(machine, phone)
    assert merged[A]["state"] == "done" and merged[A]["from"] == "phone" and merged[A]["note"] == "kept"
    assert merged[B] == machine[B]                                 # the machine's later mark stays
    assert taken == [A]


def test_a_tie_keeps_the_machines_mark():
    machine = {A: {"state": "partial", "note": "", "at": iso(NOW)}}
    merged, taken = gv.merge_phone(machine, {A: {"state": "done", "at": NOW}})
    assert merged[A]["state"] == "partial" and taken == []


def test_a_date_only_machine_mark_counts_from_the_start_of_its_day():
    day = dt.datetime.fromtimestamp(NOW / 1000, dt.timezone.utc).date().isoformat()
    merged, taken = gv.merge_phone({A: {"state": "none", "note": "", "at": day}}, {A: {"state": "done", "at": NOW}})
    assert merged[A]["state"] == "done" and taken == [A]


def test_a_phone_mark_with_no_time_only_fills_a_gap():
    merged, taken = gv.merge_phone({A: {"state": "done", "note": "", "at": "2020-01-01"}},
                                   {A: {"state": "none", "at": 0}, B: {"state": "partial", "at": 0}})
    assert merged[A]["state"] == "done"
    assert merged[B]["state"] == "partial" and taken == [B]


def test_the_same_state_is_not_counted_as_a_change():
    merged, taken = gv.merge_phone({A: {"state": "done", "note": "", "at": iso(NOW - DAY)}}, {A: {"state": "done", "at": NOW}})
    assert taken == [] and merged[A]["at"] == iso(NOW - DAY)


def test_merge_is_idempotent():
    phone = {A: {"state": "done", "at": NOW}, B: {"state": "partial", "at": NOW}}
    once, _ = gv.merge_phone({}, phone)
    twice, taken = gv.merge_phone(once, phone)
    assert once == twice and taken == []


# --------------------------------------------------------------------------------------------- pull end to end (R, I, D)
def test_pull_merges_saves_and_logs_one_line(vault):
    out = gv.pull(fetch=lambda: {"payload": payload({A: {"state": "done", "at": NOW}, "nope": {"state": "done", "at": NOW}}), "meta": {}},
                  now_ms=NOW)
    assert out == {"reached": True, "taken": 1, "rejected": 1}
    saved = json.loads((vault / "govern.json").read_text())
    assert saved[A]["state"] == "done" and saved[A]["from"] == "phone"
    log = (vault / "govern-pulls.jsonl").read_text().splitlines()
    assert len(log) == 1 and json.loads(log[0])["taken"] == 1
    assert "nope" not in (vault / "govern.json").read_text()


def test_pull_with_nothing_new_writes_nothing(vault):
    gv.pull(fetch=lambda: {"payload": payload({A: {"state": "done", "at": NOW}})}, now_ms=NOW)
    gv.pull(fetch=lambda: {"payload": payload({A: {"state": "done", "at": NOW}})}, now_ms=NOW)
    assert len((vault / "govern-pulls.jsonl").read_text().splitlines()) == 1


def test_pull_log_is_bounded(vault, monkeypatch):
    monkeypatch.setattr(gv, "PULL_LOG_MAX", 3)
    for i in range(6):
        gv.pull(fetch=lambda i=i: {"payload": payload({A: {"state": ["done", "none"][i % 2], "at": NOW + i}})}, now_ms=NOW + DAY)
    assert len((vault / "govern-pulls.jsonl").read_text().splitlines()) == 3


def test_pull_never_fails_its_caller_when_the_estate_is_away(vault):
    assert gv.pull(fetch=lambda: None) == {"reached": False, "taken": 0, "rejected": 0}

    def boom():
        raise OSError("down")
    assert gv.pull(fetch=boom)["reached"] is False
    assert not (vault / "govern.json").exists()


def test_mark_on_the_machine_now_keeps_the_time_of_day(vault):
    assert gv.main(["mark", A, "partial"]) == 0
    at = json.loads((vault / "govern.json").read_text())[A]["at"]
    assert "T" in at and gv._ms(at) > 0


def test_the_cli_says_plainly_when_no_estate_answered(capsys, monkeypatch):
    monkeypatch.setattr(gv, "pull", lambda fetch=None, now_ms=None: {"reached": False, "taken": 0, "rejected": 0})
    assert gv.main(["pull"]) == 0
    assert "could not reach" in capsys.readouterr().out.lower()
