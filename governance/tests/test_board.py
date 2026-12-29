"""The board pack (owner 2026-12-29: leadership "can't be left entirely blank"): SEBI's index adds up, nothing is guessed, the page is always there."""
import json
import pathlib
import re
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import board  # noqa: E402

T = json.loads(board.CCI.read_text("utf-8"))
FULL = {str(p["n"]): [1] if p["better"] == "done" else [100] if p["better"] == "score" else [0, 10] if p["better"] == "down" else [10, 10] for p in T["parameters"]}


def test_sebis_twenty_three_lines_add_up_to_a_hundred():
    assert [p["n"] for p in T["parameters"]] == list(range(1, 24)) and sum(p["weight"] for p in T["parameters"]) == 100
    assert max(T["parameters"], key=lambda p: p["weight"])["name"] == "Vulnerabilities fixed in time" and T["source"].startswith("https://")


def test_the_index_from_counts():
    full = board.cci(FULL)
    assert (full["score"], full["rating"]) == (100.0, "Exceptional")
    half = board.cci({**FULL, "2": [5, 10]})                     # half the weaknesses fixed costs half of 18
    assert (half["score"], half["rating"]) == (91.0, "Exceptional")
    assert board.cci({**FULL, "1": [5, 100]})["score"] == 96.0   # 5% spent of a 10% target
    assert board.cci({**FULL, "19": [6, 10]})["score"] == 100.0  # above the target is not more than all of it
    assert board.cci({**FULL, "12": [10, 10]})["score"] == 99.0  # every break-in got through


def test_every_area_speaks_to_a_board_not_to_an_engineer():
    import cockpit
    areas = {a["code"] for a in cockpit.radar_scores(json.loads((ROOT / "governance/regmap-sebi-cscrf.json").read_text("utf-8")), 3)}
    assert areas <= set(board.MEANS)
    words = " ".join(x for pair in board.MEANS.values() for x in pair)
    assert not re.search(r"\b(API|SOC|CI|SIEM|SBOM|TLS|MFA|command|journey|questionnaire)\b", words)


def test_nothing_is_guessed():
    none = board.cci({})
    assert none["score"] == 0 and none["known"] == 0 and none["rating"] == ""
    some = board.cci({"2": [9, 10], "3": [12, 10], "4": [1, 0]})  # more fixed than found, or out of nothing: not a count
    assert some["known"] == 1 and some["rating"] == ""


@pytest.fixture(scope="module")
def out(tmp_path_factory):
    d = tmp_path_factory.mktemp("portal")
    subprocess.run([sys.executable, "governance/cockpit.py", "--fast", "--static", "--quiet", "--out", str(d / "cockpit.html")], cwd=ROOT, check=True, timeout=120)
    return d


def test_it_is_drawn_with_the_health_page_and_linked_from_it(out):
    assert "href='board.html'" in (out / "cockpit.html").read_text("utf-8")
    h = (out / "board.html").read_text("utf-8")
    for part in ("In one minute", "The three risks that matter most", "Decisions we ask for", "SEBI Cyber Capability Index", "Where we stand with each regulator", "Record of the review", "Print or save as PDF"):
        assert part in h, part
    assert h.count("Who answers for it") == 3 and "not an audit" in h and "live check" not in h      # built with no machine: it claims nothing live
    assert not re.search(r"<(script|link|img)[^>]+(src|href)=.?https?:", h) and "fetch(" not in h     # what is typed goes nowhere
    keys = re.findall(r"data-k='(\w+)'", h)
    assert len(keys) == len(set(keys)) and 'KEY = "gm_private_board"' in h                          # a key that never syncs


def test_the_page_adds_up_as_the_code_does(out):
    if not (ROOT / "guiding-map/node_modules/jsdom").exists():
        pytest.skip("jsdom is not installed here")
    js = """const {JSDOM}=require("jsdom"),fs=require("fs");const w=new JSDOM(fs.readFileSync(process.argv[1],"utf8"),{runScripts:"dangerously",url:"https://x.example/portal/board.html"}).window,d=w.document;
      const set=(k,v)=>{const e=d.querySelector(`[data-k=${k}]`);e.value=v;e.dispatchEvent(new w.Event("input"));};const m=JSON.parse(process.argv[2]);
      const first=d.getElementById("cciN").textContent;for(const n in m){if(n==="21")set("c21a","yes");else{set(`c${n}a`,m[n][0]);if(m[n].length>1)set(`c${n}b`,m[n][1]);}}
      set("org","Example Finance");const again=new JSDOM(fs.readFileSync(process.argv[1],"utf8"),{runScripts:"outside-only",url:"https://x.example/"});
      console.log(JSON.stringify({first,n:d.getElementById("cciN").textContent,s:d.getElementById("cciS").textContent,kept:JSON.parse(w.localStorage.gm_private_board).org}))"""
    marks = {**FULL, "2": [5, 10], "1": [5, 100]}
    r = json.loads(subprocess.run(["node", "-e", js, str(out / "board.html"), json.dumps(marks)], cwd=ROOT / "guiding-map", capture_output=True, text=True, check=True, timeout=60).stdout)
    want = board.cci(marks)
    assert r["first"] == "Not started" and r["n"] == f"{want['score']:.1f} of 100" and want["rating"] in r["s"] and r["kept"] == "Example Finance"
    assert "vulnerabilities fixed in time" in r["s"]


def test_it_never_makes_the_checkout_look_edited():
    assert subprocess.run(["git", "check-ignore", "-q", "portal/board.html"], cwd=ROOT).returncode == 0
