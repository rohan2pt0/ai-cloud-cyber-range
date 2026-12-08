"""Life OS before/after shots for a look change: a 390x844 phone, light and dark, at device scale 2.

Prints, per shot, the page errors, sideways scroll and text under WCAG AA contrast (the ui_audit.py measure), so the picture
and the numbers come from the same page. Used by every glass-and-clarity slice;
for plain tab shots on a fake profile, use tools/tab_shots.js.

    python3 tools/lifeos_shots.py OUTDIR LABEL [--html guiding-map/index.html] [--reduce-transparency] [--open more]

--reduce-transparency asks the browser for prefers-reduced-transparency: reduce (the solid way back).
--open more opens the More sheet before the shot; --open sheet opens the first pop-up the + button offers.
Exit 1 when any shot has a page error, sideways scroll or a contrast failure.
"""
import importlib.util
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
_spec = importlib.util.spec_from_file_location("gm_ui_audit", ROOT / "guiding-map" / "tests" / "ui_audit.py")
_ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ui)


def _arg(name, default=None):
    a = sys.argv
    return a[a.index(name) + 1] if name in a else default


def main() -> int:
    out, label = pathlib.Path(sys.argv[1]), sys.argv[2]
    out.mkdir(parents=True, exist_ok=True)
    html = ROOT / _arg("--html", "guiding-map/index.html") if not pathlib.Path(_arg("--html", "x")).is_absolute() else pathlib.Path(_arg("--html"))
    opener, bad = _arg("--open"), 0
    with sync_playwright() as p:
        b = p.chromium.launch(**({"executable_path": _ui.exe} if _ui.exe else {}))
        for scheme in ("light", "dark"):
            ctx = b.new_context(viewport={"width": 390, "height": 844}, color_scheme=scheme, device_scale_factor=2, has_touch=True)
            pg = ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            if "--reduce-transparency" in sys.argv:
                cdp = ctx.new_cdp_session(pg)
                cdp.send("Emulation.setEmulatedMedia", {"features": [{"name": "prefers-reduced-transparency", "value": "reduce"}]})
            pg.goto(html.as_uri())
            pg.wait_for_timeout(1500)
            pg.evaluate("s => document.documentElement.setAttribute('data-theme', s)", scheme)
            pg.evaluate("() => { const s = document.querySelector('.gm-mine-skip'); s && s.click(); }")   # past the first-run card
            pg.wait_for_timeout(400)
            if opener == "more":
                pg.evaluate("() => window.gmNavMore && gmNavMore(true)")
            elif opener == "sheet":
                pg.evaluate("() => { const b = document.querySelector('#gmNoteFab'); b && b.click(); }")
            pg.wait_for_timeout(900)
            sx = pg.evaluate("() => document.documentElement.scrollWidth - innerWidth")
            low = pg.evaluate(_ui.CONTRAST_JS)
            low = low if isinstance(low, list) else low.get("fails", [])
            f = out / f"{label}-{scheme}.png"
            pg.screenshot(path=str(f))
            print(f"{f.name}: page errors {len(errs)}, sideways {max(sx, 0)}px, contrast failures {len(low)}")
            for e in errs[:3]:
                print("   ", e[:160])
            for c in low[:5]:
                print("   ", str(c)[:160])
            bad += bool(errs or sx > 0 or low)
            ctx.close()
        b.close()
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
