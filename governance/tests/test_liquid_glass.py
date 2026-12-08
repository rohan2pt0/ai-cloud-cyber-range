"""Liquid glass (owner 2026-12-08: "all design materials have a look like a liquid glass with great fluidity and texture and
lights and feel and transparency"). ONE material, in the shared look (guiding-map/shared/lux.css, between the liquid-glass
markers), with its tokens in governance/design.json, inside the glass-and-clarity rule: it reads with no blur at all, it
has a solid way back under reduced transparency, more contrast or no backdrop-filter, and it rests under reduced motion.
"""
import importlib.util
import json
import pathlib
import re

REPO = pathlib.Path(__file__).resolve().parent.parent.parent
LUX = (REPO / "guiding-map" / "shared" / "lux.css").read_text("utf-8")
DESIGN = json.loads((REPO / "governance" / "design.json").read_text("utf-8"))


def block() -> str:
    m = re.search(r"/\* liquid-glass:start.*?\*/(.*?)/\* liquid-glass:end \*/", LUX, re.S)
    assert m, "lux.css carries the liquid-glass block between its markers"
    return m.group(1)


def _rgba(s: str) -> tuple[float, float, float, float]:
    m = re.match(r"rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([.\d]+)\s*\)", s)
    assert m, s
    return int(m[1]), int(m[2]), int(m[3]), float(m[4])


def _hex(s: str) -> tuple[int, int, int]:
    s = s.lstrip("#")
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


def _lum(c) -> float:
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2])


def _contrast(a, b) -> float:
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def test_one_material_with_every_part():
    b = block()
    assert re.search(r"\.sx-liquid\{[^}]*backdrop-filter:blur\(", b), "a frosted body"
    assert "var(--sx-tx" in b and "var(--sx-ty" in b, "light that follows the hand (shared/touch.js)"
    assert re.search(r"\.sx-liquid::before\{[^}]*mask", b), "a rim of light where the edge catches it"
    assert "feTurbulence" in b or "var(--sx-velvet)" in b, "a faint texture"
    springs = [float(x) for x in re.findall(r"cubic-bezier\([.\d]+,([.\d]+),", b)]
    assert any(y > 1 for y in springs), "motion with a spring that settles"
    assert re.search(r"\.sx-liquid:active", b), "a press answers at once"


def test_both_themes_and_tokens_come_from_design_json():
    tok = DESIGN["premium"].get("liquid_glass")
    assert tok and set(tok) >= {"dark", "light"}, "design.json premium.liquid_glass holds the tokens"
    b = block()
    light = re.search(r":root\{([^}]*)\}", b)                        # the lux convention: light by default ...
    dark = re.search(r'html\[data-theme="dark"\]\{([^}]*)\}', b)    # ... dark when the app says so
    assert light and dark, "both themes"
    for name, val in tok["dark"].items():
        assert f"{name}:{val}" in dark.group(1), f"dark {name} is design.json's"
    for name, val in tok["light"].items():
        assert f"{name}:{val}" in light.group(1), f"light {name} is design.json's"


def test_reads_with_no_blur_at_all():
    # Safari never reports reduced transparency: the tint alone must carry the text, over the worst backdrop.
    ink = {"dark": _hex(DESIGN["premium"]["tokens"]["dark"]["--ink"]), "light": _hex(DESIGN["premium"]["tokens"]["light"]["--ink"])}
    worst = {"dark": (255, 255, 255), "light": (0, 0, 0)}                # a white page under dark glass, a black one under light
    for theme in ("dark", "light"):
        r, g, bl, a = _rgba(DESIGN["premium"]["liquid_glass"][theme]["--sx-lg-tint"])
        under = worst[theme]
        seen = tuple(round(c * a + u * (1 - a)) for c, u in zip((r, g, bl), under))
        assert _contrast(ink[theme], seen) >= 4.5, f"{theme} glass with no blur over {under}: {_contrast(ink[theme], seen):.2f}"


def test_a_solid_way_back():
    b = block()
    rt = re.search(r"prefers-reduced-transparency:\s*reduce\)\{(.*?)\}\s*\}", b, re.S)
    assert rt and "backdrop-filter:none" in rt.group(1) and "--sx-lg-solid" in rt.group(1)
    assert re.search(r"@supports not \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)", b)
    assert re.search(r"prefers-contrast:\s*more", b)
    rm = re.search(r"prefers-reduced-motion:\s*reduce\)\{(.*?)\}\s*\}", b, re.S)
    assert rm and "transition:none" in rm.group(1)
    spec = importlib.util.spec_from_file_location("clarity", REPO / "lifecycle" / "clarity.py")
    clarity = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(clarity)
    assert clarity.glass_problems(b) == [], "fitness glass-and-clarity passes on the block by itself"


def test_the_estate_map_wears_it():
    spec = importlib.util.spec_from_file_location("estate_map", REPO / "tools" / "estate_map.py")
    em = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(em)
    out = em.build(REPO)
    assert block().strip() in out, "the map inlines the shared block, not a private copy"
    assert "window.SXTouch" in out, "and shared/touch.js, so the light follows the hand"
    for sel in ('id="sheet" class="sx-liquid', 'class="zb sx-liquid"', 'class="fold sx-liquid"', '<summary class="sx-liquid"'):
        assert sel in out, sel
    assert not re.search(r"\.glass\{", out), "no private glass left in the map"
