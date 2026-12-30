"""A licence that turns is told once, with a way out; an index that does not answer is never a turn (doc 110)."""
import importlib.util
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
_s = importlib.util.spec_from_file_location("licencewatch", ROOT / "governance" / "licencewatch.py")
W = importlib.util.module_from_spec(_s)
_s.loader.exec_module(W)
SAYS = {c["source"]["repo"]: c["source"]["says"] for c in W.parts()}


def run(tmp_path, change=None, told=None, code=0):
    def ask(repo):
        got = {**SAYS, **(change or {})}[repo]
        if isinstance(got, Exception):
            raise got
        return got
    return W.check(ask, kept=tmp_path / "k.json", tell=lambda t: (told.append(t) if told is not None else None, code)[1], today="2027-01-05")


def test_nothing_changed_says_nothing(tmp_path):
    told = []
    r = run(tmp_path, told=told)
    assert r["turned"] == {} and r["new"] == [] and told == []


def test_a_turn_is_told_once_with_its_way_out(tmp_path):
    told, turn = [], {"github.com/ollama/ollama": "BUSL-1.1"}
    assert run(tmp_path, turn, told)["new"] == ["ollama/ollama"]
    assert "from MIT to BUSL-1.1" in told[0] and "llama.cpp" in told[0] and "nothing stops today" in told[0]
    r = run(tmp_path, turn, told)
    assert r["turned"] and r["new"] == [] and len(told) == 1, "told once, and still on the list"
    r = run(tmp_path, {"github.com/ollama/ollama": OSError("down")}, told)
    assert "ollama/ollama" in r["turned"] and len(told) == 1, "a silent index does not clear it, and is not news"
    assert run(tmp_path, told=told)["turned"] == {}


def test_silence_is_not_a_turn_and_an_untold_turn_is_tried_again(tmp_path):
    r = run(tmp_path, {k: OSError("no line") for k in SAYS})
    assert r["turned"] == {} and len(r["silent"]) == len(SAYS)
    told, turn = [], {"github.com/grafana/loki": "non-standard"}
    run(tmp_path, turn, told, code=2)
    assert json.loads((tmp_path / "k.json").read_text("utf-8"))["turned"], "no phone set up: it still shows in the monthly checks"
    assert run(tmp_path, turn, told)["new"] == ["grafana/loki"] and len(told) == 2


def test_the_parts_we_lean_on_most_have_a_way_out_and_a_source():
    by = {c["id"]: c for c in json.loads(W.REGISTER.read_text("utf-8"))["components"]}
    assert sum("way_out" in c for c in by.values()) >= 10
    for i in ("ghcr.io/open-webui/open-webui", "n8nio/n8n", "ollama/ollama", "ghcr.io/berriai/litellm"):
        assert by[i]["way_out"] and by[i]["source"]
    ours = {"securax/voice", "securax/front-door", "securax/estate-sync", "vulnbank/llm-gateway"}
    assert {i for i, c in by.items() if "source" not in c} == ours | {"ghcr.io/dani-garcia/vaultwarden"}, "the index does not know this one"


def test_it_runs_by_itself_once_a_week_and_sends_only_public_names():
    jobs = {j["id"]: j for j in json.loads((ROOT / "routines" / "jobs.json").read_text("utf-8"))}
    j = jobs["licence-watch"]
    assert j["enabled"] and j["once"] and j["command"] == ["./securax", "venture", "licences", "--check"]
    assert W.INDEX.startswith("https://api.deps.dev/") and all(r.startswith("github.com/") for r in SAYS)
