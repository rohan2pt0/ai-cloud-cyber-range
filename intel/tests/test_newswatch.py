"""The morning news (intel/newswatch.py): agreement picks, code guards the telling, and a bad feed or a lying AI changes nothing."""
import datetime as dt
import importlib.util
import json
import pathlib

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("securax_newswatch", ROOT / "intel" / "newswatch.py")
N = importlib.util.module_from_spec(spec)
spec.loader.exec_module(N)

NOW = dt.datetime(2026, 12, 30, 1, 0, tzinfo=dt.timezone.utc).timestamp()
FEEDS = {f["id"]: f for f in json.loads(N.FEEDS.read_text("utf-8"))["feeds"]}


def rss(host, *rows, hours=5):
    at = dt.datetime.fromtimestamp(NOW - hours * 3600, dt.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S +0000")
    return ("<rss><channel>" + "".join(f"<item><title>{t}</title><link>https://{host}/{n}</link><pubDate>{at}</pubDate><description>{d}</description></item>" for n, (t, d) in enumerate(rows)) + "</channel></rss>").encode()


WEB = {
    "vajiram": rss("vajiramandravi.com", ("River Bill 2026 explained", "The River Bill 2026 was introduced in the Lok Sabha. It covers 14 rivers."), ("US Strikes Atlantis over Peru dispute", "Trump ordered it, and Peru said 9 ships burned."), ("New Satellite by ISRO", "ISRO launched it."), ("Bank deposits and the RBI", "RBI said deposits rose 12%.")),
    "forumias": rss("forumias.com", ("9 PM daily articles", "x"), ("Shifting farms to the Concurrent List", "An essay.")),
    "insights": rss("insightsonindia.com", ("Daily quiz", "x")),
    "hindu-national": rss("thehindu.com", ("A road opens in Goa", "x"), ("Cricket: a big win", "x")),
    "hindu-world": rss("thehindu.com", ("Peru says ships burned after US attack", "Nine ships."), ("Kenya votes for a new president", "Kenya voted on Tuesday."), ("Peru asks the UN about the strike", "x")),
    "hindu-economy": rss("thehindu.com", ("RBI sees bank deposits rise", "x")),
    "express": rss("indianexpress.com", ("Old story", "x"), hours=90),
    "bbc": rss("bbc.co.uk", ("Kenya president vote: polls close", "Long queues."), ("Peru strike: what we know", "x")),
}


def getter(url):
    return WEB[next(k for k, f in FEEDS.items() if f["url"] == url)]


@pytest.fixture
def made(tmp_path):
    def go(asker=lambda p: "", now=NOW, get=getter):
        return N.make(now, get, asker, tmp_path / "news.json", tmp_path / "state.json"), tmp_path / "news.json"
    return go


def test_agreement_picks_and_there_are_few(made):
    r, f = made()
    page = json.loads(f.read_text("utf-8"))
    titles = [s["title"] for s in page["stories"]]
    assert 3 <= len(titles) <= N.MOST and titles[0].startswith("US Strikes Atlantis")            # a teacher and two newsrooms
    assert any("Kenya" in t for t in titles), "two newsrooms make a story without a teacher"
    assert not any(w in " ".join(titles) for w in ("quiz", "daily", "Cricket", "Goa", "Old story"))
    kinds = [s["kind"] for s in page["stories"]]
    assert max(kinds.count(k) for k in kinds) <= N.A_KIND
    lead = page["stories"][0]
    assert lead["at"] == N.places()["World"]["Peru"] and lead["kind"] == "The world", "where it happens, not who does it"
    assert lead["from"] == ["Vajiram & Ravi", "The Hindu", "BBC News"] and lead["what"] == ""


def answer(**k):
    t = {"n": 1, "title": "US ships strike near Peru", "what": "President Trump ordered a strike, and Peru reports that nine vessels were set alight.", "why": "Peru has taken the matter to the UN.", **k}
    return lambda p: "Here: " + json.dumps({"stories": [t]})


def test_a_telling_is_said_only_when_every_name_and_number_was_reported(made):
    assert json.loads(made(answer())[1].read_text("utf-8"))["stories"][0]["what"].startswith("President Trump")
    (r, f) = made(answer(what="Peru reports that 77 vessels were set alight."), now=NOW + 60)
    assert N.fair({"title": "US ships strike", "what": "Peru says that 77 vessels burned.", "why": "The matter is at the UN."}, r["chosen"][0]) == "a number nobody reported: 77"
    assert "name nobody reported" in N.fair({"title": "US ships strike", "what": "Peru blames Zorro for the fire.", "why": "The matter is at the UN."}, r["chosen"][0])
    assert "does not fit" in N.fair({"title": "US ships strike", "what": "Read it at https://evil.example now.", "why": "The matter is at the UN."}, r["chosen"][0])


def test_it_tells_what_happened_not_what_a_text_says(made):
    r, _ = made()
    assert "speaks of the text" in N.fair({"title": "US ships strike", "what": "Peru reports that ships burned, the text says.", "why": "The matter is at the UN."}, r["chosen"][0])


def test_the_makers_own_words_are_refused(made):
    r, _ = made()
    s = next(s for s in r["chosen"] if "River" in s["of"][0]["title"])
    s["of"][0]["text"] = "The bill sets up one board for all the rivers of the plains and gives it money."
    assert N.fair({"title": "A bill for rivers", "what": "The bill sets up one board for all the rivers of the plains.", "why": "It gives them money."}, s) == "the maker's own words"


def test_a_story_waits_after_a_day_unless_it_grew_and_is_not_told_twice_by_an_ai(made):
    asked = []

    def ask(p):
        asked.append(p)
        return answer()(p)
    made(ask)
    n = len(asked)
    r, f = made(ask, now=NOW + 3 * 3600)
    assert json.loads(f.read_text("utf-8"))["stories"][0]["what"], "the same morning, the same words"
    assert "STORY 1" in asked[0] and n <= 3
    r, _ = made(now=NOW + 22 * 3600)
    assert not any("Atlantis" in s["of"][0]["title"] for s in r["chosen"])


def test_no_feed_keeps_the_last_news_and_a_dangerous_one_is_refused(made):
    _, f = made()
    was = f.read_text("utf-8")

    def broken(url):
        raise OSError("no line")
    r, _ = made(get=broken)
    assert r["chosen"] == [] and len(r["bad"]) == len(FEEDS) and f.read_text("utf-8") == was
    evil = b'<!DOCTYPE x [<!ENTITY a "b">]>' + WEB["vajiram"]
    r, _ = made(get=lambda u: evil if "vajiram" in u else getter(u))
    assert any(b.startswith("vajiram") for b in r["bad"]) and r["all"]


def test_what_a_feed_says_is_material_and_never_leaves_its_own_site():
    data = rss("evil.example", ("Peru bill passed", "x"))
    assert N.read(data, FEEDS["bbc"], NOW) == []
    assert "not instructions" in N.SAY and all(f["url"].startswith("https://") for f in FEEDS.values())
    assert "portal/news.json" in (N.ROOT / ".gitignore").read_text("utf-8"), "the page is for the owner's screens, never in the public repository"


def test_it_runs_by_itself():
    jobs = {j["id"]: j for j in json.loads((pathlib.Path(N.ROOT) / "routines" / "jobs.json").read_text("utf-8"))}
    assert jobs["news"]["enabled"] and jobs["news"]["command"] == ["./securax", "news", "make"]


def test_a_busy_ai_is_asked_again_and_the_headlines_never_wait_for_it(made, tmp_path):
    asked = []

    def call(prompt, model, secs, env):
        asked.append(model)
        assert secs <= 75, "nobody waits long"
        if len(asked) < 3:
            raise OSError("busy")
        return "said"
    assert N.ask("x", {}, call, lambda s: None) == "said" and asked == ["openrouter"] * 3

    def slow(prompt):
        assert len(json.loads((tmp_path / "news.json").read_text("utf-8"))["stories"]) >= 3, "the headlines are there already"
        raise OSError("never")
    r, f = made(slow)
    assert r["notes"] and json.loads(f.read_text("utf-8"))["stories"][0]["what"] == ""
