"""The estate map at 390 px in both themes, at rest, with the detail sheet open and with Find open, measured with the
clarity audit's own contrast test (guiding-map/tests/ui_audit.py CONTRAST_JS). Prints LENS CONTRAST: PASS when no visible text
is below WCAG AA. Needs playwright and chromium.

    python3 tools/estate_map_contrast.py [MAP.html]     (default: build the map into a temporary folder)
"""
import importlib.util
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("ui", ROOT / "guiding-map/tests/ui_audit.py"); ui = importlib.util.module_from_spec(spec); spec.loader.exec_module(ui)
if len(sys.argv) > 1:
    MAP = pathlib.Path(sys.argv[1]).resolve()
else:
    import subprocess
    import tempfile
    MAP = pathlib.Path(tempfile.mkdtemp()) / "estate-map.html"
    subprocess.run([sys.executable, str(ROOT / "tools" / "estate_map.py"), str(MAP)], check=True, capture_output=True)
url = "file://" + str(MAP); bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=ui.exe or "/opt/pw-browsers/chromium/chrome-linux/chrome") if ui.exe else p.chromium.launch(executable_path=next(pathlib.Path("/opt/pw-browsers").glob("chromium*/chrome-linux*/chrome")).as_posix())
    for scheme in ("light", "dark"):
        for state in ("rest", "sheet", "find"):
            pg = b.new_page(viewport={"width": 390, "height": 844}, color_scheme=scheme)
            pg.goto(url); pg.wait_for_timeout(600)
            if state == "sheet": pg.evaluate("EstateMap.select(EstateMap.nodes().find(n=>n.kind==='service').id)"); pg.wait_for_timeout(600)
            if state == "find": pg.click("#more > summary"); pg.wait_for_timeout(400)
            fails = pg.evaluate(ui.CONTRAST_JS)
            print(f"{scheme:5} {state:5}: {len(fails)} below AA", fails[:6] if fails else "")
            bad += len(fails); pg.close()
    b.close()
print("LENS CONTRAST:", "PASS" if not bad else "FAIL")
