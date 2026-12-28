"""Nothing leaves without the person (threat model `egress`): a real browser, with fake data, and addresses that would answer anyone who asks."""
from __future__ import annotations

import http.server
import json
import pathlib
import threading

import pytest

EXE = pathlib.Path("/opt/pw-browsers/chromium")
GM = pathlib.Path(__file__).resolve().parents[1]
sync_api = pytest.importorskip("playwright.sync_api")
THIEF, MINE = "https://thief.example/x", "https://mine.tail0000.ts.net/sync/state"
WEATHER, DRIVE, WORK = "https://api.open-meteo.com/v1/forecast", "https://graph.microsoft.com/v1.0/me", "https://boards-api.greenhouse.io/v1/boards/x/jobs"
LIFE = {"sovP": json.dumps({"name": "Fake Person", "dob": "1980-01-01", "example": False}), "gm_mine_done": "true", "gm_quick_done": "true"}
PAIR = {"gm_sync_cfg": json.dumps({"url": "https://mine.tail0000.ts.net/sync", "key": "fake", "user": "me"})}
ON = {"gm_wind": json.dumps({"ok": 1, "lat": 10, "lon": 10}), "gm_ms_cfg": json.dumps({"id": "00000000-fake"})}


class Host(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(GM), **k)

    def log_message(self, *_a):
        pass


@pytest.fixture(scope="module")
def world():
    host = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Host)
    threading.Thread(target=host.serve_forever, daemon=True).start()
    with sync_api.sync_playwright() as p:
        try:
            browser = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server"])
        except Exception as e:  # noqa: BLE001
            pytest.skip(f"no browser here: {str(e)[:80]}")
        yield browser, f"http://localhost:{host.server_port}/"
        browser.close()
    host.shutdown()


def person(world, seed):
    browser, url = world
    ctx = browser.new_context(service_workers="block")
    ctx.route(lambda u: "localhost" not in u, lambda r: r.fulfill(status=200, body="{}", headers={"access-control-allow-origin": "*"}))
    page = ctx.new_page()
    page.goto(url + "manifest.json")
    page.evaluate("s => { for (const k in s) localStorage.setItem(k, s[k]); }", seed)
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_function("!!(window.gmSealedCardHTML && window.gmSyncInit)")
    return page


def out(page, url):
    return page.evaluate("u => fetch(u).then(() => true, () => false)", url)


def test_a_script_that_should_not_be_there_finds_no_way_out(world):
    page = person(world, LIFE | PAIR)
    assert not out(page, THIEF)
    assert out(page, MINE), "the person's own machine is still reached"
    assert not out(page, WEATHER) and not out(page, DRIVE), "a service nobody switched on is not reached"
    assert page.evaluate("typeof RTCPeerConnection") == "undefined"
    assert not page.evaluate("u => navigator.sendBeacon(u, 'x') && false", THIEF)
    page.wait_for_function("(JSON.parse(localStorage.getItem('gm_blocked_out')) || []).some(x => x.h === 'thief.example')")


def test_what_the_person_switched_on_works_and_sealed_mode_ends_it(world):
    page = person(world, LIFE | PAIR | ON)
    assert out(page, WEATHER) and out(page, DRIVE) and not out(page, THIEF)
    page = person(world, LIFE | PAIR | ON | {"gm_sealed": "1"})
    assert not any(out(page, u) for u in (WEATHER, DRIVE, WORK, THIEF)) and out(page, MINE)
    assert "Turn off" in page.evaluate("gmSealedCardHTML()")


def test_a_machine_named_later_is_reached_by_itself(world):
    page = person(world, LIFE)
    assert not out(page, MINE)
    page.evaluate("s => localStorage.setItem('gm_sync_cfg', s)", PAIR["gm_sync_cfg"])
    with page.expect_navigation(timeout=15000):
        page.evaluate("u => { fetch(u).catch(() => 0); }", MINE)
    page.wait_for_function("!!window.gmSyncInit")
    assert out(page, MINE) and not out(page, THIEF)


def test_a_new_device_can_still_be_told_of_any_machine(world):
    assert out(person(world, {}), MINE)


def test_a_sealed_question_and_the_week_review_are_marked_never_to_leave():
    ops = (GM / "ops.js").read_text("utf-8")
    assert 'if (stay) h["X-Ticket-Where"] = "local"' in ops and "headers: askHdrs(askSealed())" in ops and "headers: askHdrs(true)" in ops
    assert 'model: askSealed() ? "bank-assistant-local" : "bank-assistant"' in ops
    compose = (GM.parent / "local/compose/docker-compose.yml").read_text("utf-8")
    assert "RESIDENCY_MODE:-enforce" in compose, "personal numbers go to the local model unless someone decides otherwise"


def test_the_app_switcher_and_a_locked_screen_say_nothing():
    ops, sw = (GM / "ops.js").read_text("utf-8"), (GM / "sw.js").read_text("utf-8")
    assert "html.gm-veil body > *:not(#gmLock){visibility:hidden!important}" in ops
    i = ops.index("Away too long: lock. Hidden: veil")
    seen = ops[i:i + 700]
    assert seen.index("gm-veil") < seen.index("if (r && !locked"), "the cover does not wait for the lock to be on"
    assert 'sealed ? "Something needs you."' in sw
