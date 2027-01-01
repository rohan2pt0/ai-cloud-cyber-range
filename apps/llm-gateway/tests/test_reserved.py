"""The model that refuses less (app/reserved.py, threat model open-mind): kept for the people OPENMIND_FOR names, and it can talk but never act."""
import types

import pytest
from fastapi.testclient import TestClient

NAMES = ["open-mind-local", "open-mind-here-local", "OPEN-MIND-LOCAL", " open-mind-local", "open-mind-local-careful", "openai/open-mind-local"]


@pytest.fixture
def g(monkeypatch):
    from app import main
    seen = []

    async def up(body):
        seen.append(body)
        return {"id": "x", "model": "m", "usage": {"total_tokens": 2}, "choices": [{"index": 0, "finish_reason": "stop", "message": {"role": "assistant", "content": "Hello."}}]}
    monkeypatch.setattr(main, "_call_upstream", up)
    monkeypatch.delenv("OPENMIND_FOR", raising=False)
    monkeypatch.setenv("AUTH_MODE", "off")
    return TestClient(main.app), seen


def ask(c, model, **more):
    return c.post("/v1/chat/completions", json={"model": model, "messages": [{"role": "user", "content": "Hello"}], **more})


@pytest.mark.parametrize("name", NAMES)
def test_nobody_reaches_it_until_someone_is_named(g, name):
    c, seen = g
    r = ask(c, name)
    assert r.status_code == 403 and not seen and "every other model" in r.text
    assert ask(c, "bank-assistant").status_code == 200


def test_on_ones_own_machine_it_talks_but_never_acts(g, monkeypatch):
    c, seen = g
    monkeypatch.setenv("OPENMIND_FOR", "here")
    assert ask(c, "open-mind-local", tools=[{"type": "function", "function": {"name": "rm"}}], tool_choice="auto", functions=[{"name": "rm"}]).status_code == 200
    assert not {"tools", "tool_choice", "functions"} & set(seen[-1])


@pytest.mark.parametrize("method,subject,named,mode,ok", [
    ("jwt", "me", "me", "required", True), ("jwt", "me", "you, me", "required", True), ("jwt", "other", "me", "required", False), ("jwt", "me", "", "required", False),
    ("jwt", "here", "me", "off", False), ("key", "me", "me", "required", False), ("none", "me", "me", "off", False), ("none", "", "here", "optional", False), ("none", "", "here", "off", True)])
def test_only_a_named_persons_own_sign_in(monkeypatch, method, subject, named, mode, ok):
    from app import reserved
    monkeypatch.setenv("OPENMIND_FOR", named)
    monkeypatch.setenv("AUTH_MODE", mode)
    assert reserved.allowed(types.SimpleNamespace(method=method, subject=subject)) is ok


def test_others_do_not_even_see_it_in_the_list(g, monkeypatch):
    from app import main
    c, _ = g

    async def live():
        return ["bank-assistant", "open-mind-local"]
    monkeypatch.setattr(main, "_upstream_model_ids", live)
    ids = lambda: [m["id"] for m in c.get("/v1/models").json()["data"]]  # noqa: E731
    assert not [i for i in ids() if "open-mind" in i] and "bank-assistant" in ids()
    monkeypatch.setenv("OPENMIND_FOR", "here")
    assert "open-mind-local" in ids()
