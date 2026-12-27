"""The heartbeat (doc 142): it judges by what answers, acts only on the cause, only after two misses, only so often, and tells a person once."""
import json
import pathlib
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import addr  # noqa: E402
import heartbeat as hb  # noqa: E402

OK, CUT = ("ok", "answers"), ("cut", "running, but not answering")


def run(seq, step=60, **kw):
    """Play beats one after another; the repairs and messages of each."""
    st, out, now = {}, [], 1_800_000_000
    for seen in seq:
        st, act, tell = hb.decide(seen, st, now, **kw)
        out.append((act, tell))
        now += step
    return st, out


def test_one_missed_beat_is_forgiven_two_are_repaired():
    st, out = run([{"chat": CUT}, {"chat": CUT}, {"chat": OK}])
    assert [a for a, _ in out] == [[], ["chat"], []] and st["chat"]["words"].endswith("(repaired)")


def test_it_repairs_the_cause_not_what_waits_for_it():
    st, out = run([{"door": CUT, "sync": CUT, "names": OK}] * 2)
    assert out[1] == (["door"], []) and st["sync"]["words"] == "waits for: front door"


def test_three_tries_with_longer_pauses_then_it_tells_you_once():
    _, out = run([{"gateway": CUT}] * 120)
    acts = [i for i, (a, _) in enumerate(out) if a]
    tells = [i for i, (_, t) in enumerate(out) if t]
    assert acts == [1, 11, 41], "at once, then after 10 minutes, then after 30"
    assert tells == [42], "one message, not one a minute"


def test_it_never_acts_during_an_update_or_when_told_only_to_watch():
    assert all(o == ([], []) for o in run([{"chat": CUT}] * 5, busy=True)[1])
    out = run([{"chat": CUT}] * 5, healing=False)[1]
    assert [a for a, _ in out] == [[]] * 5 and [bool(t) for _, t in out] == [False, True, False, False, False]


def test_what_it_cannot_repair_it_says_and_what_you_stopped_it_leaves():
    assert run([{"network": CUT}] * 2)[1][1] == ([], ["network"])
    assert all(o == ([], []) for o in run([{"theatre": ("off", "stopped by you")}] * 9)[1])


def test_only_our_own_running_containers_are_ever_restarted(monkeypatch):
    out = f"a\tgateway\trunning\tUp 1 hour\t{ROOT}/local/compose\nb\tgateway\trunning\tUp\t/somewhere/else\nc\topen-webui\texited\tExited (0)\t{ROOT}/local/compose\n"
    calls = []
    monkeypatch.setattr(hb, "sh", lambda argv, timeout=10: (calls.append(argv), (0, out if argv[1] == "ps" else ""))[1])
    cs = hb.containers()
    assert cs["gateway"]["name"] == "a" and hb.heal("gateway", cs) and calls[-1][:2] == ["docker", "restart"] and calls[-1][-1] == "a"
    n = len(calls)
    assert not hb.heal("chat", cs) and not hb.heal("router", cs) and len(calls) == n, "a stopped or missing one is left alone"


def test_a_recycled_process_number_is_never_ended(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    p = subprocess.Popen(["sleep", "30"])
    try:
        (tmp_path / "media.pid").write_text(str(p.pid))
        hb.heal("theatre", {})
        assert p.poll() is None
    finally:
        p.kill()


def test_every_repair_is_on_the_short_list_and_every_link_says_what_you_lose():
    assert {x["heal"] for x in hb.LINKS} == {"restart", "door", "addresses", None}
    for x in hb.LINKS:
        assert x["loses"] and x["label"] and all(n in hb.BY for n in x["needs"])
    src = (ROOT / "governance" / "heartbeat.py").read_text("utf-8")
    for never in ("prune", '"rm"', "volume", "funnel", "sudo\"", "shell=True"):
        assert never not in src.split('"""', 2)[2], never


def test_a_beat_is_saved_private_and_bounded(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    monkeypatch.setattr(hb, "containers", lambda: {})
    monkeypatch.setattr(hb, "look", lambda cs: {"chat": CUT})
    monkeypatch.setattr(hb, "heal", lambda i, cs: True)
    monkeypatch.setattr(hb, "busy_now", lambda: False)
    (tmp_path / "heartbeat.json").write_text(json.dumps({"links": {"chat": {"state": "cut", "misses": 5}}, "log": [{"at": 1, "id": "chat", "did": "restart", "ok": True}] * 900}))
    d = hb.beat()
    f = tmp_path / "heartbeat.json"
    assert len(d["log"]) == hb.KEEP and (f.stat().st_mode & 0o777) == 0o600 and d["say"] == "1 of 1 cut: Chat"
    assert hb.show(d, say=lambda *a: None) == 1


def test_the_schedule_beats_every_minute_and_the_health_page_reads_it():
    j = {x["id"]: x for x in json.loads((ROOT / "routines" / "jobs.json").read_text("utf-8"))}["heartbeat"]
    assert j["cron"] == "* * * * *" and j["enabled"] and j["command"] == ["./securax", "heartbeat", "beat"]
    assert "c_connections" in (ROOT / "governance" / "cockpit.py").read_text("utf-8")


@pytest.mark.parametrize("env,want", [({}, "http://127.0.0.1:8088/sync"),
                                      ({"COMPOSE_FILE": "docker-compose.yml:tls.yml", "SECURAX_DOMAIN": "x.localhost"}, "https://hub.x.localhost/sync")])
def test_our_own_programs_ask_the_address_that_exists_here(env, want, monkeypatch):
    monkeypatch.delenv("SECURAX_DOMAIN", raising=False)
    assert addr.own_url("/sync", env) == want


def test_no_program_writes_the_front_doors_address_down_again():
    """Six had, and on a server without the plain port each one saw a healthy estate as dead (2026-12-27)."""
    bad = []
    for d in ("governance", "lifecycle", "routines", "assistant", "agents"):
        for f in (ROOT / d).rglob("*.py"):
            if "tests" in f.parts or f.name == "addr.py":
                continue
            bad += [f"{f.name}:{n}" for n, ln in enumerate(f.read_text("utf-8").splitlines(), 1) if "127.0.0.1:8088/" in ln and "serve" not in ln]
    assert not bad, bad
