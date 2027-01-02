"""The loop that closes (governance/reflex.py), and the clocks that every update used to reset (backups, old program images)."""
import json
import pathlib
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import autopilot as ap  # noqa: E402
import notify  # noqa: E402
import pytest  # noqa: E402
import ransomguard as rg  # noqa: E402
import reflex as rx  # noqa: E402
import regwatch  # noqa: E402
import storage  # noqa: E402

T0 = 1_800_000_000.0
DAY = 86400


def at(d):
    return time.strftime("%Y-%m-%dT%H:%M", time.localtime(T0 + d * DAY))


@pytest.fixture
def home(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_HOME_DIR", str(tmp_path))
    monkeypatch.setattr("postmortem.DIR", tmp_path / "pm")
    return tmp_path


def learn(hist, d):
    return ap.learn(history=hist, now=T0 + d * DAY, say=lambda *_: None, alert=lambda *_: None)


def go(hist, d, code=0, acts=None, crisis=False):
    def rerun(job):
        hist[job].append({"t": at(d), "code": code, "tail": "HTTP Error 503" if code else "ok"})
        return code, ""
    return rx.run(now=T0 + d * DAY, history=hist, act=lambda c: (acts if acts is not None else []).append(c) or 0, rerun=rerun, say=lambda *_: None, crisis=lambda: crisis)


def rec(job="regwatch"):
    return json.loads(rx.seen_path().read_text())[job]


def page(job="regwatch"):
    return pathlib.Path(rec(job)["postmortem"]).read_text()


def test_a_passing_cloud_is_mended_proved_and_closed_only_after_seven_days(home):
    h = {"regwatch": [{"t": at(0), "code": 1, "tail": "feed failed: HTTP Error 503"}]}
    learn(h, 0)
    assert go(h, 0.1)["healed"] == ["regwatch"] and not rec()["open"]
    assert "[ ] Mend the cause" in page() and "it works" in page()
    h["regwatch"].append({"t": at(5), "code": 0})
    assert not go(h, 5)["held"]
    h["regwatch"].append({"t": at(8), "code": 0})
    assert go(h, 8)["held"] == ["regwatch"] and "[x] Mend the cause" in page() and "proven to hold" in page()
    assert "What did people experience" not in page(), "no blank form is left behind"


def test_what_comes_back_opens_the_same_record_and_counts(home):
    h = {"regwatch": [{"t": at(0), "code": 1, "tail": "timed out"}]}
    learn(h, 0)
    go(h, 0.1)
    h["regwatch"].append({"t": at(2), "code": 1, "tail": "timed out"})
    learn(h, 2)
    assert rec()["open"] and rec()["came_back"] == 1 and len(list((home / "pm").glob("*.md"))) == 1
    assert rx.score(now=T0 + 2 * DAY)["came_back"] == 1


def test_three_tries_with_longer_waits_then_it_needs_a_change(home):
    h = {"regwatch": [{"t": at(0), "code": 1, "tail": "HTTP Error 503"}]}
    learn(h, 0)
    tried = [d for d in (0.1, 0.15, 0.4, 0.5, 1.5, 2, 3) if go(h, d, code=1)["tried"]]
    assert tried == [0.1, 0.4, 1.5] and rec()["why"] == "ours"
    assert rx.score(now=T0 + 3 * DAY)["needs_a_change"] == ["regwatch"]


def test_our_own_fault_is_named_and_never_papered_over(home):
    h = {"honesty-check": [{"t": at(0), "code": 1, "tail": "4 of 8 honest"}]}
    learn(h, 0)
    assert not go(h, 0.1)["tried"] and rec("honesty-check")["why"] == "ours" and "the builders" in page("honesty-check")


def test_it_acts_only_with_allowed_commands_one_at_a_time_and_rests_in_a_crisis(home):
    t = rx.table()
    assert all(r["do"] is None or tuple(r["do"]) in rx.ALLOWED for r in t["reflexes"])
    assert not any(w in " ".join(c) for c in rx.ALLOWED for w in ("rm", "restore", "protect", "key", "update", "rollback"))
    h = {j: [{"t": at(0), "code": 1, "tail": "No space left on device"}] for j in ("daily-backup", "code-mirror")}
    learn(h, 0)
    acts = []
    assert not go(h, 0.1, crisis=True, acts=acts)["tried"] and acts == []
    assert len(go(h, 0.2, acts=acts)["tried"]) == 1 and acts == [["storage", "--auto"]]
    rx.off_path().write_text("off")
    assert not go(h, 0.3, acts=acts)["tried"]


def test_a_reminder_or_an_update_is_never_run_twice():
    assert rx.may("regwatch") and not any(rx.may(j) for j in ("nightly-update", "progress", "morning-brief", "autopilot-drill", "no-such-job"))


def test_a_page_a_person_wrote_in_is_left_alone(home):
    h = {"regwatch": [{"t": at(0), "code": 1, "tail": "timed out"}]}
    learn(h, 0)
    f = pathlib.Path(rec()["postmortem"])
    f.write_text(f.read_text().replace("## What happened\n", "## What happened\nI pulled the plug.\n"))
    go(h, 0.1)
    assert "I pulled the plug." in f.read_text() and rx.MARK not in f.read_text()


def test_a_report_that_crashed_is_noticed_and_one_that_found_something_is_not(home):
    learn({"morning-brief": [{"t": at(0), "code": 28}], "weekly-posture": [{"t": at(0), "code": 1}]}, 0)
    assert list(json.loads(rx.seen_path().read_text())) == ["morning-brief"]


@pytest.mark.parametrize("a_day", [1, 20])
def test_backups_grow_old_even_when_twenty_are_made_each_day(tmp_path, a_day):
    """Time really passes: each new copy is followed by the rule. Before, no copy ever became a week old."""
    have, most = [], 0
    for n in range(150 * a_day):
        now = T0 + n * DAY / a_day
        have.append(tmp_path / time.strftime("securax-%Y%m%d-%H%M%S.tar.gz.gpg", time.localtime(now)))
        kept = rg.to_keep(have, 7, now=now)
        have = [f for f in have if f in kept]
        most = max(most, len(have))
        ages = [(now - rg.when(f)) / DAY for f in have]
        if n >= 100 * a_day:
            assert max(ages) >= 60 and any(6 <= a <= 21 for a in ages) and any(20 <= a <= 45 for a in ages), (n, sorted(ages))
            assert any(0.5 <= a <= 2 for a in ages), "yesterday is there"
    assert most <= 7 + 7 + 5 + 3


def test_a_replaced_image_becomes_old_although_each_update_dates_it_again(tmp_path):
    p = tmp_path / "seen.json"
    for d in range(4):
        out = storage.first_seen({"sha256:new": T0 + d * DAY, "sha256:odd": None}, path=p, now=T0 + d * DAY)
    assert out == {"sha256:new": T0, "sha256:odd": None}
    old = [{"ID": "sha256:old", "Repository": "x/y", "Tag": "1"}]
    assert storage.replaced(old, {"sha256:new": "x/y"}, out, T0 + 3 * DAY) == ["x/y:1"]


def test_one_bad_morning_of_a_feed_is_weather_and_three_days_are_not():
    src = {"feeds": [{"id": "a"}, {"id": "b"}]}
    assert regwatch.gone_quiet(src, {"last_fetch": "2027-01-05", "last_ok": {"a": "2027-01-05", "b": "2027-01-03"}}) == []
    assert regwatch.gone_quiet(src, {"last_fetch": "2027-01-06", "last_ok": {"a": "2027-01-06", "b": "2027-01-03"}}) == ["b"]
    st = {"last_fetch": "2027-01-01", "last_ok": {"a": "2027-01-01"}}
    assert regwatch.gone_quiet(src, st) == []
    st["last_fetch"] = "2027-01-04"
    st["last_ok"]["a"] = "2027-01-04"
    assert regwatch.gone_quiet(src, st) == ["b"], "one that never answered is noticed too"


def test_what_was_said_while_no_phone_listened_waits_and_only_the_newest_three(tmp_path, monkeypatch):
    box, sent = [], []
    monkeypatch.setattr(notify, "_dlq_load", lambda path=None: [dict(x) for x in box])
    monkeypatch.setattr(notify, "_dlq_save", lambda items, path=None: box.__setitem__(slice(None), items))
    monkeypatch.setattr(notify, "channels", lambda: [])
    assert [notify.deliver(f"m{n}") for n in range(5)] == [2] * 5 and [x["text"] for x in box] == ["m2", "m3", "m4"]
    monkeypatch.setattr(notify, "channels", lambda: [("push", "estate-sync")])
    monkeypatch.setattr(notify, "_send_one", lambda kind, url, text, title, priority: sent.append(text))
    assert notify.deliver("now") == 0 and len(sent) == 4 and sent[-1] == "now" and box == []


def test_it_runs_each_hour_after_the_learning():
    j = {x["id"]: x for x in json.loads((ROOT / "routines/jobs.json").read_text("utf-8"))}
    assert j["reflex"]["enabled"] and j["reflex"]["command"] == ["./securax", "reflex", "run"]
    assert int(j["reflex"]["cron"].split()[0]) > int(j["autopilot-learn"]["cron"].split()[0])


def test_what_needed_a_change_is_asked_again_once_when_an_update_comes(home):
    h = {"rollback-check": [{"t": at(0), "code": 1, "tail": "its data backup is gone"}]}
    learn(h, 0)
    runs = []

    def go_at(d, head, code):
        def rerun(job):
            runs.append(d)
            h[job].append({"t": at(d), "code": code})
            return code, ""
        return rx.run(now=T0 + d * DAY, history=h, act=lambda c: 0, rerun=rerun, say=lambda *_: None, crisis=lambda: False, head=lambda: head)
    for d, head, code in ((0.1, "a", 1), (0.2, "a", 1), (0.3, "b", 1), (0.4, "b", 1), (0.5, "", 1), (0.6, "c", 0)):
        go_at(d, head, code)
    assert runs == [0.3, 0.6] and not rec("rollback-check")["open"] and rec("rollback-check")["healed"] == "by a change"


def test_a_source_of_the_daily_watch_that_stays_silent_is_said(tmp_path, monkeypatch, capsys):
    import giants
    monkeypatch.setattr(giants, "STATE", tmp_path / "w.json")
    monkeypatch.setattr(giants, "fetch", lambda cfg, state: ([], []))
    ids = [f["id"] for f in giants.load(giants.FEEDS)["feeds"]]
    for quiet, code in (("2027-01-09", 0), ("2027-01-02", 1)):
        regwatch.save_state({"last_fetch": "2027-01-10", "last_ok": {i: "2027-01-10" for i in ids} | {"fda-recalls": quiet}}, tmp_path / "w.json")
        assert giants.main(["watch"]) == code
    assert "fda-recalls" in capsys.readouterr().out
