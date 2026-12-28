"""The docs look as calm and premium as the apps (docs-premium-look): slice 1 gives the home one hero of one promise, one
sentence and exactly one primary action on the shared serif and sans; slice 2 gives every page body a quiet measure and
type, the serif on h2 and h3, and the shared card radius and hairline border on admonitions, tables and code in both
themes."""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
CSS = (ROOT / "docs" / "stylesheets" / "premium.css").read_text("utf-8")
HOME = (ROOT / "docs" / "index.md").read_text("utf-8")


def test_the_stylesheet_carries_the_shared_type_tokens_and_the_hero_in_both_themes():
    assert "--sx-serif:" in CSS, "the shared display serif token"
    assert "--sx-sans:" in CSS, "the shared text sans token"
    for scheme in ("default", "slate"):
        assert re.search(r'\[data-md-color-scheme="%s"\]\s+\.sx-docs-hero\s*\{' % scheme, CSS), \
            f"the hero is styled for {scheme}"


def test_the_home_opens_with_one_calm_hero():
    m = re.search(r'<div class="sx-docs-hero"[^>]*>(.*?)</div>', HOME, re.S)
    assert m, "the home opens with no hero"
    hero = m.group(1)
    assert HOME.index('class="sx-docs-hero"') < HOME.index("<!-- features:start -->"), "the hero sits above everything"
    assert len(re.findall(r'^#\s+\S', hero, re.M)) == 1, "one promise heading"
    links = re.findall(r'\[[^\]]+\]\(([^)]+)\)\{[^}]*md-button--primary[^}]*\}', hero)
    assert len(links) == 1 and "get-started" in links[0], "exactly one primary action to getting started"
    body = re.sub(r'^#\s+.*$', '', hero, flags=re.M)             # drop the promise heading
    body = re.sub(r'\[[^\]]+\]\([^)]+\)\{[^}]*\}', '', body)      # drop the action link
    sentences = [s for s in re.split(r"[.!?]", " ".join(body.split())) if s.strip()]
    assert len(sentences) == 1, "one sentence"


def test_the_hero_type_stays_calm_on_a_phone():
    m = re.search(r'@media\s*\(\s*max-width\s*:\s*600px\s*\)\s*\{(.*?)\n\}', CSS, re.S)
    assert m, "a max-width:600px phone block"
    rule = re.search(r'[^{}]*h1[^{}]*\{[^}]*font-size\s*:\s*([\d.]+)rem', m.group(1), re.S)
    assert rule, "the phone block sizes h1"
    assert float(rule.group(1)) <= 2.0, "h1 stays at or under 2rem on a phone"


def test_the_shared_colour_tokens_and_the_chrome_carry_the_same_type():
    for scheme in ("default", "slate"):
        block = re.search(r'\[data-md-color-scheme="%s"\]\s*\{([^}]*)\}' % scheme, CSS)
        assert block, f"{scheme} carries the shared colour tokens"
        for token in ("--sx-bg", "--sx-card", "--sx-ink", "--sx-mut", "--sx-line", "--sx-accent"):
            assert re.search(token + r"\s*:", block.group(1)), f"{scheme} defines {token}"
        hero = re.search(r'\[data-md-color-scheme="%s"\]\s+\.sx-docs-hero\s*\{([^}]*)\}' % scheme, CSS)
        assert hero and "var(--sx-card)" in hero.group(1) and "var(--sx-line)" in hero.group(1), \
            f"the {scheme} hero uses the shared tokens"
    assert re.search(r'\.md-header,\s*\.md-nav,\s*\.md-tabs,\s*\.md-search,\s*\.md-footer[^{]*\{[^}]*font-family\s*:\s*var\(--sx-sans\)', CSS), \
        "the docs chrome takes the shared sans"
    assert re.search(r'\.md-header__title\s*\{[^}]*font-family\s*:\s*var\(--sx-serif\)', CSS), "the docs name takes the serif"
    assert re.search(r'\.md-typeset\s+\.md-button\s*\{[^}]*min-height\s*:\s*44px', CSS), "tap targets are 44px"


def test_the_page_body_reads_calm_and_premium():
    body = re.search(r'\.md-typeset\s*\{([^}]*)\}', CSS)
    assert body, "the page body is styled"
    rule = body.group(1)
    # The reading measure applies only above phone width: on a phone Material's side margins must stay, or its
    # full-width code blocks push the page sideways (review 2026-12-07).
    assert not re.search(r'max-width\s*:\s*\d', rule) and "margin-inline" not in rule, "no measure or margin override on phones"
    wide = re.search(r'@media\s*\(\s*min-width\s*:\s*600px\s*\)\s*\{\s*\.md-typeset\s*\{([^}]*)\}', CSS)
    measure = wide and re.search(r'max-width\s*:\s*(\d+(?:\.\d+)?)ch', wide.group(1))
    assert measure and float(measure.group(1)) <= 72, "the body measure stays at or under 72ch above phone width"
    assert re.search(r'font-size\s*:\s*17px', rule), "17px body text"
    assert re.search(r'line-height\s*:\s*1\.6', rule), "1.6 line height"

    for tag in ("h2", "h3"):
        assert re.search(r'\.md-typeset\s+%s\b[^{]*\{[^}]*var\(--sx-serif\)' % tag, CSS), \
            f"{tag} uses the serif token"

    for scheme in ("default", "slate"):
        for surface in ("admonition", "table"):
            scoped = re.search(r'\[data-md-color-scheme="%s"\][^{]*%s[^{]*\{([^}]*)\}' % (scheme, surface), CSS)
            assert scoped, f"{scheme} styles {surface}s"
            decl = scoped.group(1)
            assert re.search(r'border-radius\s*:\s*20px', decl), \
                f"{surface}s take the 20px card radius in {scheme}"
            assert re.search(r'border\s*:\s*1px solid', decl), \
                f"{surface}s take a hairline border in {scheme}"

    assert re.search(r'\.md-typeset\s+pre[^{]*\{[^}]*border-radius\s*:\s*20px', CSS), \
        "code blocks carry the shared radius"

    phone = re.search(r'@media\s*\(\s*max-width\s*:\s*600px\s*\)\s*\{(.*?)\n\}', CSS, re.S)
    assert phone, "a max-width:600px phone block"
    h2 = re.search(r'[^{}]*h2[^{}]*\{[^}]*font-size\s*:\s*([\d.]+)rem', phone.group(1), re.S)
    assert h2 and float(h2.group(1)) <= 1.5, "h2 stays at or under 1.5rem on a phone"
