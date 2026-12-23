#!/usr/bin/env python3
"""Focus sessions sheet on a phone: "Start one now" must show the focus bar, and the energy keys are finger-sized.

    python3 guiding-map/tests/test_focus_sheet.py     (needs playwright + chromium)
"""
import datetime
import json
import pathlib
import sys


def main():
    from playwright.sync_api import sync_playwright  # inside: pytest collects this file where there is no browser
    page_url = (pathlib.Path(__file__).resolve().parents[1] / "index.html").as_uri()
    pre = sorted(pathlib.Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome"))
    today = datetime.date.today().isoformat()
    seed = {"sovP": {"name": "Fake Person", "dob": "1990-05-15", "country": "India", "cur": "INR", "example": False},
            "gm_simple": False, "gm_mine_done": True, "gm_quick_done": True,
            # some time recorded, none of it deep work, so the sheet offers "Start one now"
            "gm_time_log": [{"d": today, "m": 25, "a": "health", "w": "logged"}]}
    fails = []

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=str(pre[0]) if pre else None)
        page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
        page.add_init_script("var s=%s;for(var k in s)localStorage.setItem(k,JSON.stringify(s[k]));" % json.dumps(seed))
        page.goto(page_url)
        page.wait_for_function("typeof window.gmTeView === 'function'")
        page.evaluate("gmTeView()")
        page.wait_for_timeout(900)
        keys = page.locator("#gmOverlay [data-te-act=energy] button")
        sizes = [keys.nth(i).bounding_box() for i in range(keys.count())]
        if len(sizes) != 5 or any(min(b["width"], b["height"]) < 44 for b in sizes):
            fails.append("energy keys under 44px: %s" % [(round(b["width"]), round(b["height"])) for b in sizes])
        page.evaluate("document.querySelectorAll('#gmOverlay details').forEach(d => d.open = true)")
        page.locator("#gmOverlay button", has_text="Start one now").first.click()
        page.wait_for_timeout(600)
        if page.locator("#gmOverlay").count():
            fails.append("the sheet stayed open")
        if not page.evaluate("""() => { const b = document.getElementById('gmFocusBar'); if (!b) return false;
                const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left + 20, r.top + r.height / 2);
                return r.height > 0 && b.contains(t); }"""):
            fails.append("the focus bar is not visible")
        browser.close()
    print("test_focus_sheet: " + ("FAIL: " + "; ".join(fails) if fails else "OK"))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
