"""The product site on a phone, three small fixes (owner 2026-12-07; queue mark-diamond-everywhere, slice 3 of 3).

A person on a phone saw three things: the menu button carried a stray chevron beside its two clean lines (a generic
summary rule in the shared look reached `.menu summary`), the explainer's opening line fought the Milky Way behind it, and
the demo panels still used emoji ticks and crosses where the rest of the estate uses line icons. This holds the three.

* no stylesheet rule that draws a summary chevron applies to `.menu summary` (the cascade is worked out here, the way a
  browser would: specificity first, then source order);
* the explainer hero paragraph sits on a soft dark scrim (a radial gradient that fades, not a box) so it keeps at least
  4.5:1 contrast;
* no visible check or cross (U+2714, U+2716) remains in website/index.html or website/explainer/index.html: each is an
  inline line-icon SVG with aria-hidden, in the style the estate's Govern page uses (stroke currentColor, 1.6, round caps).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = ROOT / "website"
# The three stylesheets a storefront page links, in the order it links them (the cascade depends on it). The shared look is
# read from its one source, guiding-map/shared/lux.css; website/build.sh copies it to website/shared/ at build time.
STYLESHEETS = (SITE / "site.css", ROOT / "guiding-map" / "shared" / "lux.css", SITE / "page.css")


def parse_css(css: str) -> list[tuple[str, dict]]:
    """Every rule as (selector, {property: value}), in source order. @media/@supports blocks are flattened: the media
    condition does not change whether a chevron rule reaches `.menu summary` here, and flattening keeps source order."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    rules: list[tuple[str, dict]] = []

    def walk(text: str) -> None:
        i = 0
        buf = ""
        while i < len(text):
            ch = text[i]
            if ch == "{":
                prelude = buf.strip()
                depth, j = 1, i + 1
                while j < len(text) and depth:
                    depth += text[j] == "{"
                    depth -= text[j] == "}"
                    j += 1
                body = text[i + 1:j - 1]
                if prelude.startswith("@"):
                    if prelude.split()[0] in ("@media", "@supports", "@layer", "@container"):
                        walk(body)
                else:
                    decls = {}
                    for d in body.split(";"):
                        if ":" in d:
                            k, v = d.split(":", 1)
                            decls[k.strip().lower()] = v.strip()
                    rules.append((prelude, decls))
                buf = ""
                i = j
            else:
                buf += "" if ch == "}" else ch
                i += 1

    walk(css)
    return rules


def split_compounds(sel: str) -> list[str]:
    """Split one selector into its compound parts (on `>` or whitespace), never inside :not(...)."""
    parts, buf, depth = [], "", 0
    for ch in sel:
        depth += ch == "("
        depth -= ch == ")"
        if depth == 0 and (ch == ">" or ch.isspace()):
            if buf.strip():
                parts.append(buf.strip())
            buf = ""
        else:
            buf += ch
    if buf.strip():
        parts.append(buf.strip())
    return parts


def compound_is_details_menu(c: str) -> bool:
    """Could this compound be a `<details class="menu">` (closed)? The target menu is closed on a phone."""
    tag = re.match(r"[a-zA-Z][\w-]*", c)
    if tag and tag.group(0) != "details":
        return False
    required = set(re.findall(r"\.([\w-]+)", re.sub(r":not\([^)]*\)", "", c)))
    if not required <= {"menu"}:
        return False
    for neg in re.findall(r":not\(([^)]*)\)", c):
        if "menu" in re.findall(r"\.([\w-]+)", neg):
            return False
    return "[open]" not in c


def matches_menu_summary_after(sel: str) -> list[str]:
    """The selector parts that target the ::after of the `.menu` summary, in this checkout's markup."""
    out = []
    for part in sel.split(","):
        part = part.strip()
        if "::after" not in part and ":after" not in part:
            continue
        compounds = split_compounds(re.sub(r"::?after", "", part))
        if len(compounds) < 2 or "summary" not in compounds[-1]:
            continue
        if compound_is_details_menu(compounds[-2]):
            out.append(part)
    return out


def specificity(sel: str) -> tuple:
    """(ids, classes/attrs/pseudo-classes, elements/pseudo-elements); :not() counts as its argument."""
    ids = len(re.findall(r"#[\w-]+", sel))
    pe = len(re.findall(r"::[\w-]+", sel))
    cls = len(re.findall(r"\.[\w-]+", sel)) + len(re.findall(r"\[[^\]]*\]", sel))
    cls += len(re.findall(r"(?<!:):(?!:)[\w-]+", sel)) - len(re.findall(r"(?<!:):not\b", sel))
    els = len(re.findall(r"(?<![\w.#:\-\[])([a-zA-Z][\w-]*)", sel))
    return (ids, cls, pe + els)


