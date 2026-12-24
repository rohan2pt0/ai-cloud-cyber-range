"""No self-approval (threat gw-e2): a risky tool call is signed off by a HUMAN identity that did not ask for it. A service
key never satisfies an approval, a requester cannot approve its own call, and a refusal leaves the call pending."""
import base64
import hashlib
import hmac
import json
import time

import pytest
from app import identity as idn
from fastapi.testclient import TestClient

SECRET = "test-hs256-secret-not-real"
TOOL_CALL = [{"id": "t1", "type": "function", "function": {"name": "wire_transfer", "arguments": '{"to":"X","amt":1}'}}]
PAY = {"type": "payment.send", "payload": {"payee_id": "test-payee", "amount": 5, "currency": "INR"}, "confidence": 0.99}


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _human(sub: str, roles=("admin",)) -> dict:
    head = _b64(json.dumps({"alg": "HS256"}).encode())
    body = _b64(json.dumps({"sub": sub, "exp": time.time() + 600, "roles": list(roles), "amr": ["pwd", "otp"]}).encode())
    sig = _b64(hmac.new(SECRET.encode(), f"{head}.{body}".encode(), hashlib.sha256).digest())
    return {"Authorization": f"Bearer {head}.{body}.{sig}"}


SERVICE = {"Authorization": "Bearer sk-agent"}


@pytest.fixture
def m(monkeypatch):
    import app.main as main
    main.approvals.reset()
    cfg = idn.Config(mode="required", algs=frozenset({"HS256"}), hs256_secret=SECRET,
                     api_keys=[{"id": "agent", "sha256": idn.hash_key("sk-agent"), "roles": ["service"]}])
    monkeypatch.setattr(main, "AUTH", idn.Authenticator(cfg))

    async def fake_upstream(payload):
        return {"model": "bank-assistant", "choices": [{"message": {"role": "assistant", "content": "",
                "tool_calls": json.loads(json.dumps(TOOL_CALL))}, "finish_reason": "tool_calls"}], "usage": {}}
    monkeypatch.setattr(main, "_call_upstream", fake_upstream)
    yield main
    main.approvals.reset()


def _request_call(c, headers) -> str:
    r = c.post("/v1/chat/completions", headers=headers,
               json={"model": "bank-assistant", "messages": [{"role": "user", "content": "move funds"}]})
    assert r.status_code == 200 and not r.json()["choices"][0]["message"].get("tool_calls")
    return _pending_ids(c)[0]


def _pending_ids(c) -> list[str]:
    import app.approvals as ap
    return [p["id"] for p in ap.pending()]


def _approve(c, pid, headers):
    return c.post(f"/v1/approvals/{pid}/approve", headers=headers)


def test_a_service_key_cannot_approve_its_own_call_and_a_human_can(m):
    c = TestClient(m.app)
    pid = _request_call(c, SERVICE)
    r = _approve(c, pid, SERVICE)
    assert r.status_code == 403
    assert _pending_ids(c) == [pid]                                     # still waiting
    assert m.approvals.consume("wire_transfer", TOOL_CALL[0]["function"]["arguments"]) is False
    assert _approve(c, pid, _human("asha")).status_code == 200          # a different, human identity
    assert m.approvals.consume("wire_transfer", TOOL_CALL[0]["function"]["arguments"]) is True


def test_a_service_key_cannot_approve_an_action_it_proposed(m):
    c = TestClient(m.app)
    r = c.post("/v1/actions/propose", json=PAY, headers=SERVICE)
    assert r.status_code == 202
    pid = r.json()["approval_id"]
    assert _approve(c, pid, SERVICE).status_code == 403
    assert _pending_ids(c) == [pid]
    assert _approve(c, pid, _human("asha")).status_code == 200


@pytest.mark.parametrize("path", ["chat", "action"])
def test_a_human_cannot_approve_the_call_they_requested(m, path):
    c = TestClient(m.app)
    if path == "chat":
        pid = _request_call(c, _human("ravi"))
    else:
        pid = c.post("/v1/actions/propose", json=PAY, headers=_human("ravi")).json()["approval_id"]
    assert _approve(c, pid, _human("ravi")).status_code == 403
    assert _pending_ids(c) == [pid]
    assert _approve(c, pid, _human("asha")).status_code == 200


def test_everyone_who_asked_for_the_same_call_is_barred(m):
    c = TestClient(m.app)
    pid = _request_call(c, SERVICE)
    assert _request_call(c, _human("ravi")) == pid
    assert _approve(c, pid, _human("ravi")).status_code == 403
    assert _approve(c, pid, _human("asha")).status_code == 200


def test_a_token_in_the_service_role_is_not_a_human(m):
    c = TestClient(m.app)
    pid = _request_call(c, SERVICE)
    assert _approve(c, pid, _human("bot", roles=("service",))).status_code == 403
    assert _pending_ids(c) == [pid]


def test_dropping_the_key_does_not_help_when_sign_in_is_optional(m):
    m.AUTH.cfg.mode = "optional"

    async def loopback(scope, receive, send):
        await m.app({**scope, "client": ("127.0.0.1", 0)} if scope["type"] == "http" else scope, receive, send)
    c = TestClient(loopback)
    pid = _request_call(c, SERVICE)
    assert _approve(c, pid, {}).status_code == 403
    assert _pending_ids(c) == [pid]


@pytest.mark.parametrize("path", ["chat", "action"])
def test_nobody_approves_their_own_call_with_auth_off(m, path):
    m.AUTH.cfg.mode = "off"
    c = TestClient(m.app)
    if path == "chat":
        pid = _request_call(c, _human("ravi"))
    else:
        pid = c.post("/v1/actions/propose", json=PAY, headers=_human("ravi")).json()["approval_id"]
    assert _approve(c, pid, _human("ravi")).status_code == 403
    assert _pending_ids(c) == [pid]
    assert _approve(c, pid, _human("asha")).status_code == 200


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Bearer not-a-known-key"}])
def test_an_unidentified_requester_means_nobody_can_approve(m, headers):
    m.AUTH.cfg.mode = "off"
    c = TestClient(m.app)
    for _ in range(m.AUTH.cfg.max_failures + 1):                # a dummy laptop key is never counted towards a lockout
        pid = _request_call(c, headers)
    r = _approve(c, pid, _human("asha"))
    assert r.status_code == 403 and "not identified" in r.json()["detail"]["error"]["message"]
    assert _pending_ids(c) == [pid]
