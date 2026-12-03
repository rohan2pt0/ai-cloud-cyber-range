"""The docs home looks as calm and premium as the apps (docs-premium-look, slice 1): the stylesheet carries the shared
display serif and text sans by value and styles the hero in both themes, the home opens with one hero of one promise, one
sentence and exactly one primary action, and the hero type stays calm on a phone."""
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
