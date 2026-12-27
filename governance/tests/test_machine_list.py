"""A new server appears on the person's devices by itself (owner 2026-12-27): one machine they trust names the others. Held here: what is
announced (servers on the same private network, never a phone), who may read it, what a device accepts from it, and that a blip never
empties it. No network, invented names."""
import json
import pathlib
import re
import shutil
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "governance"))
import nodes  # noqa: E402

NET = "tail0000.ts.net"
STATUS = {"Self": {"DNSName": f"server-1.{NET}.", "Tags": ["tag:server"]},
          "Peer": {"a": {"DNSName": f"server-2.{NET}.", "Tags": ["tag:server"]},
                   "b": {"DNSName": f"my-phone.{NET}."},
                   "c": {"DNSName": "elsewhere.tail9999.ts.net.", "Tags": ["tag:server"]},
                   "d": {"DNSName": f"runner.{NET}.", "Tags": ["tag:check"]}}}


def test_only_servers_on_this_private_network_are_announced():
    assert [m["name"] for m in nodes.machines(STATUS)] == ["server-1", "server-2"]
    assert nodes.machines(STATUS)[1] == {"name": "server-2", "url": f"https://server-2.{NET}/", "role": "primary"}
    assert nodes.machines({}) == [] and nodes.machines({"Self": {"DNSName": "laptop.local."}}) == []


def test_a_blip_never_empties_the_list(tmp_path):
    f = tmp_path / "machines.json"
    nodes.write_machines(STATUS, f)
    good = f.read_text("utf-8")
    assert json.loads(good)["v"] == 1 and (f.stat().st_mode & 0o777) == 0o644
    assert nodes.write_machines({}, f) == [] and f.read_text("utf-8") == good


def test_the_schedule_and_the_first_publish_both_write_it():
    jobs = {j["id"]: j for j in json.loads((ROOT / "routines" / "jobs.json").read_text("utf-8"))}
    assert jobs["machine-list"]["command"] == ["./securax", "nodes", "list-machines"] and jobs["machine-list"]["enabled"]
    assert 'nodes.py" list-machines' in (ROOT / "securax").read_text("utf-8")
    assert "portal/machines.json" in (ROOT / ".gitignore").read_text("utf-8")


def test_only_a_named_person_and_only_the_product_site_may_read_it():
    conf = (ROOT / "local" / "compose" / "guiding-map.conf").read_text("utf-8")
    block = re.search(r"location = /_machines\.json \{(.*?)\n    \}", conf, re.S).group(1)
    assert 'if ($http_tailscale_user_login = "") { return 404; }' in block
    assert "Access-Control-Allow-Origin $gm_site" in block and '"*"' not in block and "no-store" in block
    site = re.search(r"^SECOND_HOST_URL=(\S+)", (ROOT / "brand.env").read_text("utf-8"), re.M).group(1).rstrip("/")
    assert re.search(r"map \$http_origin \$gm_site \{([^}]*)\}", conf).group(1).split() == ["default", '"";', f'"{site}"', "$http_origin;"]


@pytest.mark.skipif(shutil.which("node") is None, reason="node is needed to run the door's logic")
def test_a_machine_may_only_introduce_its_own_neighbours():
    js = """const L=require(%s);
      const me={name:'server-1',url:'https://server-1.tail0000.ts.net/',role:'primary'}, n=u=>({name:'x',url:u});
      const names=(from,found,off)=>L.learn([from],from,found,off).map(x=>x.url);
      console.log(JSON.stringify({
        ok: names(me,[me,n('https://server-2.tail0000.ts.net/')]),
        evil: names(me,[n('https://evil.example/'),n('https://server-2.tail9999.ts.net/'),n('https://tail0000.ts.net.evil.example/'),
                        n('https://a.b.tail0000.ts.net/'),n('javascript:alert(1)'),n('http://server-2.tail0000.ts.net/'),null,'x']),
        removed: names(me,[n('https://server-2.tail0000.ts.net/')],['https://server-2.tail0000.ts.net/']),
        outside: names({name:'c',url:'https://c.example/',role:'primary'},[n('https://server-2.tail0000.ts.net/')]),
        junk: names(me,'nonsense'),
        parts: L.parts(me), named: L.parts(n('https://hub.example.org/')).chat, other: L.parts(n('https://c.example/')).chat}))""" % json.dumps(
        str(ROOT / "guiding-map" / "command" / "door-logic.js"))
    r = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=30, check=True).stdout)
    one = ["https://server-1.tail0000.ts.net/"]
    assert r["ok"] == one + ["https://server-2.tail0000.ts.net/"]
    assert r["evil"] == r["removed"] == r["junk"] == one and r["outside"] == ["https://c.example/"]
    assert r["parts"]["chat"] == "https://server-1.tail0000.ts.net:10000/" and r["parts"]["health"].endswith("/portal/cockpit.html")
    assert r["named"] == "https://chat.example.org/" and r["other"] == ""


