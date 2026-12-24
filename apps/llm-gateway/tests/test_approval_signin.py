"""Approving needs a person's sign-in token by DEFAULT (AUTH_MODE left as it ships): being on the box is not enough, and
neither a service key nor an auditor token can approve."""
import base64
import hashlib
import hmac
import json
import time

import pytest
from app import identity as idn
from fastapi.testclient import TestClient

SECRET = "test-hs256-secret-not-real"
SERVICE = {"Authorization": "Bearer sk-agent"}


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _human(sub: str, roles=("admin",)) -> dict:
    head = _b64(json.dumps({"alg": "HS256"}).encode())
    body = _b64(json.dumps({"sub": sub, "exp": time.time() + 600, "roles": list(roles), "amr": ["pwd", "otp"]}).encode())
    sig = _b64(hmac.new(SECRET.encode(), f"{head}.{body}".encode(), hashlib.sha256).digest())
    return {"Authorization": f"Bearer {head}.{body}.{sig}"}


class _Loopback:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            scope = {**scope, "client": ("127.0.0.1", 0)}
        await self.app(scope, receive, send)


@pytest.fixture
def m(monkeypatch):
    import app.main as main
    main.approvals.reset()
    cfg = idn.Config(algs=frozenset({"HS256"}), hs256_secret=SECRET,          # mode: whatever the default is
                     api_keys=[{"id": "agent", "sha256": idn.hash_key("sk-agent"), "roles": ["service"]}])
    monkeypatch.setattr(main, "AUTH", idn.Authenticator(cfg))
    yield main
    main.approvals.reset()


@pytest.mark.parametrize("headers", [{}, SERVICE, _human("asha", roles=("auditor",)),
                                     _human("asha", roles=("auditor", "admin"))])
def test_only_a_person_signed_in_may_approve_by_default(m, headers):
    c = TestClient(_Loopback(m.app))
    pid = m.approvals.record_pending("wire_transfer", '{"amt":1}')
    r = c.post(f"/v1/approvals/{pid}/approve", headers=headers)
    assert r.status_code == 403
    assert [p["id"] for p in m.approvals.pending()] == [pid]
    assert c.post(f"/v1/approvals/{pid}/approve", headers=_human("ravi")).status_code == 200


def test_with_no_sign_in_set_up_the_refusal_says_what_to_do(m, monkeypatch):
    monkeypatch.setattr(m, "AUTH", idn.Authenticator(idn.Config()))
    c = TestClient(_Loopback(m.app))
    pid = m.approvals.record_pending("wire_transfer", '{"amt":2}')
    r = c.post(f"/v1/approvals/{pid}/approve")
    assert r.status_code == 403
    assert "no sign-in is set up" in r.json()["detail"]["error"]["message"]
