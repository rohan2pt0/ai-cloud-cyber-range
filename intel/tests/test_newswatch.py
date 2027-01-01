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


def test_a_refused_telling_is_told_which_words_were_copied_and_ends_with_the_headline_alone(made):
    r, _ = made()
    s = {"of": [{"name": "A", "role": "wide", "title": "Bill for rivers", "text": "The bill sets up one board for all the rivers of the plains and gives it money."}]}
    copy = {"n": 1, "title": "A bill for rivers", "what": "The bill sets up one board for all the rivers of the plains.", "why": "It gives them money."}
    good = {**copy, "what": "One new board would look after rivers."}
    asked = []

    def ask(p):
        asked.append(p)
        return json.dumps({"stories": [copy if len(asked) < 3 else good]})
    notes = N.tell([s], ask)
    assert s["say"]["what"] == good["what"] and len(asked) == 3 and len(notes) == 2
    assert '"the bill sets up one board for all the rivers of the plains"' in asked[1]
    assert "gives it money" in asked[1] and "gives it money" not in asked[2], "the last try sees only the headlines"
    s2 = {"of": s["of"]}
    assert len(N.tell([s2], lambda p: json.dumps({"stories": [copy]}))) == 3 and "say" not in s2, "never said just because it was tried often"


def test_a_story_already_told_is_not_sent_again(made):
    a = {"of": [{"name": "A", "role": "wide", "title": "Bill for rivers", "text": "A board."}]}
    b = {"of": [{"name": "B", "role": "wide", "title": "Ships burn off Peru", "text": "Two ships."}]}
    asked = []

    def ask(p):
        asked.append(p)
        return json.dumps({"stories": [{"n": 1, "title": "Bill for rivers", "what": "One board is planned.", "why": "It is about rivers."},
                                       {"n": 2, "title": "Ships burn off Peru", "what": "Ships of Zorro burned." if len(asked) == 1 else "Two ships burned.", "why": "It was off Peru."}]})
    N.tell([a, b], ask)
    assert a["say"] and b["say"] and "STORY 1" not in asked[1] and "Leave that name out" in asked[1]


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


# In Hindi and Marathi
SAID = {"title": "Bank holds rates", "what": "The bank kept its rate at 5.25 percent. Two of six members wanted a cut.", "why": "Home loans stay as they are."}
HI = {"title": "बैंक ने दरें नहीं बदलीं", "what": "बैंक ने अपनी दर 5.25 प्रतिशत पर रखी है। छह में से दो सदस्य कटौती चाहते थे।", "why": "घर के कर्ज़ की किस्त वही रहेगी।"}
MR = {"title": "बँकेने दर बदलले नाहीत", "what": "बँकेने आपला दर 5.25 टक्के ठेवला आहे. सहापैकी दोन सदस्यांना कपात हवी होती.", "why": "घरकर्जाचे हप्ते आहेत तेवढेच राहतील."}


def test_code_guards_each_language():
    assert N.fair_in(dict(HI), SAID, "hi") == "" == N.fair_in(dict(MR), SAID, "mr")
    assert N.fair_in({**HI, "what": HI["what"].replace("5.25", "५.२५")}, SAID, "hi") == "", "the same number in its own digits"
    for bad, why in (({**HI, "what": HI["what"].replace("5.25", "5.75")}, "numbers"), ({**HI, "title": "Bank ने दरें रोकीं"}, "script"), ({**HI, "what": "दर वही है।"}, "shorter"), ({k: v for k, v in HI.items() if k != "why"}, "fit"), (MR, "not Hindi")):
        assert why in N.fair_in(dict(bad), SAID, "hi")
    assert "not Marathi" in N.fair_in(dict(HI), SAID, "mr")
    t = {**HI, "why": "मन से जोड़ा गया कारण"}
    assert N.fair_in(t, {**SAID, "why": ""}, "hi") == "" and t["why"] == "", "no reason is added in translation"


def stories(n=2):
    return [{"say": dict(SAID)} for _ in range(n)]


def talk(*answers):
    said = iter(answers)
    return lambda prompt, how: json.dumps(next(said), ensure_ascii=False)


