"""The brief drafter (queue brief-writer): from a real open queue item it prints a golden brief that fits the limit and the
result of the brief check, and it leaves the queue alone unless the owner passes --write."""
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "lifecycle" / "brief_draft.py"
QUEUE = ROOT / "governance" / "queue.json"


def _run(*args):
    return subprocess.run([sys.executable, str(SCRIPT), *args], capture_output=True, text=True, cwd=ROOT)


def test_a_real_open_item_gets_a_draft_and_a_check_line():
    before = QUEUE.read_bytes()
    item = next(i for i in json.loads(before)["items"] if i.get("state") == "open")
    r = _run(item["id"])
    draft, _, check = r.stdout.partition("\ncheck: ")
    assert check, r.stdout + r.stderr
    assert 0 < len(draft.strip()) < 1500 and item["id"] in draft
    assert [line.split(":")[0] for line in draft.strip().splitlines()[1:]] == [
        "Test first", "Change", "Reuse", "Paperwork", "Out of scope (a later slice)"]
    assert r.returncode == (0 if check.startswith("fit") else 1)
    assert QUEUE.read_bytes() == before


def test_write_puts_the_draft_in_the_brief_field_and_never_overwrites_one(tmp_path):
    queue = tmp_path / "queue.json"
    queue.write_text(json.dumps({"items": [{"id": "a-b", "ask": "Show the total", "next": "Edit tools/readme_sync.py",
                                            "state": "open"}]}), "utf-8")
    r = _run("a-b", "--write", "--queue", str(queue))
    assert r.returncode == 0, r.stdout + r.stderr
    brief = json.loads(queue.read_text("utf-8"))["items"][0]["brief"]
    assert brief in r.stdout
    saved = queue.read_bytes()
    assert _run("a-b", "--write", "--queue", str(queue)).returncode == 1
    assert queue.read_bytes() == saved


def test_an_unknown_id_says_so():
    r = _run("no-such-item")
    assert r.returncode == 2 and "no-such-item" in r.stderr
