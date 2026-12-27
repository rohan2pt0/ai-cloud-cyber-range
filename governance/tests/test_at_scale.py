"""Ready for many (doc 141): no address the app calls is a surprise on the day a great many people use it, and the publisher's switches are sound."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
OPS = (ROOT / "guiding-map" / "ops.js").read_text("utf-8")
CALLS = json.loads((ROOT / "governance" / "at_scale.json").read_text("utf-8"))["calls"]


def test_every_address_the_app_can_call_is_listed_with_its_limit():
    called = set(re.findall(r'fetch\("https://([a-z0-9.-]+)', OPS))
    called |= {h for h in re.findall(r'"https://((?:api|boards-api|graph|login)\.[a-z0-9.-]+)', OPS)}
    assert called and called <= set(CALLS), f"say in governance/at_scale.json what happens when everybody calls: {sorted(called - set(CALLS))}"
    for host, c in CALLS.items():
        assert host in OPS and c["limit"] and c["when_refused"] and c["how_often"], host


def test_a_service_with_a_small_shared_limit_has_an_off_switch_the_app_obeys():
    for host, c in CALLS.items():
        if "everybody together" in c["limit"]:
            assert c["off_switch"] and f'gmIsOff("{c["off_switch"]}")' in OPS, host


def test_the_rollout_file_can_only_say_things_the_app_understands():
    r = json.loads((ROOT / "governance" / "rollout.json").read_text("utf-8"))
    assert set(r) == {"about", "hours", "hold", "off"} and isinstance(r["hold"], bool)
    assert isinstance(r["hours"], int) and 0 <= r["hours"] <= 168 and set(r["off"]) <= {c["off_switch"] for c in CALLS.values() if c["off_switch"]}


def test_the_published_copy_carries_the_switches_and_names_its_files(tmp_path):
    import importlib.util
    spec = importlib.util.spec_from_file_location("pwa_publish_scale", ROOT / "tools" / "pwa_publish.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    m.publish(tmp_path)
    b, k = json.loads((tmp_path / "app/build.json").read_text()), json.loads((tmp_path / "app/kept.json").read_text())
    assert set(b["rollout"]) == {"hours", "hold", "at"} and b["off"] == [] and "./" in k and "./hub.html" in k
    assert f'name="securax-build" content="{b["commit"]}"' in (tmp_path / "app/index.html").read_text("utf-8")[:4000]


def test_a_page_that_arrives_before_its_program_tries_again_a_few_times_and_then_stops(tmp_path):
    import shutil
    import subprocess
    page = (ROOT / "tools" / "pwa_publish.py").read_text("utf-8")
    code = "".join(re.findall(r'"(.*?)"\n', page.split('lost = ("<script>', 1)[1].split("# the words of the language", 1)[0].join(['"', ""]))) or ""
    assert "gmLost" in code
    if not shutil.which("node"):
        return
    run = tmp_path / "t.js"
    run.write_text("const w=[],sessionStorage={};let c=0;const window={},location={reload(){}},setTimeout=(f,ms)=>w.push(ms);\n" + code
                   + "\nfor(let i=0;i<9;i++)window.gmOpsLost();console.log(w.join())")
    assert subprocess.run(["node", str(run)], capture_output=True, text=True).stdout.strip() == "0,3000,6000,12000"
