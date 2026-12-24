"""A monthly rupee limit set by the person (queue spend-guard, doc 105 G16): a request whose estimated cost would pass it is
refused before anything is sent, in plain words with one next step."""
import json

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def chat(monkeypatch):
    import app.main as m
    monkeypatch.setenv("AI_PRICES_INR", json.dumps({"paid-model": [0, 120000]}))   # Rs 120 for 1,000 output tokens
    sent = []

    async def up(payload):
        sent.append(payload["model"])
        return {"id": "x", "object": "chat.completion", "model": payload["model"], "_cost_usd": 0.0,
                "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", "content": "ok"}}]}
    monkeypatch.setattr(m, "_call_upstream", up)

    def ask(max_tokens):
        return TestClient(m.app).post("/v1/chat/completions", json={
            "model": "paid-model", "max_tokens": max_tokens, "messages": [{"role": "user", "content": "hi"}]})
    ask.sent = sent
    return ask


def test_a_request_that_would_pass_the_limit_is_refused_in_plain_words(chat, monkeypatch):
    monkeypatch.setenv("AI_SPEND_LIMIT_INR", "100")
    r = chat(1000)                                                    # estimated at Rs 120
    assert r.status_code == 402 and chat.sent == []
    msg = r.json()["error"]["message"]
    assert "Rs 120" in msg and "monthly limit of Rs 100" in msg and "bank-assistant-local" in msg


def test_a_request_within_the_limit_passes(chat, monkeypatch):
    monkeypatch.setenv("AI_SPEND_LIMIT_INR", "100")
    assert chat(500).status_code == 200 and chat.sent == ["paid-model"]   # Rs 60


def test_what_is_already_spent_counts_towards_the_limit(chat, monkeypatch):
    from app import spend
    monkeypatch.setenv("AI_SPEND_LIMIT_INR", "100")
    spend.charge("gemini", 50)
    assert chat(500).status_code == 402 and chat.sent == []           # 50 + 60


def test_the_limit_is_the_persons_setting_with_a_safe_default(monkeypatch):
    from app import spend
    monkeypatch.delenv("AI_SPEND_LIMIT_INR", raising=False)
    assert spend.limit() == 3000.0
    monkeypatch.setenv("AI_SPEND_LIMIT_INR", "a lot")
    assert spend.limit() == 3000.0                                    # unreadable never means unlimited
    monkeypatch.setenv("AI_SPEND_LIMIT_INR", "250")
    assert spend.limit() == 250.0
