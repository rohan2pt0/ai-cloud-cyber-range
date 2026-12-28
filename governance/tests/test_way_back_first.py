"""A way back before anything that cannot be undone (principle `way-back-first`, owner 2026-12-28). Every destructive command in the code is
written down in governance/irreversible.json: what it destroys, the way back, the wait and the proof. A new one fails until it is there."""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REG = json.loads((ROOT / "governance" / "irreversible.json").read_text("utf-8"))
MARKS = re.compile(r'"VACUUM"|DROP TABLE(?! IF EXISTS temp)|rmtree\(|"down", "-v"|down -v |volume rm|gmTypedConfirm\("(?:ERASE|DELETE|WIPE)|localStorage\.clear\(\)|deleteDatabase\(')
SKIP = re.compile(r"(^|/)(tests?|__pycache__|node_modules)/|^sandbox/|^guiding-map/(index\.html|vantage/|command/)|(^|/)test_|^website/|^docs/")


def found():
    out = {}
    for f in subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "*.py", "*.js", "*.sh", "securax"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split():
        if SKIP.search(f) or not (ROOT / f).is_file():
            continue
        n = sum(len(MARKS.findall(line)) for line in (ROOT / f).read_text("utf-8", "replace").splitlines() if not line.lstrip().startswith(("#", "//", '"""')))
        if n:
            out[f] = n
    return out


def test_every_destructive_command_is_written_down():
    said = {s["file"]: s["marks"] for s in REG["steps"]} | REG["scratch"]
    new = {f: n for f, n in found().items() if n > said.get(f, 0)}
    assert not new, f"destroys something and is not in governance/irreversible.json: {new}. Build the way back first, then write it down"
    assert set(said) <= set(found()), "a file that no longer destroys anything: take it off the list"


def test_what_a_person_owns_has_a_way_back_a_wait_and_a_proof():
    for s in REG["steps"]:
        assert s["holds"] in ("life", "work") and s["what"] and s["way_back"], s["file"]
        if s["holds"] == "life":
            assert s["wait"] and s["proof"] and (ROOT / s["proof"]).is_file(), f"{s['file']}: a person's data needs a wait and a proof that exists"


def test_the_machine_itself_refuses_too_early_and_too_few():
    main = (ROOT / "apps/estate-sync/syncsvc/main.py").read_text("utf-8")
    assert re.search(r"SEAL_KEEP_DAYS, SEAL_WAYS, SEAL_ASIDE_MAX = 30, 2, 4", main), "shorter or fewer is the owner's decision"
    body = main[main.index("def merge_write"):main.index("def _set_aside")]
    assert "DELETE FROM calendar_feed" not in body and "VACUUM" not in body, "sealing itself destroys nothing"


def test_the_principle_is_where_every_builder_reads_it():
    assert any(p["id"] == "way-back-first" for p in json.loads((ROOT / "governance/principles.json").read_text("utf-8"))["principles"])
    assert "`way-back-first`" in (ROOT / "AGENTS.md").read_text("utf-8")
