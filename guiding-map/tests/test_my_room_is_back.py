"""The trainer in the person's own room (owner 2027-01-01: "VR gone, it was one of the best features"): the button stays beside the filmed trainer,
opens the room inside the tap, stands the 3D trainer there, and gives the film back when the person leaves."""
import functools
import http.server
import pathlib
import threading

import pytest

pw = pytest.importorskip("playwright.sync_api")
APP = pathlib.Path(__file__).resolve().parents[1]
EXE = pathlib.Path("/opt/pw-browsers/chromium")
PHONE = """Object.defineProperty(navigator, 'webdriver', {get: () => false}); window.seen = [];
const ses = { end() { seen.push('end'); leave && leave(); return Promise.resolve(); } }; let leave = null;
Object.defineProperty(navigator, 'xr', {value: { isSessionSupported: m => Promise.resolve(m === 'immersive-ar'),
  requestSession: m => { seen.push('asked ' + navigator.userActivation.isActive); return window.refuse ? Promise.reject(new DOMException('no', 'NotAllowedError')) : Promise.resolve(ses); } }});
let real; Object.defineProperty(window, 'SXView3D', { configurable: true, get: () => real && ((...a) => { const v = real(...a); v.room = (s, o) => { seen.push('3D'); leave = o.end; setTimeout(() => { o.found(); o.placed(); }, 50); return Promise.resolve(); }; return v; }), set: f => { real = f; } });"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_a):
        pass


@pytest.mark.parametrize("width", [360, 412])
def test_the_filmed_trainer_steps_aside_for_the_one_in_the_room(width):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(APP)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with pw.sync_playwright() as p:
        try:
            br = p.chromium.launch(executable_path=str(EXE) if EXE.exists() else None, args=["--no-proxy-server", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        except Exception as e:                                                  # no browser on this machine
            pytest.skip(str(e)[:80])
        page = br.new_context(viewport={"width": width, "height": 800}, service_workers="block").new_page()
        page.add_init_script(PHONE)
        wrong = []
        page.on("pageerror", lambda e: wrong.append(str(e)))
        page.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
        page.wait_for_function("!!window.gmCoachShow", timeout=30000)
        if not page.evaluate("SXImmersive.can3D()") or not page.evaluate("document.createElement('video').canPlayType('video/mp4; codecs=\"avc1.640028\"')"):
            pytest.skip("this browser has no 3D or plays no film")
        page.evaluate("gmCoachShow('squat')")
        page.wait_for_selector(".sx-film video.on", timeout=30000)
        page.wait_for_selector(".co-place:not([hidden])", timeout=5000)
        boxes = page.evaluate("['.co-place', '.co-suit'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
        a, b = boxes
        assert a[2] <= width and a[3] - a[1] >= 44 and (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1]), boxes   # in reach, and beside Muscles, not under it
        ink = page.evaluate("(s => [s.color, s.backgroundColor])(getComputedStyle(document.querySelector('.co-do')))")
        assert ink == ["rgb(20, 25, 36)", "rgb(255, 255, 255)"], ink            # dark words on white, never dark on dark
        page.evaluate("refuse = true")
        page.click(".co-place")
        page.wait_for_function("/not allowed/.test(document.querySelector('.co-note').textContent)")
        assert page.query_selector(".sx-film video.on"), "a refusal leaves the film where it was"
        page.evaluate("refuse = false; seen.length = 0")
        page.click(".co-place")
        page.wait_for_function("seen.includes('3D')", timeout=40000)
        assert page.evaluate("seen[0]") == "asked true", "the browser opens a room only inside the tap"
        assert page.query_selector("#gmCoach.co-room") and not page.query_selector(".sx-film")
        page.click('[data-co="close"]')
        page.wait_for_selector(".sx-film video.on", timeout=30000)
        assert page.query_selector("#gmCoach") and not page.query_selector("#gmCoach.co-room") and not wrong, wrong
        br.close()
    srv.shutdown()
