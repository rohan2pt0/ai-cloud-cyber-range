"""Two bodies, one motion (owner 2026-12-28: "make it look natural ... add two modes, one for the medical professional with a warning"): everyone sees an
ordinary person; the body without skin is fetched and shown only after its notice has been read and agreed to; Escape, Keep and Person all lead back."""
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


def test_the_muscle_view_is_only_for_those_who_ask():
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
        page.wait_for_function("!!window.gmCoach", timeout=30000)
        if not page.evaluate("SXImmersive.can3D()"):
            pytest.skip("this browser has no 3D")
        page.evaluate("gmCoach()")
        page.wait_for_function("[...document.querySelectorAll('#gmCoach canvas')].some(c => c.sx3d && !c.hidden)", timeout=60000)
        assert got == ["person.glb"], got
        on = lambda: page.get_attribute('[data-fig="1"]', "aria-checked") == "true"
        for back in ("Escape", "keep"):                                         # two ways to say no: he stays a person and nothing was fetched
            page.click('[data-fig="1"]')
            assert "without skin" in page.inner_text(".co-notice") and "professionals" in page.inner_text(".co-notice")
            page.keyboard.press("Escape") if back == "Escape" else page.click('.co-notice [data-co="ordinary"]')
            assert page.query_selector("#gmCoach") and not page.query_selector(".co-notice") and not on()
        assert got == ["person.glb"], got
        page.click('[data-fig="1"]')
        with page.expect_response(lambda r: r.url.endswith("/figure.glb"), timeout=60000):
            page.click('.co-notice [data-co="prof"]')
        assert on()
        page.click('[data-fig=""]')
        assert not on() and not page.query_selector(".co-notice") and not wrong, wrong
        br.close()
    srv.shutdown()