def test_a_second_reading_decides_and_a_doubtful_story_is_left_out():
    s = stories()
    both = {"stories": [{"n": 1, **HI}, {"n": 2, **HI}]}
    notes = N.turn(s, "hi", talk(both, {"wrong": [{"n": 2, "why": "says a cut happened"}]}, {"stories": [{"n": 2, **HI}]}, {"wrong": []}))
    assert s[0]["hi"] == s[1]["hi"] == HI and len(notes) == 1
    s = stories(1)
    N.turn(s, "hi", talk(*[{"stories": [{"n": 1, **HI}]}, {"wrong": [{"n": 1}]}] * 3))
    assert "hi" not in s[0]


def test_an_answer_that_is_not_one_never_passes_for_nothing_wrong():
    s = stories(1)
    assert N.turn(s, "mr", talk({"stories": [{"n": 1, **MR}]}, {"fine": True})) and "mr" not in s[0]
    assert N.turn(s, "mr", lambda p, how: "I cannot help with that") and "mr" not in s[0]


def test_the_page_carries_each_language_and_nothing_is_asked_twice(made, tmp_path):
    asked = []

    def turner(prompt, how):
        asked.append(how)
        return "no"
    r = N.page([{"id": "a", "kind": "India", "of": [{"title": "T", "name": "The Hindu", "link": "https://x.test/1"}], "at": None, "say": SAID, "hi": HI}], NOW)
    assert r["stories"][0]["hi"] == HI and "mr" not in r["stories"][0]
    s = [{"say": SAID, "hi": HI, "mr": MR}]
    N.turn(s, "hi", turner)
    N.turn(s, "mr", turner)
    assert asked == []


def test_other_scripts_are_held_too():
    say = {"title": "Bank holds rates", "what": "The bank kept its rate at 5.25 percent. Two wanted a cut.", "why": ""}
    ta = {"title": "வட்டி மாறவில்லை", "what": "வங்கி தன் வட்டியை 5.25 சதவீதத்தில் வைத்தது. இருவர் குறைக்க விரும்பினர்.", "why": ""}
    assert N.fair_in(dict(ta), say, "ta") == "" == N.fair_in({**ta, "what": ta["what"].replace("5.25", "௫.௨௫")}, say, "ta")
    assert "script" in N.fair_in(dict(ta), say, "te") and "numbers" in N.fair_in({**ta, "what": ta["what"].replace("5.25", "5.52")}, say, "ta")
    assert set(N.TONGUES) == set(N.BLOCK) == {"hi", "mr", "gu", "bn", "ta", "te", "kn", "ml", "pa"}


def test_only_the_languages_a_screen_asked_for_are_translated():
    class Got:
        def __init__(self, out):
            self.stdout = out

    def docker(said, box="abc"):
        return lambda cmd, **k: Got(box if cmd[1] == "ps" else said)
    assert N.asked(docker("")) == ("hi", "mr") and N.asked(docker("ta", box="")) == ("hi", "mr")
    assert N.asked(docker("ta mr kn rm-rf ta gu bn te")) == ("hi", "mr", "ta", "kn", "gu"), "three more at most, the last asked for first"

    def gone(*a, **k):
        raise OSError("no docker")
    assert N.asked(gone) == ("hi", "mr")


@pytest.fixture
def purse(monkeypatch, tmp_path):
    monkeypatch.setattr(N, "SPENT", tmp_path / "spent.json")
    return {"NEWS_PAID_RUPEES": "5"}


def test_the_paid_ai_is_asked_only_with_a_yes_and_never_past_the_day(purse, monkeypatch):
    seen = []

    def call(prompt, model, secs, env):
        seen.append(model)
        return "said"
    assert N.ask("x", {"NEWS_PAID_RUPEES": "0"}, call, lambda s: None) == "said" and seen == ["openrouter"], "no yes, no rupee"
    assert N.ask("x", purse, call, lambda s: None) == "said" and seen[-1] == "news"
    N.Purse(purse).pay(4.3)
    assert N.ask("x", purse, call, lambda s: None) == "said" and seen[-1] == "news"
    N.Purse(purse).pay(0.2)
    assert not N.Purse(purse).may() and N.ask("x", purse, call, lambda s: None) == "said" and seen[-1] == "openrouter", "the day is spent: the free one again"
    assert N.Purse(purse, today=lambda: "2099-01-01").may(), "a new day starts at nothing"
    for slip in ("nan", "inf", "-5", "five", "5000"):
        assert not N.Purse({"NEWS_PAID_RUPEES": slip}, today=lambda: "2099-01-01").may()
    N.SPENT.write_text(json.dumps({"day": N.Purse(purse).day, "rupees": "lots"}), "utf-8")
    assert not N.Purse(purse).may(), "a count that cannot be read is a full one"


