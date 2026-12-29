"""Half a page is never the app: a phone that changes network while the page arrives keeps what it has and waits for ever (found 2026-12-29, 8 of 46
opens with the network changing). The page notices by itself and opens anew. A real browser, and a server that stops half-way the first time."""
from __future__ import annotations

import http.server
import pathlib
import sys
import threading

import pytest

EXE = pathlib.Path("/opt/pw-browsers/chromium")
GM = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GM.parent / "tools"))
sync_api = pytest.importorskip("playwright.sync_api")
import pw_wait  # noqa: E402

PAGE = (GM / "index.html").read_bytes()


@pytest.mark.parametrize(("part", "silent"), [(0.6, True), (0.05, True), (0.6, False)])
def test_the_page_opens_itself_anew(part, silent):
    end, asked = threading.Event(), []

    class Host(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(GM), **k)

        def log_message(self, *_a):
            pass

        def do_GET(self):  # noqa: N802
            if self.path.split("?")[0] != "/" or self.headers.get("Sec-Fetch-Mode") != "navigate":      # the offline copy asks for the page too
                return super().do_GET()
            asked.append(1)
            half = PAGE[:int(len(PAGE) * part)] if len(asked) == 1 else PAGE
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(PAGE if silent else half)))      # silent: more was promised, and never comes
            self.end_headers()
            self.wfile.write(half)
            self.wfile.flush()
            if len(half) < len(PAGE) and silent:
                end.wait(60)
                self.close_connection = True

    host = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Host)
    host.daemon_threads = True
    threading.Thread(target=host.serve_forever, daemon=True).start()
    try:
        with sync_api.sync_playwright() as p:
            try:
                browser = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server"])
            except Exception as e:  # noqa: BLE001
                pytest.skip(f"no browser here: {str(e)[:80]}")
            page = browser.new_page()
            page.goto(f"http://localhost:{host.server_port}/", wait_until="commit")
            pw_wait.wait(page, "() => !!window.gmWhole && !!document.querySelector('.section.active')", timeout=45000)
            page.wait_for_timeout(3500)
            assert len(asked) == 2, "opened anew once, and then left alone"
            assert page.evaluate("sessionStorage.getItem('gm_half')") is None, "the count starts again for the next time"
            browser.close()
    finally:
        end.set()
        host.shutdown()
