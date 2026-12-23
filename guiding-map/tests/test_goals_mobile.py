"""Goals tab on a phone: the key result's status chips never overlap, and the note button never covers the footer.

Usage: python3 guiding-map/tests/test_goals_mobile.py    (exit 1 on a failure; real Chromium at 390 x 844)
"""
import json
import pathlib
import sys

_pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome")) if pathlib.Path("/opt/pw-browsers").is_dir() else []
exe = str(_pre[0]) if _pre else None
PAGE = pathlib.Path(__file__).resolve().parents[1] / "index.html"
PROFILE = {"name": "Fake", "dob": "1990-05-15", "example": False}
STAMP = "23/12/2026, 10:15:32 am"   # what a real save writes: the long footer line
STATE = {"okrs": [{"o": "Fake objective", "at": 1, "krs": [{"t": "Fake key result", "v": 0}]}]}


def hit(a, b):
    """Two boxes share more than a hair of area."""
    return min(a["x"] + a["width"], b["x"] + b["width"]) - max(a["x"], b["x"]) > 0.5 and \
        min(a["y"] + a["height"], b["y"] + b["height"]) - max(a["y"], b["y"]) > 0.5


def main():
    from playwright.sync_api import sync_playwright  # inside: pytest collects this file where there is no browser
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = br.new_context(viewport={"width": 390, "height": 844}, has_touch=True).new_page()
        pg.add_init_script("localStorage.setItem('sovP', %s); localStorage.setItem('sovS', %s); localStorage.setItem('gm_simple', 'false'); localStorage.setItem('gm_mine_done', 'true'); localStorage.setItem('sovStamp', %s);"
                           % (json.dumps(json.dumps(PROFILE)), json.dumps(json.dumps(STATE)), json.dumps(json.dumps(STAMP))))
        pg.goto(PAGE.as_uri(), wait_until="networkidle")
        pg.wait_for_timeout(1500)
        pg.evaluate("goTab('okr')")
        pg.wait_for_timeout(600)
        pg.evaluate("document.querySelectorAll('#sections details').forEach(d => { d.open = true; })")
        pg.wait_for_timeout(400)
        # a phone set to larger text: the chips must still not run into each other
        pg.add_style_tag(content="html body .kr .chips .chip{font-size:16px!important}")
        pg.wait_for_timeout(300)
        # text that spills out of a squeezed chip overlaps its neighbour too, so measure what is drawn
        chips = pg.evaluate("""() => [...document.querySelectorAll('.kr .chips .chip')].map(c => {
          const r = c.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(c); const s = t.getBoundingClientRect();
          const x = Math.min(r.left, s.left), y = Math.min(r.top, s.top);
          return {x, y, width: Math.max(r.right, s.right) - x, height: Math.max(r.bottom, s.bottom) - y}; })""")
        bad = [] if len(chips) == 5 else ["expected 5 chips, saw %d" % len(chips)]
        bad += ["chips %d and %d overlap" % (i, j) for i, a in enumerate(chips) for j, b in enumerate(chips) if i < j and hit(a, b)]
        bad += ["chip %d is clipped" % i for i, a in enumerate(chips) if a["x"] < 0 or a["x"] + a["width"] > 390]
        # bring the footer line level with the button, which comes back whenever the person scrolls up
        pg.evaluate("""() => { const f = document.getElementById('gmNoteFab'), s = document.getElementById('lastSave');
          const mid = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
          scrollTo({top: 1e6, behavior: 'instant'}); scrollBy({top: mid(s) - mid(f), behavior: 'instant'}); }""")
        pg.wait_for_timeout(600)
        pg.evaluate("document.getElementById('gmNoteFab').classList.remove('gm-fab-away')")
        pg.wait_for_timeout(600)
        fab, saved = pg.locator("#gmNoteFab").bounding_box(), pg.locator("#lastSave").bounding_box()
        if not fab or not saved or hit(fab, saved):
            bad.append("the note button covers the footer: %s %s" % (fab, saved))
        br.close()
    print("GOALS MOBILE: " + ("FAIL\n  " + "\n  ".join(bad) if bad else "PASS"))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
