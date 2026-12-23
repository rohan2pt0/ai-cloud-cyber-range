"""iPad held sideways (1180x820): the main content fills the width beside the sidebar (owner 2026-12-23).

On Today, Stack, Guides, Life balance and Money, the content box and every visual row of cards in it span at least
85% of the width beside the sidebar (cards side by side count together; headings are words, not cards).

    python3 guiding-map/tests/test_wide_fill.py      (needs playwright + chromium)
"""
import pathlib
import sys


PAGE = pathlib.Path(__file__).resolve().parents[1] / "index.html"
CHROMIUM = pathlib.Path("/opt/pw-browsers/chromium")
TABS = {"today": "Today", "stack": "Stack", "guide": "Guides", "wheel": "Life balance", "money": "Money"}
MEASURE = """() => {
  const side = document.getElementById('gmSide').getBoundingClientRect().width;
  const box = document.querySelector('#sections .section.active');
  const cards = [...box.querySelectorAll(':scope > :not(.cat-t), .gm-calm-row')]
    .filter(e => !e.matches('.gm-calm-rows') && e.checkVisibility())
    .map(e => ({r: e.getBoundingClientRect(), name: e.tagName + '.' + e.getAttribute('class')}))
    .filter(c => c.r.height > 0 && c.r.width > 0)
    .sort((a, b) => a.r.top - b.r.top);
  const rows = [];
  for (const c of cards) {
    const row = rows[rows.length - 1];
    if (row && c.r.top < row.bottom - 1) {
      row.left = Math.min(row.left, c.r.left); row.right = Math.max(row.right, c.r.right); row.bottom = Math.max(row.bottom, c.r.bottom);
    } else rows.push({left: c.r.left, right: c.r.right, bottom: c.r.bottom, name: c.name});
  }
  const free = innerWidth - side;
  return {box: box.getBoundingClientRect().width / free, rows: rows.map(r => [r.name, (r.right - r.left) / free])};
}"""


def main() -> int:
    from playwright.sync_api import sync_playwright  # inside: pytest collects this file where there is no browser
    bad = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=str(CHROMIUM)) if CHROMIUM.exists() else p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1180, "height": 820}, has_touch=True)
        ctx.add_init_script('localStorage.setItem("gm_mine_done", "true")')
        page = ctx.new_page()
        page.goto(PAGE.as_uri())
        page.wait_for_timeout(1200)
        for tab, name in TABS.items():
            page.evaluate("t => window.gmSideGo(t)", tab)
            page.wait_for_timeout(600)
            got = page.evaluate(MEASURE)
            narrow = [f"{n} {w:.0%}" for n, w in got["rows"] if w < 0.85]
            ok = got["box"] >= 0.85 and got["rows"] and not narrow
            print(("ok  " if ok else "FAIL"), f"{name}: box {got['box']:.0%}", "; ".join(narrow))
            if not ok:
                bad.append(name)
        browser.close()
    print("WIDE FILL: " + ("PASS" if not bad else "FAIL (" + ", ".join(bad) + ")"))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