def test_each_answer_is_paid_at_its_cost_and_a_failed_one_at_the_most(purse, monkeypatch):
    class Answer:
        headers = {"X-AI-Cost-INR": "0.1500"}

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def read(self):
            return json.dumps({"choices": [{"message": {"content": "said"}}]}).encode()
    monkeypatch.setattr(N.urllib.request, "urlopen", lambda *a, **k: Answer())
    assert N._call("x", "news", 5, purse) == "said" and N.Purse(purse).spent() == 0.15
    N._call("x", "openrouter", 5, purse)
    assert N.Purse(purse).spent() == 0.15, "the free ones cost nothing"

    def dead(*a, **k):
        raise OSError("timed out")
    monkeypatch.setattr(N.urllib.request, "urlopen", dead)
    for n in range(20):
        try:
            N.ask("x", purse, rest=lambda s: None)
        except OSError:
            pass
    assert N.Purse(purse).spent() <= 5, "whatever happens, not a rupee past the day"


def test_less_or_more_of_a_kind_moves_the_order_but_never_hides_what_everyone_reports():
    def tale(n, kind_word, papers, picks=()):
        return {"w": {f"w{n}a", f"w{n}b"}, "wide": set(), "of": [{"feed": f, "name": f, "role": "picks", "title": f"{kind_word} {n} India", "at": NOW, "link": "https://x.test"} for f in picks] + [{"feed": p, "name": p, "role": "reports", "title": f"{kind_word} {n} India", "at": NOW, "link": "https://x.test"} for p in papers]}

    def pick(taste, big=False):
        s = [tale(n, "bank inflation", ["a", "b"]) for n in range(4)] + [tale(9 + n, "festival", ["a", "b"]) for n in range(3)]
        if big:
            s = [tale(20, "bank inflation", ["a", "b", "c", "d"])] + s
        return [x["kind"] for x in N.choose(s, {}, NOW, N.places(), taste)]
    assert pick({}).count("Money") == 2 and pick({"Money": 1}).count("Money") == 3 and pick({"Money": -1}).count("Money") == 1
    assert pick({"Money": 1})[0] == "Money" and pick({"Money": -1})[0] == "India"
    assert pick({"Money": -1}, big=True)[0] == "Money", "what four newsrooms agree on is told first, whatever one likes"


def test_what_the_door_says_is_checked():
    def docker(said):
        return lambda cmd, **k: type("R", (), {"stdout": "abc" if cmd[1] == "ps" else said})()
    assert N.liked(docker('{"Money": 1, "India": -1, "The world": 0, "x": 99}')) == {"Money": 1, "India": -1}
    assert N.liked(docker("nonsense")) == {} == N.liked(docker("[1]")) == N.liked(docker(""))


def test_the_week_is_kept_for_seven_days_and_only_what_a_question_needs():
    def told(n, why="Because.", **more):
        return {"id": n, "kind": "India", "at": None, "of": [{"title": "T", "name": "The Hindu", "link": "https://x.test/1"}], "say": {"title": f"Title {n}", "what": "It happened.", "why": why}, **more}
    first = N.page([told("a", hi=HI), told("b", why="")], NOW)
    assert [w["id"] for w in first["week"]] == ["a"] and set(first["week"][0]) == {"id", "told", "kind", "title", "why", "hi"} and set(first["week"][0]["hi"]) == {"title", "why"}
    later = N.page([told("c"), told("a")], NOW + 86400, first)
    assert {w["id"]: w["told"] for w in later["week"]} == {"c": int(NOW + 86400), "a": int(NOW)}, "told once, on the day it was first told"
    assert [w["id"] for w in N.page([], NOW + 7.5 * 86400, later)["week"]] == ["c"]
    assert N.page([], NOW, {"week": ["x", {}, {"id": "z"}]})["week"] == [] and len(N.page([told(str(n)) for n in range(50)], NOW)["week"]) == 30


