"""The lessons of the 100 largest companies as one stack, and the daily watch of official feeds (governance/giants.py)."""
import importlib.util
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("giants", ROOT / "governance" / "giants.py")
g = importlib.util.module_from_spec(_s)
_s.loader.exec_module(g)
STACK, CFG = g.load(g.STACK), g.load(g.FEEDS)
DAY = "2027-01-10"


def rss(*items):
    return ("<rss><channel>" + "".join(f"<item><title>{t}</title><link>{u}</link><pubDate>Sat, 09 Jan 2027 10:00:00 GMT</pubDate></item>" for t, u in items) + "</channel></rss>").encode()


def feeds(*rows):
    """A getter for made-up feeds: {feed id: bytes}; any other feed is empty."""
    have = dict(rows)
    return lambda url: have.get(next(f["id"] for f in CFG["feeds"] if f["url"] == url), rss())


def test_protection_comes_first_and_growth_stands_on_it():
    ids = [s["id"] for s in STACK["steps"]]
    assert ids == ["protect", "floor", "steady", "grow", "reach", "legacy", "stronger"]
    assert [s["life"] for s in STACK["steps"]][:5] == ["L0", "L1", "L2", "L3", "L4"]
    ops = (ROOT / "guiding-map/ops.js").read_text("utf-8")
    assert all(f'id: "L{n}"' in ops for n in range(5))


def test_every_kind_of_failure_has_one_step():
    kinds = [k for s in STACK["steps"] for k in s["kinds"]]
    assert sorted(kinds) == sorted(g.load(g.HUNDRED)["kinds"]) and len(kinds) == len(set(kinds))
    assert set(CFG["kinds"]) <= set(kinds) and all(t["step"] in g.TOUCHES for t in CFG["topics"].values())


def test_each_step_speaks_to_a_person_a_team_and_a_group_and_its_stories_were_read():
    q = json.loads((ROOT / "governance/queue.json").read_text("utf-8"))
    ids = {i["id"] for i in (q["items"] if isinstance(q, dict) else q)}
    for s in STACK["steps"]:
        for level in STACK["levels"]:
            assert s[level]["ask"].endswith("?") and s[level]["do"].endswith("."), s["id"]
        for name in s["stories"]:
            c = g.story(name)
            assert c["do"]["confirmed"] or c["avoid"]["confirmed"], name
            assert c["avoid"]["kind"] in s["kinds"] or c["do"]["confirmed"], (s["id"], name)
        assert all((ROOT / h).exists() for h in s["held"]) and (s["next"] is None or s["next"] in ids), s["id"]
    assert all((ROOT / h).exists() for t in CFG["topics"].values() for h in t["held"])


def test_the_app_says_the_same_words_and_only_for_the_layer_you_are_on():
    how = (ROOT / "guiding-map/how.js").read_text("utf-8")
    for s in STACK["steps"]:
        assert json.dumps([s["lesson"], s["person"]["ask"], s["person"]["do"]], ensure_ascii=False) in how, s["id"]
    assert "if (li === nextIdx && window.SXGiant)" in (ROOT / "guiding-map/ops.js").read_text("utf-8")


def test_builders_and_the_board_read_it():
    assert g.for_task("change the login page")[0].startswith("Protect")
    assert g.for_task("new price, and a backup of the key")[0].startswith("Protect") and len(g.for_task("price backup key export drill")) == 2
    assert g.for_task("paint the moon") == []
    assert "giants(task)" in (ROOT / "lifecycle/brief.py").read_text("utf-8")
    assert "giants-stack.json" in (ROOT / "governance/board.py").read_text("utf-8")


def test_only_official_https_feeds_and_a_link_off_the_source_is_dropped():
    assert all(f["url"].startswith("https://") and f["link_hosts"] and f["role"] in ("failure", "practice") for f in CFG["feeds"])
    st = {}
    g.fetch(CFG, st, feeds(("sec", rss(("SEC Charges Siemens with Bribery", "https://evil.example/x")))), DAY)
    assert st["items"] == {}


def test_a_company_is_named_exactly_and_everything_else_is_not_kept():
    names, hundred = CFG["names"], [c["name"] for c in g.load(g.HUNDRED)["companies"]]
    who = lambda t: g.company(t, names, hundred)  # noqa: E731
    assert who("SEC Charges Morgan Stanley Entities") == "Morgan Stanley" and who("Visa Inc. to pay") == "Visa" and who("Google fined") == "Alphabet"
    for t in ("Man sentenced for visa fraud", "Visa fraud ring broken up", "Chunky Pear &amp; Apple Sauce recalled", "Shell company owner jailed", "Armed robbery", "Amazon rainforest fund"):
        assert who(t) == "", t
    st = {}
    g.fetch(CFG, st, feeds(("doj", rss(("Local man jailed", "https://www.justice.gov/a")))), DAY)
    assert st["items"] == {}


