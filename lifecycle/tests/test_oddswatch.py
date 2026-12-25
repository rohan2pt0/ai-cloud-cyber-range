"""The daily official notices: real titles only, on the source's own hosts, and a page that is down stops nothing."""
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("oddswatch", ROOT / "intel" / "oddswatch.py")
ow = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ow)

PAGE = """<a href="/n/1.pdf">Notice: schedule for <b>round 2</b> of 2027</a><a href="https://evil.example.com/x">Result of round 3 announced today</a>
<a href="javascript:alert(1)">Notification for the examination form</a><a href="http://josaa.nic.in/y">Result of round 4 announced today</a>
<a href="https://josaa.nic.in.evil.com/z">Result of round 5 announced today</a><a href="/c">Contact us for any notice or result</a>
<a href="/n/1b.pdf">Notice: schedule for round 2 of 2027</a><a href="/n/2.pdf">Result &lt;img src=x onerror=1&gt; of the application window</a>"""


def test_only_real_notices_on_the_sources_own_hosts():
    got = ow.notices(PAGE, "https://josaa.nic.in/", ("nic.in",))
    assert [g["link"] for g in got] == ["https://josaa.nic.in/n/1.pdf", "https://josaa.nic.in/n/2.pdf"]
    assert got[0]["title"] == "Notice: schedule for round 2 of 2027"
    assert all("<" not in g["title"] and ">" not in g["title"] for g in got)


def test_a_page_that_is_down_is_skipped_and_sources_take_turns():
    def getter(url):
        if "jeemain" in url:
            raise OSError("down")
        return PAGE
    pk, failed = ow.pack(getter, "2026-12-25")
    assert len(failed) == 1 and pk["goals"]["eng"] and pk["generated"] == "2026-12-25"
    assert all(len(v) <= ow.KEEP for v in pk["goals"].values()) and json.dumps(pk)
    assert not pk["goals"]["civ"], "a UPSC title must be about the civil services"


def test_sources_are_official_and_https():
    for _goal, _who, url, hosts, *_must in ow.SOURCES:
        assert url.startswith("https://") and all(h.endswith((".in", ".org", "amazonaws.com")) for h in hosts)
