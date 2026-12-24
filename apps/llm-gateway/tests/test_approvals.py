"""Human-in-command tool-call approvals (doc 124): a require-approval tool is BLOCKED and recorded pending; a human grant
makes that EXACT (tool, args) pass exactly ONCE; a different argument, a second use, or an expired grant is blocked again;
three blocked calls in a row STOP and ask for a human. The grant endpoint is operator-only and audited. LLM06/ASI02."""
import base64
import hashlib
import hmac
import json
import logging
import time

import pytest
from app import approvals as ap
from app import guardrails as g
from app import identity as idn
from fastapi.testclient import TestClient


# ---------------------------------------------------------------- approvals store (pure logic)
def test_grant_makes_the_exact_call_pass_once_only():
    ap.reset()
    args = '{"to":"ACME","amt":100}'
    assert ap.consume("wire_transfer", args) is False          # nothing granted yet
    pid = ap.record_pending("wire_transfer", args)
    assert pid in {p["id"] for p in ap.pending()}
    ap.grant(pid, by="asha")
    assert ap.consume("wire_transfer", args) is True           # first use: allowed
    assert ap.consume("wire_transfer", args) is False          # single-use: second blocked


def test_a_different_argument_is_not_covered_and_expiry_is_enforced():
    ap.reset()
    ap.grant(ap.record_pending("send_email", '{"to":"a@b.c"}'))
    assert ap.consume("send_email", '{"to":"EVIL@x.y"}') is False     # args-scoped
    ap.reset()
    ap.grant(ap.record_pending("send_email", "{}", now=1000), now=1000)
    assert ap.consume("send_email", "{}", now=1000 + ap.TTL_SECONDS + 1) is False   # expired


def test_unknown_pending_id_cannot_be_granted():
    ap.reset()
    with pytest.raises(KeyError):
        ap.grant("ap_nope")


def test_refuse_removes_the_pending_call_and_no_grant_can_follow():
    ap.reset()
    pid = ap.record_pending("wire_transfer", '{"amt":7}')
    out = ap.refuse(pid, by="asha", now=1000)
    assert out["id"] == pid and out["tool"] == "wire_transfer" and out["by"] == "asha" and out["refused_at"] == 1000
    assert ap.pending() == []
    with pytest.raises(KeyError):
        ap.grant(pid)
    assert ap.consume("wire_transfer", '{"amt":7}') is False


def test_grant_uses_the_given_now_and_operator_and_only_unused_grants_time_out():
    ap.reset()
    pid = ap.record_pending("send_email", '{"to":"x"}', now=1000)
    g = ap.grant(pid, by="asha", now=1000)
    assert g["by"] == "asha" and g["expires"] == 1000 + ap.TTL_SECONDS
    assert ap.consume("send_email", '{"to":"x"}', now=1100) is True
    assert ap.sweep(now=1000 + ap.TTL_SECONDS + 1) == []     # a used grant does not count as an unused-grant timeout
    pid2 = ap.record_pending("send_email", '{"to":"y"}', now=1000)
    g2 = ap.grant(pid2, by="asha", now=1000)
    ev = ap.sweep(now=1000 + ap.TTL_SECONDS + 1)
    assert [e["kind"] for e in ev] == ["grant"] and ev[0]["approval_id"] == g2["id"]


# ---------------------------------------------------------------- guardrails integration
def _tc(name, args="{}"):
    return [{"id": "t1", "type": "function", "function": {"name": name, "arguments": args}}]


def test_inspect_blocks_and_records_pending_then_allows_after_grant():
    ap.reset()
    _, f1 = g.inspect_tool_calls(_tc("wire_transfer", '{"amt":5}'), approver=ap)
    assert any(x.rule == "TOOL-003-needs-approval" for x in f1)
    pend = ap.pending()
    assert pend and pend[0]["tool"] == "wire_transfer"
    ap.grant(pend[0]["id"])
    _, f2 = g.inspect_tool_calls(_tc("wire_transfer", '{"amt":5}'), approver=ap)
    assert any(x.rule == "TOOL-004-approved" for x in f2)
    assert not any(x.severity in g.BLOCKING for x in f2)       # the approved call is not withheld
    _, f3 = g.inspect_tool_calls(_tc("wire_transfer", '{"amt":5}'), approver=ap)
    assert any(x.rule == "TOOL-003-needs-approval" for x in f3)   # single-use: blocked again


def test_without_an_approver_a_require_approval_tool_still_blocks():
    ap.reset()
    _, f = g.inspect_tool_calls(_tc("wire_transfer"))
    assert any(x.rule == "TOOL-003-needs-approval" and x.severity in g.BLOCKING for x in f)
    assert not ap.pending()                                    # no approver → nothing recorded


