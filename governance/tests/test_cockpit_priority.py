"""The cockpit's advice order: the most severe item comes first, so "next 3" is the real next 3."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import cockpit  # noqa: E402


def _m(label, status, importance, urgent=True):
    return {"label": label, "value": "x", "status": status, "why": "", "action": "do it", "cmd": "", "urgent": urgent, "importance": importance}


def test_red_beats_amber_and_importance_breaks_ties():
    metrics = [_m("amber-low", "amber", 3), _m("red-mid", "red", 2), _m("red-high", "red", 3)]
    q = cockpit.eisenhower(metrics, [])
    assert [i["title"].split(":")[0] for i in q["do"]] == ["red-high", "red-mid", "amber-low"]


def test_vital_signs_lead_schedule_and_high_backlog_beats_medium():
    bl = [{"title": "medium gap", "theme": "t", "src": "s", "id": "1", "next": "n", "priority": "medium"},
          {"title": "high gap", "theme": "t", "src": "s", "id": "2", "next": "n", "priority": "high"}]
    q = cockpit.eisenhower([_m("live", "amber", 3, urgent=False)], bl)
    assert [i["title"].split(":")[0] for i in q["schedule"]] == ["live", "high gap", "medium gap"]


def test_same_gap_from_two_maps_is_listed_once_and_no_internal_keys_leak():
    bl = [{"title": "same gap", "theme": "a", "src": "rbi", "id": "1", "next": "n", "priority": "high"},
          {"title": "same gap", "theme": "b", "src": "sebi", "id": "9", "next": "n", "priority": "high"}]
    q = cockpit.eisenhower([], bl)
    assert len(q["schedule"]) == 1
    assert all("_rank" not in it for v in q.values() for it in v)


def test_the_page_renders_when_the_gateway_reports_allowance_callers(monkeypatch):
    # Regression: the allowance lamp's loop variable once shadowed render()'s config object, so the cockpit crashed
    # exactly when the gateway was up and had callers (CI caught it on a real estate; a laptop without callers never did).
    import io
    import json as _json
    import urllib.request

    real = urllib.request.urlopen

    def fake(url, *a, **k):
        u = url if isinstance(url, str) else url.full_url
        if u.endswith("/v1/budget"):
            body = {"warn_at": 0.8, "callers": [{"caller": "abc123def456", "day_used": 9, "day_limit": 10, "month_used": 9, "month_limit": 100}]}
            return io.BytesIO(_json.dumps(body).encode())
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", fake)
    html, data, _c = cockpit.build(fast=True)
    assert "AI allowance used up or near it" in html and data["profile"] is not None
    monkeypatch.setattr(urllib.request, "urlopen", real)


def test_a_provider_near_its_rupee_cap_lights_a_spend_line(monkeypatch):
    # The spend line sits next to the allowance lamp: lit only at 80% of a provider's monthly rupee cap.
    import io
    import json as _json
    import urllib.request

    def fake(url, *a, **k):
        u = url if isinstance(url, str) else url.full_url
        if u.endswith("/v1/spend"):
            body = {"month": "2026-11", "inr_per_usd": 95,
                    "providers": {"gemini": {"inr": 900, "cap_inr": 1000, "share": 0.9},
                                  "anthropic": {"inr": 100, "cap_inr": 1000, "share": 0.1}}}
            return io.BytesIO(_json.dumps(body).encode())
        if u.endswith("/v1/budget"):
            return io.BytesIO(b'{"warn_at": 0.8, "callers": []}')
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", fake)
    html, _d, _c = cockpit.build(fast=True)
    assert "AI spend: gemini at 90% of Rs 1,000 this month</span>" in html      # the lamp says it; its command is in the one list
    assert "<code>./securax ai spend</code>" in html
    assert "AI spend: anthropic" not in html


def test_the_page_is_a_dark_cockpit(monkeypatch):    # One master lamp, one action up front (the rest under Later), instruments up front, and every detail folded away.
    import re
    import urllib.request

    def offline(*a, **k):
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", offline)
    html, _d, _c = cockpit.build(fast=True)
    head = html.split("class='inst'", 1)[0]
    shown = re.sub(r"<details class='later'>.*?</details>", "", head, flags=re.S)
    assert head.count("class='master") == 1 and shown.count("<li") <= 1
    assert "<details class='card panel' id='govern'>" in html and "<details class='card panel' id='systems'>" in html
    assert "<details open class='card panel'" not in html and "<script" not in html
    bare = html.lower().replace("http://www.w3.org", "")
    assert "http://" not in bare and "https://" not in bare          # the cockpit names no external URL (sandbox cockpit_page)
    assert "gap backlog" not in head and "Implement" not in head     # builders' backlog stays in Mission planning, never in "do next"


def test_three_red_vital_signs_render_one_do_next_item_and_later_2(monkeypatch):
    # The one-open-action rule: exactly one "Do next" item in view, the rest folded under "Later (N)".
    import urllib.request

    def offline(*a, **k):
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", offline)
    reds = [{"id": f"red{i}", "label": f"Thing {i}", "kind": "KPI", "area": "Run", "value": "broken", "status": "red",
             "why": "why", "action": f"Fix {i}", "cmd": f"./securax fix {i}", "urgent": True, "importance": 3, "trend": ""}
            for i in range(3)]
    monkeypatch.setattr(cockpit.Collector, "run", lambda self: (setattr(self, "metrics", reds), setattr(self, "facts", {"coverage": {}})))
    monkeypatch.setattr(cockpit, "_estate_lamps", lambda *a: (0, [], [], None, []))    # no lit annunciator adds its command to the list
    monkeypatch.setattr(cockpit, "_crown_state", lambda static: ([], []))
    html, _d, _c = cockpit.build(fast=True)
    head = html.split("class='inst'", 1)[0]
    do = head.split("<ol class='do'>", 1)[1].split("</ol>", 1)[0]
    assert do.count("<li") == 1
    assert "Thing 0: broken" in do and "Thing 1: broken" not in do   # the one in view is the first (most severe), not a later one
    assert "Later (2)</summary>" in head and head.count("<details class='later'>") == 1


def _item(title, action="act", cmd=""):
    return {"title": title, "action": action, "cmd": cmd}


def test_do_next_folds_everything_after_the_first_under_later_capped_at_12():
    # The one-open-action rule at the unit level: one "Do next" item, the rest (at most 12) folded under "Later (N)".
    out = cockpit.do_next([_item(f"t{i}") for i in range(14)])
    assert out.count("<li") == 13                                   # 1 do next + 12 later
    assert "<summary>Later (12)</summary>" in out and out.count("<details class='later'>") == 1
    assert out.split("<ol class='do'>", 1)[1].startswith("<li><b>t0</b>")   # the first (most severe) is the one in view
    assert "<li><b>t13</b>" not in out                              # the 14th is beyond the cap


def test_do_next_returns_nothing_when_there_is_nothing_to_do():
    assert cockpit.do_next([]) == ""


def test_do_next_truncates_a_long_action_to_80_chars():
    out = cockpit.do_next([_item("t", action="A" * 90)])
    assert "A" * 79 + "…" in out and "A" * 80 + "…" not in out


def test_an_instrument_shows_its_reading_whole_and_its_detail_small():
    m = {"id": "disk", "label": "Disk", "value": "2.7% free (7.2 GB)", "status": "red", "why": "w"}
    out = cockpit.instrument(m)
    assert "<b>2.7% free</b>" in out and "<span class='note'>7.2 GB</span>" in out and "…" not in out
    assert "<span class='note'>" not in cockpit.instrument({**m, "value": "none yet"})


def _served_metric(monkeypatch, body):
    # The "Which model answered" metric (doc 83): unknown when the gateway is off, amber when over 20% fell to a weak rung.
    import io
    import json as _json
    import urllib.request

    def fake(url, *a, **k):
        u = url if isinstance(url, str) else url.full_url
        if body is not None and u.endswith("/v1/served"):
            return io.BytesIO(_json.dumps(body).encode())
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", fake)
    col = cockpit.Collector({}, 0.0, "personal", {})
    col.c_served()
    (m,) = [x for x in col.metrics if x["id"] == "served"]
    assert m["label"] == "Which model answered" and not m["urgent"] and m["importance"] == 2
    return m


def test_served_metric_is_unknown_when_the_gateway_is_off(monkeypatch):
    m = _served_metric(monkeypatch, None)
    assert m["status"] == "unknown" and m["value"] == "gateway off"


def test_served_metric_is_amber_when_a_weak_fallback_answered_too_often(monkeypatch):
    m = _served_metric(monkeypatch, {"window_h": 24, "calls": 20, "weak_share": 0.35, "by_served": [
        {"served": "gemini/gemini-2.5-flash", "calls": 13, "weak": False}, {"served": "ollama/qwen2.5:0.5b", "calls": 7, "weak": True}]})
    assert m["status"] == "amber" and m["value"] == "35% on a weaker fallback (top: qwen2.5:0.5b)"
    assert m["action"] == "See why the strong model was skipped" and m["cmd"] == "./securax providers list"


def test_served_metric_is_green_when_the_strong_model_answered(monkeypatch):
    m = _served_metric(monkeypatch, {"window_h": 24, "calls": 10, "weak_share": 0.1, "by_served": [
        {"served": "gemini/gemini-2.5-flash", "calls": 9, "weak": False}, {"served": "ollama/qwen2.5:0.5b", "calls": 1, "weak": True}]})
    assert m["status"] == "green" and m["value"] == "strong model on 9 calls"


def _anomaly_metric(monkeypatch, body, now=1_800_000_000.0):
    # "Unusual AI key use" (doc 92): unknown when the gateway is off, red when a caller behaved unlike itself in the last day.
    import io
    import json as _json
    import urllib.request

    def fake(url, *a, **k):
        u = url if isinstance(url, str) else url.full_url
        if body is not None and u.endswith("/v1/anomalies"):
            assert k.get("timeout") == 3
            return io.BytesIO(_json.dumps(body).encode())
        raise OSError("offline in tests")
    monkeypatch.setattr(urllib.request, "urlopen", fake)
    col = cockpit.Collector({}, 0.0, "personal", {})
    col.c_anomalies(now=now)
    (m,) = [x for x in col.metrics if x["id"] == "anomalies"]
    assert m["label"] == "Unusual AI key use" and m["importance"] == 3
    assert "://" not in " ".join(str(v) for v in m.values()), "the cockpit names no external URL"
    return m


def _ts(t):
    import time as _t
    return _t.strftime("%Y-%m-%dT%H:%M:%SZ", _t.gmtime(t))


def test_anomaly_metric_is_unknown_when_the_gateway_is_off(monkeypatch):
    m = _anomaly_metric(monkeypatch, None)
    assert m["status"] == "unknown" and m["value"] == "gateway off" and not m["urgent"]


def test_anomaly_metric_is_green_when_nothing_recent(monkeypatch):
    now = 1_800_000_000.0
    m = _anomaly_metric(monkeypatch, {"anomalies": [{"ts": _ts(now - 30 * 3600), "caller": "key:webui", "kind": "burst", "detail": "old"}]})
    assert m["status"] == "green" and m["value"] == "no unusual use" and not m["urgent"]


def test_a_behavioural_anomaly_is_red_and_urgent(monkeypatch):
    now = 1_800_000_000.0
    m = _anomaly_metric(monkeypatch, {"anomalies": [
        {"ts": _ts(now - 60), "caller": "key:webui", "kind": "new_model", "detail": "asked for opencodego/deepseek, never used before"},   # benign (a new provider): must NOT count
        {"ts": _ts(now - 3600), "caller": "key:webui", "kind": "burst", "detail": "99 requests, seen from https://evil.example"},
        {"ts": _ts(now - 40 * 3600), "caller": "key:old", "kind": "odd_hour", "detail": "old"}]})
    assert m["status"] == "red" and m["urgent"] and m["value"] == "1 in 24 h, latest: key:webui burst"
    assert m["action"] == "Check who used the key; revoke it if it was not you" and m["cmd"] == "./securax gateway-auth key list"
    assert "anomalies" not in cockpit.PRIMARY


def test_a_new_model_alone_is_not_flagged_as_a_stolen_key(monkeypatch):
    now = 1_800_000_000.0
    m = _anomaly_metric(monkeypatch, {"anomalies": [
        {"ts": _ts(now - 60), "caller": "key:webui", "kind": "new_model", "detail": "asked for opencodego/deepseek-v4, never used before"}]})
    assert m["status"] == "green" and not m["urgent"], "adding a provider or the ladder trying a new model is normal, not a stolen key"
