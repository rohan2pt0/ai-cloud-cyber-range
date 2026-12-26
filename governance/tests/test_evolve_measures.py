"""The growth map measures, it does not assume (owner 2026-12-26: "after it receives best tools ... it must work at full capacity, and sizing must be predicted").
It used to count an example file as three live machines, and to know load and a lost machine only from a setting nobody set."""

import json

import pytest

from governance import evolve as ev

CALM = {"cpus": 4, "memory_gb": 16.0, "memory_free_pct": 60, "busy": 0.3, "disk_free_pct": 50, "graphics_gb": 0.0}
NOW = 1_800_000_000


@pytest.fixture
def record(tmp_path, monkeypatch):
    for k in ("SECURAX_LOAD_HIGH", "SECURAX_NODE_LOST"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))

    def write(rows):
        got = {}
        for peer, ago, ok in rows:
            o, a = got.get(peer, (0.0, 0.0))
            got[peer] = (max(o, NOW - ago) if ok else o, max(a, NOW - ago))
        monkeypatch.setattr(ev, "_peers", lambda now=None: got)

    return write


def test_a_lone_machine_is_one_not_three(record):
    record([])
    assert ev.conditions(NOW, CALM)["nodes"] == 1


def test_only_machines_heard_from_count(record):
    record([("a", 60, True), ("b", 3 * 86400, True)])
    c = ev.conditions(NOW, CALM)
    assert c["nodes"] == 2 and c["lost_node"] is False  # b left long ago: retired, not lost


def test_a_machine_that_fell_silent_is_lost(record):
    record([("a", 7200, True), ("a", 60, False)])
    assert ev.conditions(NOW, CALM)["lost_node"] is True


@pytest.mark.parametrize("over,word", [({"memory_free_pct": 4}, "memory"), ({"busy": 2.2}, "processor"), ({"disk_free_pct": 2}, "disk")])
def test_strain_is_measured_and_named_with_one_step(record, over, word):
    record([])
    m = {**CALM, **over}
    assert ev.conditions(NOW, m)["load"] is True and word in ev.advice(m) and "./securax" in ev.advice(m)


def test_short_of_disk_alone_frees_disk_not_services():
    assert "storage --auto" in ev.advice({**CALM, "disk_free_pct": 2}) and "--safe" in ev.advice({**CALM, "disk_free_pct": 2, "busy": 3})


def test_a_rich_machine_is_told_to_use_it():
    assert "graphics card" in ev.advice({**CALM, "graphics_gb": 24.0}) and "64 GB" in ev.advice({**CALM, "memory_gb": 64.0})
    assert "--safe" in ev.advice({**CALM, "memory_gb": 64.0, "memory_free_pct": 3})  # strain comes first
    assert ev.advice(CALM) == ""


def test_a_missing_reading_is_not_a_strain():
    assert ev.strained({"cpus": 4}) == [] and ev.machine()["cpus"] >= 1


def test_the_sync_record_is_read_and_a_torn_line_is_skipped(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    assert ev._peers() == {}
    f = tmp_path / "resilience" / "health.jsonl"
    f.parent.mkdir()
    f.write_text("\n".join([json.dumps({"at": 10, "peer": "a", "ok": True}), json.dumps({"at": 20, "peer": "a", "ok": False}), '{"at": 3']), "utf-8")
    assert ev._peers() == {"a": (10, 20)}