# ---------------------------------------------------------------- the endpoints (operator-only, audited) and the chat loop
class _Loopback:
    """Set the ASGI client peer to loopback so the operator gate (loopback, or authenticated) is satisfied in tests
    (TestClient's default peer is not loopback; FastAPI's pinned Starlette has no client= option — LESSONS 2026-10-22)."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") == "http":
            scope = {**scope, "client": ("127.0.0.1", 0)}
        await self.app(scope, receive, send)


@pytest.fixture
def m():
    import app.main as main
    main.approvals.reset()
    return main


def _human(monkeypatch, main) -> dict:
    """Set up a sign-in (AUTH_MODE as it ships) and return the headers of a signed-in person."""
    secret = "test-hs256-secret-not-real"
    monkeypatch.setattr(main, "AUTH", idn.Authenticator(idn.Config(algs=frozenset({"HS256"}), hs256_secret=secret)))

    def b64(data: bytes) -> str:
        return base64.urlsafe_b64encode(data).rstrip(b"=").decode()
    head = b64(json.dumps({"alg": "HS256"}).encode())
    body = b64(json.dumps({"sub": "asha", "exp": time.time() + 600, "roles": ["admin"], "amr": ["pwd", "otp"]}).encode())
    sig = b64(hmac.new(secret.encode(), f"{head}.{body}".encode(), hashlib.sha256).digest())
    return {"Authorization": f"Bearer {head}.{body}.{sig}"}


def test_list_and_grant_endpoints_and_audit(m, caplog, monkeypatch):
    human = _human(monkeypatch, m)
    caplog.set_level(logging.INFO, logger="audit")
    c = TestClient(_Loopback(m.app))
    pid = m.approvals.record_pending("wire_transfer", '{"amt":9}')
    r = c.get("/v1/approvals")
    assert r.status_code == 200 and any(p["id"] == pid for p in r.json()["pending"])
    assert c.post(f"/v1/approvals/{pid}/approve").status_code == 403     # being on the box is not enough
    r = c.post(f"/v1/approvals/{pid}/approve", headers=human)
    assert r.status_code == 200 and r.json()["approved"]["tool"] == "wire_transfer"
    assert m.approvals.consume("wire_transfer", '{"amt":9}') is True      # the grant really landed
    lines = [json.loads(x.getMessage()) for x in caplog.records if x.name == "audit"]
    assert any(e.get("decision") == "tool_approval_granted" and e.get("approval_id") == pid for e in lines)
    assert c.post("/v1/approvals/ap_missing/approve", headers=human).status_code == 404


def test_refuse_endpoint_and_audit(m, caplog):
    caplog.set_level(logging.INFO, logger="audit")
    c = TestClient(_Loopback(m.app))
    pid = m.approvals.record_pending("wire_transfer", '{"amt":11}')
    r = c.post(f"/v1/approvals/{pid}/refuse")
    assert r.status_code == 200 and r.json()["refused"]["id"] == pid
    assert m.approvals.pending() == []
    assert c.post(f"/v1/approvals/{pid}/approve").status_code == 404
    assert c.post("/v1/approvals/ap_missing/refuse").status_code == 404
    lines = [json.loads(x.getMessage()) for x in caplog.records if x.name == "audit"]
    assert any(e.get("decision") == "tool_approval_refused" and e.get("approval_id") == pid for e in lines)


def test_expired_pending_and_grant_are_audited_on_the_next_list(m, caplog, monkeypatch):
    caplog.set_level(logging.INFO, logger="audit")
    c = TestClient(_Loopback(m.app))
    pending_id = m.approvals.record_pending("wire_transfer", '{"amt":1}', now=1000)
    granted_id = m.approvals.record_pending("send_email", '{"to":"a@b.c"}', now=1000)
    granted = m.approvals.grant(granted_id, now=1000)
    now = 1000 + max(m.approvals.TTL_SECONDS, m.approvals.PENDING_TTL_SECONDS) + 1
    monkeypatch.setattr(m.approvals.time, "time", lambda: now)
    r = c.get("/v1/approvals")
    assert r.status_code == 200 and r.json()["pending"] == []
    lines = [json.loads(x.getMessage()) for x in caplog.records if x.name == "audit"]
    expired = [e for e in lines if e.get("decision") == "tool_approval_expired"]
    assert {e.get("kind") for e in expired} == {"pending", "grant"}
    assert any(e.get("approval_id") == pending_id and e.get("kind") == "pending" for e in expired)
    assert any(e.get("approval_id") == granted["id"] and e.get("kind") == "grant" for e in expired)


def test_refuse_is_refused_to_an_anonymous_off_box_caller(m):
    c = TestClient(m.app)                                       # NOT loopback-wrapped: default peer is off-box
    pid = m.approvals.record_pending("wire_transfer", "{}")
    assert c.post(f"/v1/approvals/{pid}/refuse").status_code == 403
    assert c.get("/v1/approvals").status_code == 403


def test_grant_is_refused_to_an_anonymous_off_box_caller(m):
    c = TestClient(m.app)                                       # NOT loopback-wrapped: default peer is off-box
    pid = m.approvals.record_pending("wire_transfer", "{}")
    assert c.post(f"/v1/approvals/{pid}/approve").status_code == 403


def test_chat_withholds_a_transfer_until_approved_then_stops_after_three(m, monkeypatch):
    async def fake_upstream(payload):
        return {"model": "bank-assistant", "choices": [{"message": {"role": "assistant", "content": "",
                "tool_calls": _tc("wire_transfer", '{"to":"X","amt":1}')}, "finish_reason": "tool_calls"}], "usage": {}}
    monkeypatch.setattr(m, "_call_upstream", fake_upstream)
    c = TestClient(_Loopback(m.app))

    def once():
        return c.post("/v1/chat/completions", json={"model": "bank-assistant",
                      "messages": [{"role": "user", "content": "move funds"}]},
                      headers={"x-securax-conversation": "conv-A"})

    r1 = once()
    msg1 = r1.json()["choices"][0]["message"]["content"]
    assert "withheld" in msg1.lower() and not r1.json()["choices"][0]["message"].get("tool_calls")
    pend = m.approvals.pending()
    assert pend, "the blocked transfer should be recorded pending"
    # a second and third blocked call in the same conversation → stop and hand to a human
    once()
    r3 = once()
    assert "stopped" in r3.json()["choices"][0]["message"]["content"].lower()
