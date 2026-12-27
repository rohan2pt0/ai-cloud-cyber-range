"""A ticket's place binds even when the estate has set no residency rules (review of the X-Ticket-Where slice, 2026-12-27).
Off is the default everywhere, so a request that said "local" was still sent to a cloud model."""
import pytest
from app import main as m
from app import residency as rs
from app.guardrails import inspect_input
from fastapi.testclient import TestClient


def off(action="reroute", **data):
    return rs.Policy(mode="off", action=action, data={**rs.DEFAULT_POLICY, **data})


def test_with_residency_off_a_local_ticket_still_stays_local():
    d = off().decide("bank-assistant", [], where="local")
    assert (d.action, d.model) == ("rerouted", "bank-assistant-local") and d.audit()["where"] == "local"
    assert off("block").decide("bank-assistant", [], where="local").action == "blocked"
    assert off(reroute_to=[]).decide("bank-assistant", [], where="in").action == "blocked"
    assert off().decide("bank-assistant-local", [], where="local").action == "allow"


@pytest.mark.parametrize("where", [None, "any"])
def test_with_residency_off_and_no_place_nothing_changes(where):
    d = off().decide("bank-assistant", inspect_input("PAN ABCPE1234F", 1000).findings, where=where)
    assert (d.action, d.model) == ("allow", "bank-assistant") and off().detector_allowed("", "model-armor", where)


def test_with_residency_off_a_local_ticket_reaches_no_cloud_detector():
    assert not off().detector_allowed("", "model-armor", "local")
    assert not off().detector_allowed("public", "model-armor", "nonsense")


def test_the_gateway_reroutes_and_says_so(monkeypatch):
    monkeypatch.setattr(m, "RES", off())
    r = TestClient(m.app).post("/v1/chat/completions", json={"model": "bank-assistant", "messages": [{"role": "user", "content": "hello"}]},
                               headers={"X-Ticket-Where": "local"})
    assert r.status_code == 200 and r.json()["model"] == "bank-assistant-local"


def test_a_scan_is_not_refused_only_because_of_what_it_found(monkeypatch):
    """The scan endpoint sends nothing to a model: it withholds the cloud detectors and still reports its findings."""
    seen = []

    async def spy(text, direction, allow=None):
        seen.append(allow("model-armor"))
        return []
    monkeypatch.setattr(m, "run_detectors", spy)
    monkeypatch.setattr(m, "RES", rs.Policy(mode="enforce", action="block"))
    r = TestClient(m.app).post("/v1/guardrails/inspect", json={"text": "my PAN is ABCPE1234F"})
    assert r.status_code == 200 and r.json()["findings"] and seen == [False]
