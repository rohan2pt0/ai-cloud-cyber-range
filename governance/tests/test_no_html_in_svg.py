"""No HTML or canvas inside an SVG's foreignObject (WebKit bug 23113).

WebKit (Safari, and every browser on an iPhone or iPad) ignores the SVG scale for a foreignObject, so a goal flag drifted
off the summit on iPad. Never put HTML or a canvas inside an SVG; overlay it instead. The one remaining use, the cloth
flag in shared/cloth.js, is grandfathered here, and this count only goes down.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
ALLOWED = "guiding-map/shared/cloth.js"
NEEDLES = ("<foreignObject", "createElementNS(SVG, 'foreignObject')", "foreignObject")


def test_no_html_in_svg_outside_the_one_allowed_file():
    base = ROOT / "guiding-map"
    offenders = []
    for path in sorted(base.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if any(part == "node_modules" for part in path.parts):
            continue
        if rel in ("guiding-map/index.html",) or rel.startswith("guiding-map/vantage/"):
            continue
        if rel == ALLOWED:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        if any(needle in text for needle in NEEDLES):
            offenders.append(rel)
    assert not offenders, "foreignObject found outside guiding-map/shared/cloth.js: " + ", ".join(offenders)
