"""Every storefront page gets a Content-Security-Policy line (queue nbfc-csp-headers): each folder under website/ that
ships an index.html (and the home page) is served by a path rule in website/_headers, and the /nbfc/ policy must match the /personal/ one,
reached through a /nbfc/* glob that covers every page in that folder."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
WEBSITE = ROOT / "website"
HEADERS = WEBSITE / "_headers"

EXCLUDE = {"app", "vantage", "command", "docs", "portal", "shared", "img", "tests"}


def parse_headers(path):
    rules = {}
    current = None
    for raw in path.read_text("utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if not raw[:1].isspace():
            current = line
            rules.setdefault(current, {})
        elif current is not None and ":" in line:
            name, _, value = line.partition(":")
            rules[current][name.strip()] = value.strip()
    return rules


def storefronts():
    return sorted(
        item.name
        for item in WEBSITE.iterdir()
        if item.is_dir()
        and item.name not in EXCLUDE
        and (item / "index.html").is_file()
    )


def matches_glob(path, rule):
    if rule.endswith("/*"):
        return path.startswith(rule[:-1])
    return path == rule


def test_every_storefront_has_a_csp():
    headers = parse_headers(HEADERS)
    assert (WEBSITE / "index.html").is_file()
    assert "/" in headers and "Content-Security-Policy" in headers["/"], "the home page has no Content-Security-Policy"
    for folder in storefronts():
        candidates = (f"/{folder}/", f"/{folder}/*")
        assert any(
            rule in headers and "Content-Security-Policy" in headers[rule]
            for rule in candidates
        ), f"{folder} has no path rule with a Content-Security-Policy"


def test_nbfc_policy_matches_personal():
    headers = parse_headers(HEADERS)
    assert "/nbfc/*" in headers, "no /nbfc/* rule in website/_headers"
    assert (
        headers["/nbfc/*"]["Content-Security-Policy"]
        == headers["/personal/"]["Content-Security-Policy"]
    )


def test_nbfc_glob_covers_the_sample_page():
    headers = parse_headers(HEADERS)
    rule = "/nbfc/*"
    assert rule in headers, "no /nbfc/* rule in website/_headers"
    assert matches_glob("/nbfc/sample.html", rule)
    assert (WEBSITE / "nbfc" / "sample.html").is_file()
