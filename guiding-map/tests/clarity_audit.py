"""CLARITY AUDIT — principle glass-and-clarity, measured the way a person meets it: a real browser, a 390 px phone, both themes.

For each page on the design standard (governance/design.json rules.clarity.audited_pages): the body text is 16 px or more, every
reading line (a paragraph or list item of 60 characters or more) is 16 px or more, no visible text is below WCAG AA contrast
(the same measure as ui_audit.py), and nothing scrolls sideways. For the pages still being brought up to it (measured_pages),
the count of reading lines under 16 px may not grow past its number there: the count only goes down.
Exit 0 and print CLARITY AUDIT: PASS only when every check holds.

    python3 guiding-map/tests/clarity_audit.py [OUT_DIR]     (needs playwright + chromium; the sandbox journey runs it)
"""
import importlib.util
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path("/tmp/clarity-audit")
RULES = json.loads((ROOT / "governance" / "design.json").read_text("utf-8"))["rules"]
CL, PHONE = RULES["clarity"], RULES["phone_width_px"]
_spec = importlib.util.spec_from_file_location("gm_ui_audit", pathlib.Path(__file__).with_name("ui_audit.py"))
_ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ui)            # its main() is guarded: this only loads the shared contrast measure
CONTRAST_JS, EXE = _ui.CONTRAST_JS, _ui.exe

READING_JS = r"""(min) => {
  const small = [];
  document.querySelectorAll('p,li,dd,blockquote').forEach(el => {
    if (!el.offsetParent) return;
    const t = (el.innerText || '').trim(); if (t.length < 60) return;
    const f = parseFloat(getComputedStyle(el).fontSize); if (f < min) small.push({px: f, tag: el.tagName, text: t.slice(0, 60)});
  });
  return {body: parseFloat(getComputedStyle(document.body).fontSize), small,
          sideways: document.documentElement.scrollWidth > window.innerWidth + 1};
}"""


def measure(browser, page: str, scheme: str) -> dict:
    ctx = browser.new_context(viewport={"width": PHONE, "height": 844}, color_scheme=scheme, device_scale_factor=1)
    pg = ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)[:160]))
    pg.goto((ROOT / page).as_uri())
    pg.wait_for_timeout(900)
    r = pg.evaluate(READING_JS, CL["reading_min_px_phone"])
    r["contrast"] = pg.evaluate(CONTRAST_JS)
    r["errors"] = errors
    pg.screenshot(path=str(OUT / f"{page.replace('/', '_')}-{scheme}.png"))
    ctx.close()
    return r


def problems_for(page: str, scheme: str, r: dict, budget: int | None) -> list[str]:
    """Pure judgement of one measurement: hard rules for a page on the standard, a ratchet for a page still being raised."""
    out = []
    tag = f"{page} ({scheme})"
    if r["errors"]:
        out.append(f"{tag}: page error {r['errors'][0]}")
    if r["sideways"]:
        out.append(f"{tag}: scrolls sideways on a {PHONE} px phone")
    if budget is None:
        if r["body"] < CL["body_min_px_phone"]:
            out.append(f"{tag}: body text {r['body']} px < {CL['body_min_px_phone']} px")
        if r["small"]:
            out.append(f"{tag}: {len(r['small'])} reading line(s) under {CL['reading_min_px_phone']} px, e.g. {r['small'][0]}")
        if r["contrast"]:
            out.append(f"{tag}: {len(r['contrast'])} text(s) below WCAG AA contrast, e.g. {r['contrast'][0]}")
    elif len(r["small"]) > budget:
        out.append(f"{tag}: {len(r['small'])} reading line(s) under {CL['reading_min_px_phone']} px > {budget} (only goes down)")
    return out


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    pages = [(p, None) for p in CL["audited_pages"]] + list(CL["measured_pages"].items())
    found, report = [], {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EXE) if EXE else p.chromium.launch()
        for page, budget in pages:
            for scheme in ("light", "dark"):
                r = measure(browser, page, scheme)
                report[f"{page}|{scheme}"] = {"body": r["body"], "small": len(r["small"]), "contrast": len(r["contrast"])}
                found += problems_for(page, scheme, r, budget)
        browser.close()
    (OUT / "clarity.json").write_text(json.dumps({"report": report, "problems": found}, indent=1))
    for x in found:
        print("FAIL", x)
    print("CLARITY AUDIT: " + ("PASS" if not found else f"FAIL ({len(found)})"))
    return 0 if not found else 1


if __name__ == "__main__":
    sys.exit(main())
