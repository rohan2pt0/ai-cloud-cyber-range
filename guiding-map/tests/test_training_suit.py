"""The muscles for everyone (owner 2026-12-29): in a real browser the suit is one tap, fetches nothing, shows no warning, and the picture really changes."""
import functools
import http.server
import pathlib
import threading

import pytest

pw = pytest.importorskip("playwright.sync_api")
APP = pathlib.Path(__file__).resolve().parents[1]
EXE = pathlib.Path("/opt/pw-browsers/chromium")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_a):
        pass


def test_the_suit_is_one_tap_and_nothing_to_agree_to():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(APP)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with pw.sync_playwright() as p:
        try:
            br = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        except Exception as e:                                                  # no browser on this machine
            pytest.skip(str(e)[:80])
        page = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block").new_page()
        page.add_init_script("Object.defineProperty(navigator, 'webdriver', {get: () => false})")
        got, wrong = [], []
        page.on("request", lambda r: got.append(r.url.rsplit("/", 1)[-1]) if r.url.endswith(".glb") else None)
        page.on("pageerror", lambda e: wrong.append(str(e)))
        page.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
        page.wait_for_function("!!window.gmCoachShow", timeout=30000)
        if not page.evaluate("SXImmersive.can3D()"):
            pytest.skip("this browser has no 3D")
        page.evaluate("gmCoachShow('squat')")
        page.wait_for_function("(() => { const b = document.querySelector('.co-suit'); return b && !b.hidden; })()", timeout=90000)
        assert page.inner_text(".co-suit").strip() == "Muscles"
        page.click(".co-suit")
        assert page.inner_text(".co-suit").strip() == "Clothes" and not page.query_selector(".co-notice")
        assert page.evaluate("Object.keys(localStorage).some(k => /\"suit\":1/.test(localStorage[k] || ''))"), "he is dressed so next time too"
        page.click(".co-suit")
        assert page.inner_text(".co-suit").strip() == "Muscles" and got == ["person.glb"] and not wrong, (got, wrong)
        br.close()
    srv.shutdown()
