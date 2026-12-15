"""A refused caller is tied to its credential by a short fingerprint, never the key (queue soc-auth-refusal-alerts,
threat model refusal-alerts). The fingerprint is the one the gateway already logs for anonymous callers:
the first 12 hex characters of SHA-256 over the Authorization header."""
import hashlib
import json
import logging

import pytest
from app import identity as idn
from app import main as m
from app.main import app
from fastapi.testclient import TestClient

BODY = {"model": "m", "messages": [{"role": "user", "content": "hello"}]}


def fp(header: str) -> str:
    return hashlib.sha256(header.encode()).hexdigest()[:12]


def audit(caplog):
    return [json.loads(r.getMessage()) for r in caplog.records if r.name == "audit"]


@pytest.fixture
def client(monkeypatch):
    cfg = idn.Config(mode="required", api_keys=[{"id": "reader", "sha256": idn.hash_key("sk-reader-key"), "roles": ["user"]}])
    monkeypatch.setattr(m, "AUTH", idn.Authenticator(cfg))
    return TestClient(app)


def test_a_forged_key_is_refused_with_its_fingerprint_and_never_the_key(client, caplog):
    caplog.set_level(logging.INFO, logger="audit")
    r = client.post("/v1/chat/completions", json=BODY, headers={"Authorization": "Bearer forged-secret-value"})
    assert r.status_code == 401
    ev = [e for e in audit(caplog) if e.get("decision") == "auth_denied"]
    assert ev and ev[-1]["principal"] == fp("Bearer forged-secret-value") and "client_ip" in ev[-1]
    assert not any("forged-secret-value" in r.getMessage() for r in caplog.records)


def test_a_valid_key_beyond_its_role_is_refused_with_its_fingerprint(client, caplog):
    caplog.set_level(logging.INFO, logger="audit")
    r = client.get("/v1/budget", headers={"Authorization": "Bearer sk-reader-key"})
    assert r.status_code == 403
    ev = [e for e in audit(caplog) if e.get("decision") == "auth_denied"]
    assert ev and ev[-1]["reason"] == "forbidden" and ev[-1]["principal"] == fp("Bearer sk-reader-key")
    assert not any("sk-reader-key" in r.getMessage() for r in caplog.records)


def test_no_credential_means_no_fingerprint(client, caplog):
    caplog.set_level(logging.INFO, logger="audit")
    client.post("/v1/chat/completions", json=BODY)
    ev = [e for e in audit(caplog) if e.get("decision") == "auth_denied"]
    assert ev and "principal" not in ev[-1]


def test_a_cross_site_write_carries_the_fingerprint_of_the_credential_it_rode_on(caplog):
    caplog.set_level(logging.INFO, logger="audit")
    r = TestClient(app).post("/v1/guardrails/inspect", content='{"text": "hi"}',
                             headers={"Origin": "https://evil.example", "Authorization": "Bearer riding-key", "Content-Type": "text/plain"})
    assert r.status_code == 403
    ev = [e for e in audit(caplog) if e.get("decision") == "cross_site_refused"]
    assert ev and ev[-1]["principal"] == fp("Bearer riding-key")
    assert not any("riding-key" in r.getMessage() for r in caplog.records)
