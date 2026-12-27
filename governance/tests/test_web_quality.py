"""The owner's rule ten-out-of-ten (2026-12-27): the crawler sees each fault, the floors stay high, and the published Life OS sends its program apart
without losing anything: the same code, the same languages, and an offline copy."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import pwa_publish  # noqa: E402
import web_quality as wq  # noqa: E402

RULES = json.loads(wq.RULES.read_text("utf-8"))
GOOD = ('<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>{t}</title><meta name="description" '
        'content="A page that says in one plain sentence what it is for."></head><body><main><h1>x</h1><svg><title>drawn</title></svg><img src="a.png" alt=""></main></body></html>')


def site(tmp_path, **pages):
    for name, html in pages.items():
        (tmp_path / f"{name}.html").write_text(html, "utf-8")
    return tmp_path


def test_a_good_page_passes_and_each_fault_is_named(tmp_path):
    good = GOOD.format(t="One")
    assert wq.look(site(tmp_path, a=good, b=GOOD.format(t="Two")), RULES) == []
    faults = {"no title": good.replace("<title>One</title>", ""), "no description": re.sub(r'<meta name="description"[^>]*>', "", good), "its language": good.replace(' lang="en"', ""),
              "zooming in": good.replace("width=device-width", "width=device-width,user-scalable=no"), "no words": good.replace(' alt=""', ""), "main part": good.replace("main>", "div>"),
              "no viewport": re.sub(r'<meta name="viewport"[^>]*>', "", good)}
    for word, html in faults.items():
        assert any(word in x and x.startswith("a.html") for x in wq.look(site(tmp_path, a=html), RULES)), word
    assert any("share the title" in x for x in wq.look(site(tmp_path, a=good, b=good), RULES))
    canon = '<link rel="canonical" href="https://x.example/"></head>'
    assert any("claim the address" in x for x in wq.look(site(tmp_path, a=good.replace("</head>", canon), b=GOOD.format(t="Two").replace("</head>", canon)), RULES))


def test_a_large_program_in_the_way_is_seen(tmp_path):
    (tmp_path / "big.js").write_bytes(bytes(pathlib.Path(wq.__file__).read_bytes()) + __import__("os").urandom(200_000))
    page = GOOD.format(t="One").replace("</head>", '<script src="big.js"{}></script></head>')
    assert any("before anything is shown" in x for x in wq.look(site(tmp_path, a=page.format("")), RULES))
    assert not wq.look(site(tmp_path, a=page.format(" defer")), RULES)


def test_the_floors_are_high_and_every_app_has_one():
    for path in ("/", "/docs/", "/app/", "/app/hub.html", "/command/", "/vantage/", "/help/start/"):
        f = RULES["lighthouse"][path]
        assert f["accessibility"] == f["seo"] == f["best-practices"] == 100 and f["performance"] >= (60 if path == "/app/" else 90)
    flow = (ROOT / ".github" / "workflows" / "docs.yml").read_text("utf-8")
    assert "tools/web_quality.py website --speed" in flow, "every build is measured"
    assert '"lighthouse": "13.9.1"' in (ROOT / "tools" / "lighthouse" / "package.json").read_text("utf-8")


def test_the_published_life_os_sends_its_program_apart_and_loses_nothing(tmp_path):
    app = tmp_path / "app"
    app.mkdir()
    words = {"hi": {"_meta": {"locale": "hi-IN"}, "strings": {"Today": "आज"}}}
    code = 'window.GM_I18N = ' + json.dumps(words, ensure_ascii=False) + ';\nwindow.GM_I18N_MORE = ["ta"];\n/*' + "x" * pwa_publish.SPLIT_FROM + '*/var a="<\\/script>";'
    (app / "index.html").write_text("<html><head><title>T</title></head><body><script>small()</script>\n<script>" + pwa_publish._words_apart(code, app / "i18n" / "more") + "</script>\n<script>last()</script></body></html>", "utf-8")
    (app / "sw.js").write_text('const SHELL=["./hub.html"];', "utf-8")
    name = pwa_publish.split(tmp_path)
    page, prog = (app / "index.html").read_text("utf-8"), (app / name).read_text("utf-8")
    assert re.fullmatch(r"ops\.[0-9a-f]{12}\.js", name) and prog.endswith('var a="</script>";') and "window.GM_I18N = {}" in prog
    assert json.loads((app / "i18n" / "more" / "hi.json").read_text("utf-8")) == words["hi"] and '["hi", "ta"]' in prog
    assert page.index("small()") < page.index(f'<script src="{name}" onerror="gmOpsLost()">') < page.index("last()"), "the order of the parts is the same"
    assert f'"./{name}","./hub.html"' in (app / "sw.js").read_text("utf-8"), "and it is kept for no signal"
    assert "defer" not in page.split("last()")[0].split(name)[-1]


def test_the_app_comes_before_its_decoration():
    page = (ROOT / "guiding-map" / "index.html").read_text("utf-8")
    assert "net.saveData" in page and "else if(lean)pics(true)" in page and "!still&&!lean&&localStorage" in page
    ops = (ROOT / "guiding-map" / "ops.js").read_text("utf-8")
    assert "window.renderAll = function () {};" in ops and "finally { window.renderAll = drawn; }" in ops
    docs = (ROOT / "mkdocs.yml").read_text("utf-8")
    stand_in = ROOT / "docs" / re.search(r"\n  - (javascripts/mermaid-[\d.]+\.min\.js)", docs).group(1)   # what every page loads
    assert stand_in.stat().st_size < 4000 and "extra_javascript" in docs and ".full.js" not in docs.split("theme:")[0].split("\n  - ")[1].split("#")[0]
    assert stand_in.with_name(stand_in.name.replace(".min.js", ".full.js")).stat().st_size > 500_000, "the real program, fetched by the first diagram"


def test_only_the_life_os_may_draw_its_main_part_later_and_lighthouse_still_checks_it():
    r = json.loads((ROOT / "governance" / "web_quality.json").read_text("utf-8"))
    assert r["main_drawn_by_the_program"] == ["app/index.html"] and r["lighthouse"]["/app/"]["accessibility"] == 100
    assert 'main.setAttribute("role", "main")' in (ROOT / "guiding-map" / "ops.js").read_text("utf-8")
