"""Measured, not assumed (principle measured-not-assumed, owner 2027-01-01): every part that uses AI is on one list, with a result or a date."""
import datetime
import json
import pathlib
import re
import subprocess

from lifecycle import brief

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = json.loads((ROOT / "governance" / "benchmarks.json").read_text("utf-8"))
PARTS = DOC["parts"]
NO_RESULT = ("ready", "queued")
SKIP = re.compile(r"(^|/)(tests|ocr|see|app/assets|sandbox)/|(^|/)test_|\.min\.js$|^guiding-map/app/")


def unlisted(sources: dict[str, str], doc: dict) -> list[str]:
    """Files that call a model and are in no part, and not ruled out with a reason."""
    known = {f for p in doc["parts"] for f in p["files"]} | {p.get("how") for p in doc["parts"]} | set(doc["not_ai"])
    return sorted(f for f, text in sources.items() if f not in known and re.search(doc["finds"], text))


def tracked() -> dict[str, str]:
    names = subprocess.run(["git", "ls-files", "*.py", "*.js"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\n")
    return {n: (ROOT / n).read_text("utf-8", errors="ignore") for n in names if n and not SKIP.search(n) and (ROOT / n).is_file()}


def test_every_file_that_calls_a_model_is_on_the_list():
    found = tracked()
    assert "apps/llm-gateway/app/main.py" in found, "the gateway itself is looked at"
    assert unlisted(found, DOC) == [], "add the file to its part in governance/benchmarks.json, with what good means for it"


def test_a_new_ai_part_nobody_listed_is_caught():
    assert unlisted({"new/helper.py": "post(url + '/v1/chat/completions')", "new/sum.py": "1 + 1"}, DOC) == ["new/helper.py"]


def test_every_part_says_what_good_means_and_how_we_know():
    queue = {i["id"] for i in json.loads((ROOT / "governance" / "queue.json").read_text("utf-8"))["items"]}
    assert len({p["id"] for p in PARTS}) == len(PARTS)
    for p in PARTS:
        assert p["name"] and len(p["good"]) > 15 and p["files"], p["id"]
        assert p["state"] in ("every-change", "dated", *NO_RESULT), p["id"]
        for f in p["files"] + ([p["how"]] if p["state"] != "queued" else []):
            assert (ROOT / f).is_file(), f"{p['id']}: {f} is not there"
        if p["state"] == "dated":
            on, again = (datetime.date.fromisoformat(p[k]) for k in ("on", "again"))
            assert re.search(r"\d", p["result"]) and datetime.timedelta(0) < again - on <= datetime.timedelta(days=200), p["id"]
        if p["state"] in NO_RESULT:
            assert datetime.date.fromisoformat(p["due"]) and p["queue"] in queue, f"{p['id']}: a date and a queue item"


def test_parts_with_no_result_only_go_down():
    left = [p["id"] for p in PARTS if p["state"] in NO_RESULT]
    assert len(left) <= DOC["not_measured_baseline"], f"measure one first: {left}"


def test_it_is_a_principle_and_every_brief_on_an_ai_part_says_so():
    ids = [p["id"] for p in json.loads((ROOT / "governance" / "principles.json").read_text("utf-8"))["principles"]]
    assert "measured-not-assumed" in ids and "`measured-not-assumed`" in (ROOT / "AGENTS.md").read_text("utf-8")
    assert any("measured-not-assumed" in c and "news" in c for c in brief.checks(["intel/newswatch.py"], "a better headline"))
    assert not any("measured-not-assumed" in c for c in brief.checks(["website/build.sh"], "a link"))