def effective(rules: list[tuple[str, dict]], prop: str):
    """The value a browser would use for `prop` on `.menu summary::after`: highest specificity, then latest wins."""
    best = None
    for order, (sel, decls) in enumerate(rules):
        if prop not in decls:
            continue
        parts = matches_menu_summary_after(sel)
        if not parts:
            continue
        spec = max(specificity(p) for p in parts)
        if best is None or (spec, order) >= (best[0], best[1]):
            best = (spec, order, decls[prop])
    return best[2] if best else None


def test_no_summary_chevron_reaches_the_menu_button():
    rules = []
    for path in STYLESHEETS:
        rules += parse_css(path.read_text("utf-8"))
    for prop in ("mask", "-webkit-mask"):
        value = effective(rules, prop)
        assert value in (None, "none") or "url(" not in value, (
            f"a chevron {prop} still applies to .menu summary::after: {value}")
    # the two clean lines the menu button is supposed to draw are still declared
    assert effective(rules, "content") in ('""', "''")


def _hex(value: str) -> tuple:
    value = value.strip().lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def _lin(c: float) -> float:
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _lum(rgb: tuple) -> float:
    return 0.2126 * _lin(rgb[0]) + 0.7152 * _lin(rgb[1]) + 0.0722 * _lin(rgb[2])


def _ratio(a: tuple, b: tuple) -> float:
    la, lb = _lum(a), _lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def test_the_explainer_hero_line_sits_on_a_soft_dark_scrim():
    explainer = (SITE / "explainer" / "index.html").read_text("utf-8")
    assert re.search(r'class="hero sx-sky"', explainer) and 'class="lead"' in explainer, "the explainer hero line"
    rules = parse_css((SITE / "page.css").read_text("utf-8"))
    scrim = None
    for sel, decls in rules:
        parts = [p.strip() for p in sel.split(",")]
        if any(".hero" in p and "lead" in p for p in parts):
            bg = decls.get("background") or decls.get("background-image") or ""
            if "radial-gradient" in bg:
                scrim = bg
    assert scrim, "the explainer hero paragraph needs a radial-gradient scrim behind it, not a plain box"
    assert "transparent" in scrim, "the scrim must fade to nothing, never read as a box"
    tokens = dict(re.findall(r"(--[\w-]+):([^;]+)", re.search(r":root\{([^}]*)\}", (SITE / "site.css").read_text("utf-8")).group(1)))
    lead = _hex(tokens["--on-night-mut"])
    base = _hex(tokens["--night"])
    stops = re.findall(r"rgba\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\)", scrim)
    assert stops, "the scrim needs a dark rgba colour"
    r, g, b, a = max(stops, key=lambda s: float(s[3]))
    af = float(a)
    dark = tuple(round(af * int(c) + (1 - af) * n) for c, n in zip((r, g, b), base))
    assert _ratio(lead, dark) >= 4.5, f"the hero line is {_ratio(lead, dark):.2f}:1 on its scrim"


def test_the_demo_panels_use_line_icons_not_emoji():
    pages = {"website/index.html": (SITE / "index.html"),
             "website/explainer/index.html": (SITE / "explainer" / "index.html")}
    for rel, path in pages.items():
        text = path.read_text("utf-8")
        for char, name in (("\u2714", "check"), ("\u2716", "cross")):
            assert char not in text, f"{rel} still shows the {name} emoji {char!r}"
        for entity in ("&#10004;", "&#10006;", "&#x2714;", "&#x2716;"):
            assert entity not in text, f"{rel} still shows {entity}"
    # index.html's demo panel: the redaction line carries a line-icon tick
    index = pages["website/index.html"].read_text("utf-8")
    at = index.index("The model sees")
    panel = index[index.rindex('<div class="ok">', 0, at):index.index("</div>", at)]
    assert "<svg" in panel and 'aria-hidden="true"' in panel, "the redaction tick should be an inline line icon"
    # explainer's demo panel: a tick and a cross, both line icons
    ex = pages["website/explainer/index.html"].read_text("utf-8")
    flow = ex[ex.index('class="flow'):ex.index("</ol>")]
    assert flow.count("<svg") >= 2, "the demo panel's tick and cross should both be line icons"
    for icon in re.findall(r"<svg[^>]*>.*?</svg>", flow, re.S):
        assert 'stroke="currentColor"' in icon and 'stroke-width="1.6"' in icon and 'stroke-linecap="round"' in icon, icon
