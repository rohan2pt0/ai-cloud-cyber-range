"""Store apps (doc 98): an Android or iOS app runs from its own origin, so the sync service answers it, and only it: only the
state and snapshot calls, never with cookies, and the device token is still required."""
import importlib

import pytest
from fastapi.testclient import TestClient

TOKEN = "device-token-for-tests"


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("SYNC_DB_PATH", str(tmp_path / "s.db"))
    monkeypatch.setenv("SYNC_TOKENS", TOKEN)
    monkeypatch.delenv("SYNC_APP_ORIGINS", raising=False)
    import syncsvc.main as m
    importlib.reload(m)
    with TestClient(m.app) as c:
        yield c


@pytest.mark.parametrize("origin", ["capacitor://localhost", "https://localhost"])
def test_the_app_origin_may_ask_and_read(client, origin):
    pre = client.options("/sync/state?user=me", headers={"Origin": origin, "Access-Control-Request-Method": "PUT"})
    assert pre.status_code == 204 and pre.headers["access-control-allow-origin"] == origin
    assert "authorization" in pre.headers["access-control-allow-headers"].lower()
    assert "access-control-allow-credentials" not in pre.headers
    put = client.put("/sync/state?user=me", headers={"Origin": origin, "Authorization": f"Bearer {TOKEN}"},
                     json={"payload": {"osk:vantage:profile": "{}"}, "meta": {"osk:vantage:profile": 1}})
    assert put.status_code == 200 and put.headers["access-control-allow-origin"] == origin


def test_the_token_is_still_required(client):
    r = client.get("/sync/state?user=me", headers={"Origin": "capacitor://localhost"})
    assert r.status_code in (401, 403)


def test_other_origins_and_other_paths_get_nothing(client):
    r = client.options("/sync/state?user=me", headers={"Origin": "https://evil.example.invalid", "Access-Control-Request-Method": "PUT"})
    assert "access-control-allow-origin" not in r.headers
    r = client.get("/sync/users", headers={"Origin": "capacitor://localhost", "Authorization": f"Bearer {TOKEN}"})
    assert "access-control-allow-origin" not in r.headers


def test_the_site_named_by_the_estate_may_sync_with_a_token_and_only_that(client, monkeypatch):
    import syncsvc.main as m
    site = "https://site.example.invalid"
    monkeypatch.setattr(m, "APP_ORIGINS", [*m.APP_ORIGINS, site])
    ok = client.get("/sync/state?user=me", headers={"Origin": site, "Authorization": f"Bearer {TOKEN}"})
    assert ok.headers["access-control-allow-origin"] == site
    assert client.get("/sync/state?user=me", headers={"Origin": site}).status_code == 401
    assert "access-control-allow-origin" not in client.get("/sync/whoami", headers={"Origin": site}).headers


def test_the_estate_names_the_product_site_and_no_wildcard():
    import pathlib
    root = pathlib.Path(__file__).resolve().parents[3]
    line = next(x for x in (root / "local/compose/docker-compose.yml").read_text().splitlines() if "SYNC_APP_ORIGINS:" in x)
    host = next(x.split("=", 1)[1].strip().strip('"') for x in (root / "brand.env").read_text().splitlines() if x.startswith("SECOND_HOST_URL="))
    assert "*" not in line and host.rstrip("/").split("/", 3)[2] in line


def test_a_phone_on_the_public_app_can_allow_alerts_with_its_token(client, monkeypatch):
    """2026-12-28: "Allow alerts" could never work from the public app, so no phone could be told that the server was in trouble."""
    import syncsvc.main as m
    site = "https://site.example.invalid"
    monkeypatch.setattr(m, "APP_ORIGINS", [*m.APP_ORIGINS, site])
    for path, method in (("/sync/push/key?user=me", "GET"), ("/sync/push/subscribe?user=me", "POST"), ("/sync/push/subscribe?user=me&endpoint=x", "DELETE")):
        pre = client.options(path, headers={"Origin": site, "Access-Control-Request-Method": method})
        assert pre.headers["access-control-allow-origin"] == site and method in pre.headers["access-control-allow-methods"]
    key = client.get("/sync/push/key?user=me", headers={"Origin": site, "Authorization": f"Bearer {TOKEN}"})
    assert key.status_code == 200 and key.headers["access-control-allow-origin"] == site
    assert client.get("/sync/push/key?user=me", headers={"Origin": site}).status_code == 401
    evil = client.get("/sync/push/key?user=me", headers={"Origin": "https://evil.example.invalid", "Authorization": f"Bearer {TOKEN}"})
    assert "access-control-allow-origin" not in evil.headers
