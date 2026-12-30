"""Kind when something goes wrong (principle `kind-in-trouble`, owner 2026-12-29): what happened, what is safe, one thing to do; and the page comes
when everything behind it is down."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
KIND = ROOT / "local/compose/door-edge/kind"
DOOR = (ROOT / "local/compose/front-door.conf.template").read_text("utf-8")
PAGES = ["resting", "busy", "lost"]


def words(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.split("<main>")[1].split("</main>")[0])).strip()


def test_each_page_says_little_and_the_right_things():
    for p in PAGES:
        h = (KIND / f"{p}.html").read_text("utf-8")
        w = words(h)
        assert len(w.split()) <= 40, (p, w)
        assert re.search(r"is safe|[Nn]othing (of yours )?is lost", w), (p, w)
        assert not re.search(r"\b(error|oops|uh-oh|sorry|invalid|fail\w*|illegal|[45]\d\d)\b", w, re.I), (p, w)
        assert h.count("<h1>") == 1 and 'lang="en"' in h
        first = re.search(r'<div class="do">\s*<a [^>]*>([^<]+)', h)
        assert first, p
        pic = re.search(r'<img class="pic" src="/kind/([\w.]+)" alt="([^"]{12,})"', h)
        assert pic and (KIND / pic[1]).stat().st_size < 160_000, p


def test_it_comes_from_the_web_server_itself_and_needs_nobody():
    for f in KIND.iterdir():
        if f.suffix in (".html", ".css", ".js"):
            assert not re.search(r'(?:src|href)="(?:https?:)?//|url\(', f.read_text("utf-8")), f.name
    assert "location ^~ /kind/" in DOOR and "try_files $uri @plain" in DOOR and "Try again in a minute" in DOOR
    for place in ("/door/", "/send/", "/theatre/", "/range/", "/"):
        block = DOOR.split(f"location {'^~ ' if place != '/' else ''}{place} {{")[1].split("\n    }")[0]
        assert "error_page 500 502 504 =503 /kind/resting.html;" in block, place


def test_it_tries_again_by_itself_and_ever_more_slowly():
    js = (KIND / "kind.js").read_text("utf-8")
    assert "location.reload()" in js and "Math.min(30000" in js
    for p in ("resting", "busy"):
        assert "/kind/kind.js" in (KIND / f"{p}.html").read_text("utf-8")
    assert "prefers-reduced-motion:reduce" in (KIND / "kind.css").read_text("utf-8")


def test_the_principle_is_shared_and_the_photographs_are_credited():
    p = [x for x in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"] if x["id"] == "kind-in-trouble"][0]
    assert "no picture, no joke" in p["text"]
    assert "`kind-in-trouble`" in (ROOT / "AGENTS.md").read_text("utf-8")
    notes = (ROOT / "THIRD-PARTY-NOTICES.md").read_text("utf-8")
    for who in ("André Spieker", "E+N Photographies", "Matthew Wiebe", "Paul Earle"):
        assert who in notes, who


def test_a_failed_tap_or_lock_says_what_is_safe_in_every_language_and_shows_no_raw_error():
    kit = (ROOT / "guiding-map/kit/core.js").read_text("utf-8")
    assert "What you saved is safe" in kit and '"core.failed", "That did not work: "' not in kit
    assert "<p>\" + K.esc(e.message)" not in kit, "a screen that breaks shows no code"
    assert kit.count("That did not unlock.") == kit.count("That did not unlock. Nothing is lost.") >= 3
    assert "That did not unlock. Nothing is lost." in (ROOT / "guiding-map/ops.js").read_text("utf-8")
    for lang, safe, lost in (("hi", "सुरक्षित", "खोया नहीं"), ("mr", "सुरक्षित", "हरवलेले नाही")):
        say = json.loads((ROOT / f"guiding-map/kit/i18n/{lang}.json").read_text("utf-8"))["strings"]
        assert safe in say["core.failed"] and lost in say["lock.failed"]