def test_the_next_edition_is_a_new_one(made):
    """Owner 2027-01-01: the news does not update itself. After some hours a story steps behind the new ones, and each says since when it is told."""
    def s(words, agree):
        return {"w": set(words.split()), "of": [{"feed": n, "name": n, "role": "reports", "at": NOW, "title": words, "text": ""} for n in "abcdefg"[:agree]]}
    told = {"x": {"at": NOW - 6 * 3600, "w": ["bridge", "river", "opens"], "agree": 3}}
    first = N.choose([s("bridge river opens", 3), s("comet moon passes", 2)], told, NOW, N.places())
    assert first[0]["w"] == {"comet", "moon", "passes"} and first[0]["since"] == int(NOW) and first[1]["since"] == int(NOW - 6 * 3600)
    assert N.choose([s("bridge river opens", 5), s("comet moon passes", 2)], told, NOW, N.places())[0]["w"] == {"bridge", "river", "opens"}, "one that grew is new again"
    told["x"]["at"] = NOW - 2 * 3600
    assert N.choose([s("bridge river opens", 3), s("comet moon passes", 2)], told, NOW, N.places())[0]["w"] == {"bridge", "river", "opens"}, "not within the same morning"


def test_ten_of_the_best_three_times_a_day():
    """Owner 2027-01-01: not every hour; morning, noon and evening, from the top ten."""
    names = {f["name"] for f in FEEDS.values()}
    assert len(names) == 10 and {"Vajiram & Ravi", "Vision IAS", "Drishti IAS"} <= names, names
    job = next(j for j in json.loads((pathlib.Path(N.ROOT) / "routines" / "jobs.json").read_text("utf-8")) if j["id"] == "news")
    assert job["cron"] == "20 6,12,18 * * *"
    assert N.HEARD_H < 6, "what the last edition told must step back before the next one"


def test_an_open_page_gives_only_which_stories_were_chosen():
    day = dt.datetime.fromtimestamp(NOW, N.IST).date()
    old, V, D = day - dt.timedelta(days=9), FEEDS["visionias"], FEEDS["drishti"]
    page = f'''<a href="/current-affairs/news-today/{day}/polity/river-bill-2026-farms">River <b>Bill</b></a> secret paragraph
      <a href="https://visionias.in/current-affairs/news-today/{day}/polity/river-bill-2026-farms">again</a><a href="/current-affairs/news-today/{old}/economy/an-old-story-of-banks">old</a>
      <a href="https://evil.example/current-affairs/news-today/{day}/economy/a-story-from-elsewhere">x</a><a href="/current-affairs/news-today/archive">archive</a>'''.encode()
    got = N.read_page(page, V, NOW)
    assert [i["title"] for i in got] == ["River bill 2026 farms"] and got[0]["link"].startswith("https://visionias.in/") and "secret" not in json.dumps(got)
    asked = []

    def get(url):
        asked.append(url)
        return b'<h1 id="t"><a href="https://www.drishtiias.com/daily-updates/daily-news-analysis/amrit-bharat-station-scheme-6">x</a></h1> <a href="/daily-updates/daily-news-analysis/an-older-article-to-read">read more</a>'
    got = N.read_source(D, NOW, get)
    assert len(asked) == 2 and asked[0].endswith(day.strftime("%d-%m-%Y")) and [i["title"] for i in got[:1]] == ["Amrit bharat station scheme"] and not any("older" in i["title"] for i in got)
    alone, told = {"of": [dict(got[0])]}, {"of": [dict(got[0]), {**got[0], "feed": "nextias", "text": "A scheme.", "page": False}]}
    assert N.score(alone, NOW) == 0.0 and N.score(told, NOW) > 0, "a story only a page names has no facts to tell it from"
    with pytest.raises(ValueError):
        N.read_page(b"x" * (N.RW.MAX_BYTES + 1), V, NOW)


def test_a_page_s_pick_finds_the_newsroom_that_reports_it():
    at = {"at": NOW - 3600, "link": "https://x"}
    page = {**at, "feed": "visionias", "name": "Vision IAS", "role": "picks", "title": "Tamil nadu statewide drought declaration relief funding", "text": "", "page": True}
    paper = {**at, "feed": "hindu-national", "name": "The Hindu", "role": "reports", "title": "Tamil Nadu drought relief: a letter to the centre seeking funds", "text": "A letter was sent."}
    other = {**paper, "title": "Kerala opens a new bridge over the river", "text": "It is long."}
    got = [s for s in N.gather([page, paper, other]) if len(s["of"]) > 1]
    assert len(got) == 1 and {i["name"] for i in got[0]["of"]} == {"Vision IAS", "The Hindu"} and N.score(got[0], NOW) > 3
