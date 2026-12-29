#!/usr/bin/env python3
"""Smart folds on a real phone screen, with real taps (owner 2026-12-24). jsdom holds the states (test_smart_folds.js);
this holds what only a browser can: a finished block folds by itself, the page does not jump, the folded line is never
left off screen, and a saved form folds to its line in view. Fake data only; under a minute.

    python3 guiding-map/tests/folds_audit.py OUTDIR
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import pw_wait  # noqa: E402

pw_wait.use()   # waits without eval: the page keeps its strict script policy

EXE = next((str(x) for x in [pathlib.Path("/opt/pw-browsers/chromium")] if x.is_file()), None)   # a cloud session's own browser; CI uses playwright's

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "folds-audit")
SEED = {
    "sovP": {"name": "Fake", "country": "India", "cur": "INR", "dob": "1988-05-15", "gross": 90000, "net": 90000,
             "exp": 50000, "sav": 120000, "nw": 0, "kids": [], "loans": [], "example": False},
    "gm_mine_done": True, "gm_quick_done": True, "gm_lm": {"asked": "2026-01-01", "goals": ["safety"]},
}
BLOCK = '#sections details[data-sec="three"]'
FOLDED = f"() => {{ const d = document.querySelector('{BLOCK}'); return !!d && !d.open && !d.getAnimations().length; }}"
HEADER = "() => document.querySelector('header').getBoundingClientRect().bottom"
TOP = "s => document.querySelector(s).getBoundingClientRect().top"
fails: list[str] = []


def check(name: str, ok: bool, detail: object = "") -> None:
    print(("ok   " if ok else "FAIL ") + name + ("" if ok else f" :: {detail}"))
    if not ok:
        fails.append(name)


def page(browser, **kw):
    ctx = browser.new_context(viewport={"width": 390, "height": 740}, is_mobile=True, has_touch=True,
                              timezone_id="Asia/Kolkata", **kw)
    ctx.add_init_script("if(!localStorage.__s){const s=%s;for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]));"
                        "localStorage.__s=1}" % json.dumps(SEED))
    pg = ctx.new_page()
    errors: list[str] = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto((ROOT / "index.html").as_uri())
    pg.wait_for_function("() => typeof window.gmKidAdd === 'function' && !document.documentElement.classList.contains('gm-boot')")
    pg.evaluate("goTab('today')")
    pg.wait_for_selector("#sections .gm-d3 .tile")
    return ctx, pg, errors


def tap_three(pg, upto: int = 3) -> None:
    for i in range(upto):
        tile = pg.locator("#sections .gm-d3 .tile").nth(i)
        if tile.get_attribute("aria-pressed") != "true":
            tile.tap()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=EXE)
        errors: list[str] = []
        for theme in ("light", "dark"):
            ctx, pg, er = page(browser, color_scheme=theme)
            pg.screenshot(path=str(OUT / f"today-{theme}-before.png"))
            card = "s => { const r = document.querySelector('#sections .gm-d3').getBoundingClientRect(); return [r.left, r.width]; }"
            shape = pg.evaluate(card, None)
            tap_three(pg)
            check(f"{theme}: finishing does not reshape the card", pg.evaluate(card, None) == shape, (shape, pg.evaluate(card, None)))
            top = pg.evaluate(TOP, BLOCK)
            y = pg.evaluate("scrollY")
            check(f"{theme}: just finished, the three are still seen", pg.locator("#sections .gm-d3 .tile").first.is_visible())
            pg.screenshot(path=str(OUT / f"today-{theme}-win.png"))
            pg.wait_for_function(FOLDED)
            line = pg.evaluate(TOP, BLOCK + " > summary")
            check(f"{theme}: folds to one line where the block was", abs(line - top) <= 2 and pg.evaluate("scrollY") == y,
                  (top, line, y, pg.evaluate("scrollY")))
            height = pg.evaluate("s => document.querySelector(s).offsetHeight", BLOCK)
            check(f"{theme}: one finger-sized line", 44 <= height <= 72, height)
            pg.screenshot(path=str(OUT / f"today-{theme}-after.png"))
            errors += er
            ctx.close()

        # looking at the block's lower part: the folded line lands just under the header
        ctx, pg, er = page(browser)
        tap_three(pg, 2)
        pg.evaluate("s => window.scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - 20)",
                    "#sections .gm-d3 .tile:nth-child(3)")
        tap_three(pg)
        pg.wait_for_function(FOLDED)
        edge, line = pg.evaluate(HEADER), pg.evaluate(TOP, BLOCK + " > summary")
        check("the folded line is never left above the header", edge - 1 <= line <= edge + 90, (edge, line))
        errors += er
        ctx.close()

        # the block scrolled away before it folds: what is being read does not move
        ctx, pg, er = page(browser)
        pg.locator("#sections .gm-t2-more > summary").tap()
        tap_three(pg)
        pg.evaluate("s => { window.scrollTo(0, document.querySelector(s).getBoundingClientRect().bottom + scrollY); }", BLOCK)
        mark = "#sections .gm-t2-more > summary"
        at = pg.evaluate(TOP, mark)
        check("scrolled past the block", pg.evaluate("s => document.querySelector(s).getBoundingClientRect().bottom", BLOCK) <= pg.evaluate(HEADER) + 1)
        pg.wait_for_function(FOLDED)
        check("a fold above what is read moves nothing", abs(pg.evaluate(TOP, mark) - at) <= 2, (at, pg.evaluate(TOP, mark)))
        # opened by hand, then another tab and back
        pg.evaluate("s => document.querySelector(s).scrollIntoView({block: 'center'})", BLOCK)
        pg.locator(BLOCK + " > summary").tap()
        pg.wait_for_function(f"() => document.querySelector('{BLOCK}').open")
        pg.evaluate("goTab('inbox'); goTab('today')")
        check("left and came back: folded", not pg.evaluate("s => document.querySelector(s).open", BLOCK))
        errors += er
        ctx.close()

        # a saved form folds to its line, on screen
        ctx, pg, er = page(browser)
        pg.evaluate("goTab('kids')")
        pg.locator("#sections .gm-kid-add > summary").tap()
        pg.locator("#gmKidN").fill("Fakekid")
        pg.locator("#gmKidD").fill("2019-03-03")
        pg.locator('#sections [data-gm="gmKidAdd"]').tap()
        pg.wait_for_selector("#sections .gm-kid-add[data-saved]")
        box = pg.locator("#sections .gm-kid-add > summary").bounding_box()
        check("saved: the form is one line saying who", not pg.evaluate("() => document.querySelector('#sections .gm-kid-add').open")
              and "Added: Fakekid" in pg.locator("#sections .gm-kid-add > summary").inner_text())
        check("...and that line is on screen", bool(box) and pg.evaluate(HEADER) - 1 <= box["y"] <= 740 - 44, box)
        pg.screenshot(path=str(OUT / "kids-saved.png"))
        errors += er
        ctx.close()
        check("no page errors", not errors, errors[:3])
        browser.close()
    print(f"folds_audit: {len(fails)} failed; pictures in {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