def test_one_loud_source_is_not_a_trend_and_three_are():
    a = ("Ready for quantum computers", "https://www.cisa.gov/1")
    st = {}
    g.fetch(CFG, st, feeds(("cisa", rss(a, ("Quantum again", "https://www.cisa.gov/2"), ("Quantum more", "https://www.cisa.gov/3")))), DAY)
    assert g.trends(st, CFG, today=DAY)["topics"] == []
    g.fetch(CFG, st, feeds(("meta-eng", rss(("Post-quantum at scale", "https://engineering.fb.com/1"))), ("cloudflare", rss(("Quantum keys", "https://blog.cloudflare.com/1")))), DAY)
    t = g.trends(st, CFG, today=DAY)["topics"]
    assert [x["id"] for x in t] == ["quantum"] and len(t[0]["sources"]) == 3


def test_at_most_one_short_message_a_week_and_a_failure_is_told_once():
    st, sent = {}, []
    ok = lambda text, title: sent.append(text) or 0  # noqa: E731
    g.fetch(CFG, st, feeds(), "2027-01-09")                                         # the first reading is the silent baseline
    bad = [(f"Siemens admits bribery in case {n}", f"https://www.justice.gov/{n}") for n in range(5)]
    g.fetch(CFG, st, feeds(("doj", rss(*bad))), DAY)
    assert g.weekly(st, CFG, ok, DAY) == "told 3" and sent[0].count("https://") == 3 and "Build the floor" in sent[0]
    assert g.weekly(st, CFG, ok, "2027-01-12").startswith("quiet") and len(sent) == 1
    assert g.weekly(st, CFG, ok, "2027-01-17") == "told 2" and not set(re.findall(r"https://\S+", sent[0])) & set(re.findall(r"https://\S+", sent[1]))
    assert g.weekly(st, CFG, ok, "2027-01-25").startswith("nothing")


def test_a_message_that_had_nowhere_to_go_is_not_marked_as_told():
    st = {}
    g.fetch(CFG, st, feeds(), "2027-01-09")
    g.fetch(CFG, st, feeds(("doj", rss(("Siemens admits bribery", "https://www.justice.gov/1")))), DAY)
    assert g.weekly(st, CFG, lambda *a: 2, DAY).startswith("not delivered") and not st.get("sent")
    assert g.weekly(st, CFG, lambda *a: 0, DAY) == "told 1"


def test_a_broken_or_hostile_feed_stops_nobody_and_old_items_go():
    def getter(url):
        if "sec.gov" in url:
            raise OSError("down")
        if "fda.gov" in url:
            return b'<!DOCTYPE x [<!ENTITY a "b">]><rss/>'
        return rss(("Siemens\u202e admits &lt;b&gt;bribery&lt;/b&gt;", "https://www.justice.gov/1")) if "justice" in url else rss()
    st = {"items": {"old": {"first_seen": "2025-01-01"}}}
    _, errors = g.fetch(CFG, st, getter, DAY)
    assert len(errors) == 2 and [i["title"] for i in st["items"].values()] == ["Siemens admits bribery"]


def test_no_feed_learns_anything_about_the_person():
    assert all("?" not in f["url"] or f["url"].split("?")[1] in ("type=press_release", "language=en") for f in CFG["feeds"])
    asked = []
    g.urllib.request.build_opener, keep = (lambda *a: type("O", (), {"open": lambda s, r, timeout: asked.append(r) or __import__("io").BytesIO(b"x")})()), g.urllib.request.build_opener
    try:
        g.read("https://www.cisa.gov/news.xml")
    finally:
        g.urllib.request.build_opener = keep
    assert dict(asked[0].header_items()) == {"User-agent": "Mozilla/5.0 (SecuRAX feed reader)"} and asked[0].data is None


def test_a_feed_cannot_send_us_to_another_site():
    req = g.urllib.request.Request("https://www.cisa.gov/news.xml")
    for to in ("https://evil.example/x", "http://www.cisa.gov/x"):
        try:
            g.SameHost().redirect_request(req, None, 302, "", {}, to)
        except ValueError:
            continue
        raise AssertionError(to)


def test_it_runs_each_day_by_itself():
    j = {x["id"]: x for x in json.loads((ROOT / "routines/jobs.json").read_text("utf-8"))}["giants-watch"]
    assert j["enabled"] and j["command"] == ["./securax", "giants", "watch", "--send"] and j["cron"].endswith("* * *")
