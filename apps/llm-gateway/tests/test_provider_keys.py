"""Provider keys sealed at rest (doc 105 gap G9; threat model `provider-keys`). The start script tells the gateway how the keys
stand in PROVIDER_KEYS_STATE. Locked: the gateway still starts and answers health, but every model call fails closed with one
plain-words error and nothing goes upstream. Plain (keys still in .env during the move): calls work, with a visible warning."""
import app.main as m
from fastapi.testclient import TestClient

MSG = {"model": "bank-assistant", "messages": [{"role": "user", "content": "hello"}]}


def test_locked_store_fails_closed_with_plain_words(monkeypatch):
    monkeypatch.setenv("PROVIDER_KEYS_STATE", "locked")
    c = TestClient(m.app)
    assert c.get("/healthz").json()["provider_keys"] == "locked"          # the gateway still starts and says why
    r = c.post("/v1/chat/completions", json=MSG)
    assert r.status_code == 503
    err = r.json()["error"]
    assert err["type"] == "provider_keys_locked"
    assert "./securax keys" in err["message"] and "locked" in err["message"]


def test_plain_env_keys_work_with_a_visible_warning(monkeypatch):
    monkeypatch.setenv("PROVIDER_KEYS_STATE", "plain")
    c = TestClient(m.app)
    h = c.get("/healthz").json()
    assert h["provider_keys"] == "plain" and "./securax keys seal" in h["provider_keys_warning"]
    r = c.post("/v1/chat/completions", json=MSG)
    assert r.status_code == 200
    assert "./securax keys seal" in r.headers["X-Provider-Keys-Warning"]


def test_sealed_store_serves_without_warning(monkeypatch):
    monkeypatch.setenv("PROVIDER_KEYS_STATE", "sealed")
    c = TestClient(m.app)
    assert "provider_keys_warning" not in c.get("/healthz").json()
    r = c.post("/v1/chat/completions", json=MSG)
    assert r.status_code == 200 and "X-Provider-Keys-Warning" not in r.headers


def test_unknown_state_is_treated_as_unset(monkeypatch):
    monkeypatch.setenv("PROVIDER_KEYS_STATE", "rubbish")
    assert TestClient(m.app).get("/healthz").json()["provider_keys"] == "none"
