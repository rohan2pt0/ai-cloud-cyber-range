"""The health page is never blank (owner 2026-12-27, a screenshot of "NO DATA"): the owner's machine publishes a few lines, the phone keeps
its last look, and says "last seen" instead of nothing. Never a green nobody measured, never a secret, never a stranger."""
import json
import pathlib
import re
import shutil
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import cockpit  # noqa: E402


def _m(i, st, v="x", a=""):
    return {"id": i, "label": i, "status": st, "value": v, "action": a, "cmd": "./securax secret-looking"}


def test_the_card_is_short_and_carries_no_command():
    ms = [_m(f"r{i}", "red", "v" * 200, "fix") for i in range(9)] + [_m("backup", "green"), _m("other", "green")]
    c = cockpit.health_card({"metrics": ms, "overall": "red"})
    assert c["say"] == "9 things to act on" and len(c["rows"]) == 7 and c["rows"][-1]["label"] == "backup"
    assert "./securax" not in json.dumps(c) and all(len(r["value"]) <= 80 for r in c["rows"])


def test_only_the_owner_and_the_product_site_may_read_it():
    conf = (ROOT / "local" / "compose" / "guiding-map.conf").read_text("utf-8")
    b = re.search(r"location = /_health\.json \{(.*?)\n    \}", conf, re.S).group(1)
    assert 'if ($http_tailscale_user_login = "") { return 404; }' in b and "Access-Control-Allow-Origin $gm_site" in b and '"*"' not in b
    jobs = {j["id"]: j for j in json.loads((ROOT / "routines" / "jobs.json").read_text("utf-8"))}
    assert jobs["health-card"]["enabled"] and "cockpit" in jobs["health-card"]["command"]


def test_the_hosted_page_loads_the_finder_and_the_live_page_loads_nothing(tmp_path):
    page, _d, _c = cockpit.build(static=True, now=1_800_000_000.0)
    assert re.findall(r"<script src='([^']+)'", page) == ["../command/way.js", "../command/door-logic.js", "../command/door.js", "../command/health.js"]
    assert "id='live' hidden" in page and "id='snapshot'" in page
    pub = (ROOT / "tools" / "pwa_publish.py").read_text("utf-8")
    assert '"health.js"' in pub, "the site must ship the file the page asks for"


@pytest.mark.skipif(shutil.which("node") is None, reason="node is needed to run the door's logic")
def test_what_a_machine_sends_is_rebuilt_not_trusted():
    js = """const L=require(%s), h=(x)=>L.cleanHealth({name:'<b>s1',h:Object.assign({v:1,at:1800000000,overall:'green',say:'All clear',rows:[]},x)});
      console.log(JSON.stringify({ok:h({rows:[{label:'Disk',status:'green',value:'61%%'},{status:'evil'},null]}), none:L.cleanHealth(null), bad:h({overall:'great'}), old:h({at:'x'}),
        long:h({say:'x'.repeat(999)}).say.length, many:h({rows:Array(50).fill({status:'red'})}).rows.length}))""" % json.dumps(str(ROOT / "guiding-map/command/door-logic.js"))
    r = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=30, check=True).stdout)
    assert r["ok"]["name"] == "bs1" and len(r["ok"]["rows"]) == 1 and r["none"] is r["bad"] is r["old"] is None
    assert r["long"] == 80 and r["many"] == 8


def test_the_hosted_copy_raises_no_alarm_about_a_machine_it_cannot_see():
    """Owner 2026-12-27: twenty 'No data' cards, 'no clean backup' and 'port numbers' on the public copy, with the server healthy."""
    page, _d, _c = cockpit.build(static=True, now=1_800_000_000.0)
    for words in ("no data from a machine", "NO-GO", "no clean backup", "Names and site"):
        assert words not in page, words
    assert "id='no-machine'" in page


HARNESS = """
const fs=require('fs'), vm=require('vm');
function run(found, last){ const went=[], box={hidden:true,className:'',kids:[],appendChild(e){this.kids.push(e)},set textContent(v){this.kids=[]}};
  const mk=(t)=>({tag:t,kids:[],style:{},appendChild(e){this.kids.push(e)}});
  const document={hidden:false,getElementById:(i)=>i==='live'?box:null,createElement:mk,createTextNode:(t)=>({textContent:t}),addEventListener(){}};
  const window={SXMachines:{find:()=>Promise.resolve(found),last:()=>last,parts:(n)=>({health:n.url+'portal/cockpit.html'})},addEventListener(){}};
  vm.runInNewContext(fs.readFileSync(%s,'utf8'),{window,document,location:{replace:(u)=>went.push(u)},setInterval(){},Date,Math,Promise});
  return new Promise(r=>setTimeout(()=>r({went,hidden:box.hidden,links:box.kids.filter(k=>k.tag==='a').map(k=>k.href)}),20)); }
const n={name:'s1',url:'https://s1.tail0.ts.net/'}, h={name:'s1',at:Date.now(),overall:'green',say:'All clear',rows:[]};
(async()=>console.log(JSON.stringify({up:await run({best:n,nodes:[n]},h),blocked:await run({best:null,nodes:[n]},null),none:await run({best:null,nodes:[]},null)})))();
"""


@pytest.mark.skipif(shutil.which("node") is None, reason="node is needed to run the page's script")
def test_a_machine_that_answers_takes_the_page_over_and_a_blocked_check_still_leaves_a_way_in():
    js = HARNESS % json.dumps(str(ROOT / "guiding-map/command/health.js"))
    r = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=30, check=True).stdout)
    live = "https://s1.tail0.ts.net/portal/cockpit.html"
    assert r["up"]["went"] == [live], "the live page, once"
    assert r["blocked"]["went"] == [] and r["blocked"]["links"] == [live] and r["blocked"]["hidden"] is False
    assert r["none"] == {"went": [], "hidden": True, "links": []}
