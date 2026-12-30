"""One model with a daily purse of its own (app/spend.py DAILY; owner 2026-12-30: the council may use the paid AI, Rs 5 a day). The gateway holds the
limit, not the page: no yes means never, several at once cannot pass it together, a restart keeps the count and a new day starts at zero."""
import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def g(monkeypatch, tmp_path):
    from app import main, spend
    monkeypatch.setattr(spend, "STATE", tmp_path / "spend.json")
    spend.reset()
    monkeypatch.setenv("PEOPLE_PAID_RUPEES", "5")
    seen = []

    async def up(body):
        seen.append(body)
        return {"id": "x", "model": "openrouter/deepseek/deepseek-v4.1-flash", "usage": {"prompt_tokens": 900, "completion_tokens": 200, "total_tokens": 1100}, "_cost_usd": g_cost[0],
                "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", "content": "{\"say\": \"All right.\"}"}}]}
    g_cost = [0.0002]
    monkeypatch.setattr(main, "_call_upstream", up)
    yield TestClient(main.app), spend, seen, g_cost
    spend.reset()


def ask(c, **more):
    return c.post("/v1/chat/completions", json={"model": "people", "messages": [{"role": "user", "content": "Should I?"}], **more})


def test_what_it_really_cost_is_what_counts(g):
    c, spend, seen, _ = g
    assert ask(c).status_code == 200 and spend.day_spent("people") == pytest.approx(0.0002 * spend.inr_per_usd())
    assert seen[0]["max_tokens"] <= 2000


def test_at_the_limit_nothing_is_sent(g):
    c, spend, seen, cost = g
    cost[0] = 0.02                                                                   # Rs 1.90 each
    codes = [ask(c).status_code for _ in range(5)]
    assert codes[:3] == [200, 200, 200] and codes[-1] == 402 and len(seen) == codes.count(200) and spend.day_spent("people") <= 5 + 1.9
    r = ask(c)
    assert r.json()["error"]["type"] == "day_limit" and "midnight" in r.json()["error"]["message"]


@pytest.mark.parametrize("word", ["", "0", "nan", "inf", "-5", "five", "5000"])
def test_without_a_sane_yes_it_never_asks(g, monkeypatch, word):
    c, _, seen, _ = g
    monkeypatch.setenv("PEOPLE_PAID_RUPEES", word)
    assert ask(c).status_code == 402 and not seen


def test_a_question_cannot_be_made_bigger_than_its_share(g):
    c, _, seen, _ = g
    assert ask(c, max_tokens=900000, n=9).status_code == 200 and seen[-1]["max_tokens"] == 2000 and seen[-1]["n"] == 1
    assert ask(c, max_tokens="lots").status_code in (200, 400, 422)
    n = len(seen)
    assert c.post("/v1/chat/completions", json={"model": "people", "messages": [{"role": "user", "content": "word " * 6000}]}).status_code in (400, 402, 413) and len(seen) == n


def test_set_aside_first_so_many_at_once_cannot_pass_it(g):
    _, spend, _, _ = g
    assert sum(spend.reserve("people") for _ in range(20)) == 8                       # 8 x 0.6 = 4.8


def test_a_restart_keeps_the_day_and_a_new_day_is_empty(g, monkeypatch):
    _, spend, _, _ = g
    spend.reserve("people")
    spend._led.update({"day": "", "today": {}})
    spend.load(spend.STATE)
    assert spend.day_spent("people") == pytest.approx(0.6)
    now = spend.time.time()
    monkeypatch.setattr(spend.time, "time", lambda: now + 90000)
    assert spend.day_spent("people") == 0


def test_other_models_have_no_purse(g):
    c, spend, _, _ = g
    assert c.post("/v1/chat/completions", json={"model": "bank-assistant", "messages": [{"role": "user", "content": "hi"}]}).status_code == 200 and spend.day_spent("people") == 0
