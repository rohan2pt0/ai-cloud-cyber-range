"""The public help pages (website/help/): for someone in trouble, so they must be right, whole and private.

Every language says the same things; every letter fills without a hole; nothing a person types can leave the page; every page has a
named desk, a review date and a source at an official address."""
import json
import pathlib
import re
import shutil
import subprocess

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
HELP = ROOT / "website" / "help"
REG = json.loads((HELP / "register.json").read_text("utf-8"))
PAGES = [p["id"] for p in REG["pages"]]

PROBE = r"""
global.window={};require(process.argv[1]);const H=window.HELP,out={langs:Object.keys(H.W),shape:{},letters:[],src:H.SRC,days:H.W.en.d.map(d=>d[0])};
const shape=x=>Array.isArray(x)?x.map(shape):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,shape(v)])):typeof x==='string'?(x.trim()?'text':'EMPTY'):x;
for(const l of out.langs)out.shape[l]=shape(H.W[l]);
for(const full of [false,true])for(const kind of [0,1,2]){const V=Object.fromEntries(Object.keys(H.fields).map(k=>[k,full?'sample-'+k:'']));
 out.letters.push(H.letters({V,kind,v:(k,h)=>V[k].trim()||'['+h+']',day:()=>'1 January 2027',say:()=>'1 January 2027',base:()=>0,plus:()=>0}))}
console.log(JSON.stringify(out));
"""


@pytest.fixture(scope="module", params=PAGES)
def page(request):
    node = shutil.which("node")
    if not node:
        pytest.skip("node is not here")
    f = HELP / request.param / "page.js"
    r = subprocess.run([node, "-e", PROBE, str(f)], capture_output=True, text=True, timeout=30)
    assert r.returncode == 0, r.stderr[-400:]
    return request.param, json.loads(r.stdout)


def test_every_language_says_everything(page):
    name, d = page
    assert {"en", "hi", "mr"} <= set(d["langs"])
    for lang in d["langs"]:
        assert d["shape"][lang].keys() == d["shape"]["en"].keys(), f"{name}: {lang} misses a part"
        assert json.dumps(d["shape"][lang], sort_keys=True) == json.dumps(d["shape"]["en"], sort_keys=True), f"{name}: {lang} differs from English in a list or a day"
    assert "EMPTY" not in json.dumps(d["shape"])
    assert d["days"] == sorted(d["days"])


def test_every_letter_is_whole(page):
    name, d = page
    for letters in d["letters"]:
        assert len(letters) == len(d["shape"]["en"]["tabs"]) == len(d["shape"]["en"]["to"])
        for x in letters:
            assert len(x) > 150 and not re.search(r"undefined|NaN|\[object", x), f"{name}: {x[:80]}"
    assert any("sample-name" in x for x in d["letters"][3])


def test_sources_are_official_and_the_register_names_them(page):
    name, d = page
    reg = next(p for p in REG["pages"] if p["id"] == name)
    links = [u for _, u in d["src"]]
    assert all(u.startswith("https://") for u in links)
    assert any("rbi.org.in" in u or "s3waas.gov.in" in u for u in links)
    assert set(reg["read"]) <= set(links), "the register names a source the page does not show"
    assert reg["checked"] < reg["review_by"] and REG["desk"]


def test_nothing_typed_can_leave():
    rules = (ROOT / "website" / "_headers").read_text("utf-8").split("/help/*\n", 1)[1].splitlines()[0]
    for need in ("default-src 'none'", "connect-src 'none'", "form-action 'none'", "script-src 'self'"):
        assert need in rules
    for f in HELP.rglob("*.js"):
        assert not re.search(r"fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|document\.cookie|innerHTML", f.read_text("utf-8")), f
    for f in HELP.rglob("*.html"):
        t = f.read_text("utf-8")
        assert not re.search(r'(?:src|href)="https?://', t) and "<form" not in t and " style=" not in t and "<script>" not in t, f


def test_pages_are_listed_and_work_without_scripts():
    site = (ROOT / "website" / "sitemap.xml").read_text("utf-8")
    home = (HELP / "start" / "index.html").read_text("utf-8")
    for name in PAGES:
        t = (HELP / name / "index.html").read_text("utf-8")
        assert f"help/{name}/" in site and f'href="../{name}/"' in home
        assert "<noscript><ol><li>" in t and (HELP / name / "card.png").is_file()


def test_the_short_addresses_reach_real_pages():
    for line in (ROOT / "website" / "_redirects").read_text("utf-8").splitlines():
        if line and not line.startswith("#"):
            _, to, code = line.split()
            assert code == "302" and (ROOT / "website" / to.strip("/") / "index.html").is_file(), line
