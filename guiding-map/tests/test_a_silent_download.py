"""One download that goes silent (Wi-Fi to mobile data) must not keep the app from being ready for no signal, for ever. A real browser and a server
that says nothing to the first question about one file. Found 2026-12-28: the phone journey stood at ready=False for 90 seconds, now and then."""
from __future__ import annotations

import http.server
import pathlib
import threading

import pytest

EXE = pathlib.Path("/opt/pw-browsers/chromium")
GM = pathlib.Path(__file__).resolve().parents[1]
sync_api = pytest.importorskip("playwright.sync_api")


STUCK = b"""{ const put = Cache.prototype.put; let once = 0;
Cache.prototype.put = function (u, r) { return String(u).endsWith("hub.html") && !once++ ? new Promise(() => {}) : put.call(this, u, r); }; }
"""


@pytest.mark.parametrize(("silent", "half"), [("/hub.html", False), ("/hub.html", True), ("/build.json", False), ("saving", False), ("saving all", False)])
def test_the_app_is_ready_for_no_signal_all_the_same(silent, half):
    end, asked = threading.Event(), []

    class Host(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(GM), **k)

        def log_message(self, *_a):
            pass

        def do_GET(self):  # noqa: N802
            path = self.path.split("?")[0]
            if silent.startswith("saving") and path == "/sw.js":         # the file arrives, and saving it on the device never ends: the first time only
                asked.append(path)
                body = (STUCK if silent == "saving" else STUCK.replace(b'String(u).endsWith("hub.html") && !once++', b'!/kept|note-/.test(String(u.url || u))')) + (GM / "sw.js").read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "text/javascript")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            if path == silent and not asked:
                asked.append(path)
                if half:                                    # it begins, and then nothing more comes
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html")
                    self.send_header("Content-Length", "900000")
                    self.end_headers()
                    self.wfile.write(b"x" * 9000)
                    self.wfile.flush()
                end.wait(80)
                self.close_connection = True
                return
            super().do_GET()

    host = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Host)
    host.daemon_threads = True
    threading.Thread(target=host.serve_forever, daemon=True).start()
    try:
        with sync_api.sync_playwright() as p:
            try:
                browser = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server"])
            except Exception as e:  # noqa: BLE001
                pytest.skip(f"no browser here: {str(e)[:80]}")
            ctx = browser.new_context()
            page = ctx.new_page()
            page.goto(f"http://localhost:{host.server_port}/", wait_until="domcontentloaded")
            ready = page.evaluate("Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(res => setTimeout(() => res(false), 50000))])")
            assert asked, "the silent file was never asked for: this test proves nothing"
            assert ready
            if silent == "saving all":                         # nothing can be saved at all: still in control, never waiting for ever
                browser.close()
                return
            saved = page.evaluate("caches.match('/hub.html').then(r => r ? r.text() : '')")
            assert "</html>" in saved, "the file that went silent is here, whole, after the second try"
            browser.close()
    finally:
        end.set()
        host.shutdown()