def test_the_app_is_compressed_and_private_answers_are_not():
    """2026-12-27, a real server: 4.5 MB for every first open. The tls edge asks in HTTP/1.0, so without gzip_http_version nothing is compressed."""
    conf = (ROOT / "local" / "compose" / "guiding-map.conf").read_text("utf-8")
    app = conf.split("    location / {")[1].split("}")[0]
    assert "gzip on;" in app and "gzip_http_version 1.0" in app and "gzip_proxied any" in app
    assert conf.count("gzip on;") == 1, "only the app's public files"


def test_a_new_door_is_published_by_itself_and_only_where_the_app_already_is(monkeypatch):
    import types
    monkeypatch.setattr(nodes.shutil, "which", lambda n: "/usr/bin/tailscale")

    def go(shown):
        calls = []

        def run(cmd, **k):
            calls.append(cmd[1:])
            return types.SimpleNamespace(stdout=shown, returncode=0)
        return nodes.finish_doors(run), [c for c in calls if "--set-path" in c]
    app = "https://m.example.ts.net (tailnet only)\n|-- / proxy https+insecure://127.0.0.1:9443\n"
    done, made = go(app)
    assert done and len(made) == 1 and "http://127.0.0.1:8137/keys" in made[0]
    assert go(app + "|-- /keys proxy http://127.0.0.1:8137/keys\n") == (False, []), "already there"
    assert go("No serve config\n") == (False, []), "a machine that shows nothing stays closed"
    assert go(app.replace("tailnet only", "Funnel on")) == (False, []), "never on an address the internet can open"


def _home(**laptop):
    return {"Self": {"DNSName": f"server-1.{NET}.", "Tags": ["tag:server"], "UserID": 9},
            "Peer": {"a": {"DNSName": f"my-laptop.{NET}.", "UserID": 1, "OS": "windows", "Online": True, **laptop},
                     "b": {"DNSName": f"my-phone.{NET}.", "UserID": 1, "OS": "android", "Online": True},
                     "c": {"DNSName": f"runner.{NET}.", "Tags": ["tag:check"], "UserID": 8, "OS": "linux", "Online": True}}}


def test_your_own_laptop_joins_by_itself_once_it_answers_as_securax():
    asked = []
    yes = lambda n: asked.append(n) or True  # noqa: E731
    assert [m["name"] for m in nodes.machines(_home(), yes)] == ["server-1", "my-laptop"]
    assert asked == [f"my-laptop.{NET}"], "a phone and a test runner are never even asked"
    assert [m["name"] for m in nodes.machines(_home(), lambda n: False)] == ["server-1"], "on, but not running SecuRAX"
    assert [m["name"] for m in nodes.machines(_home(Online=False), yes)] == ["server-1"]
    assert [m["name"] for m in nodes.machines(_home(ShareeNode=True), yes)] == ["server-1"], "a machine shared in from outside is not yours"


def test_on_a_network_with_colleagues_no_laptop_is_announced():
    s = _home()
    s["Peer"]["d"] = {"DNSName": f"other-laptop.{NET}.", "UserID": 2, "OS": "macOS", "Online": True}
    assert [m["name"] for m in nodes.machines(s, lambda n: True)] == ["server-1"]


def test_only_the_exact_answer_counts(monkeypatch):
    class R:
        def __init__(self, b): self.b = b
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def read(self, n=-1): return self.b
    for body, want in ((b'{"ok":true,"service":"securax-command-center"}', True), (b'{"ok":true}', False), (b"<html>", False), (b"[]", False)):
        monkeypatch.setattr(nodes.urllib.request, "urlopen", lambda *a, _b=body, **k: R(_b))
        assert nodes.speaks("x." + NET) is want
