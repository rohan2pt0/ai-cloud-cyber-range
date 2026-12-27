"""The Life OS is written for anyone who opens it (2026-12-27). A few lines assumed one kind of
work and home: a project must fit the person's own answers, and no line may guess either."""
import json
import re
from pathlib import Path

APP = Path(__file__).resolve().parents[2] / "guiding-map"
DATA = json.loads((APP / "systems" / "systems.json").read_text(encoding="utf-8"))


def test_every_project_waits_for_the_persons_own_answer():
    facts = {f["id"] for f in DATA["facts"]}
    for p in DATA["projects"]:
        assert p.get("when") and set(p["when"]) <= facts, p["id"]
    assert "p.when || []).every(sysFactOn)" in (APP / "ops.js").read_text(encoding="utf-8")


def test_no_line_assumes_the_readers_work_or_home():
    said = (APP / "ops.js").read_text(encoding="utf-8") + (APP / "systems" / "systems.json").read_text(encoding="utf-8")
    for words in (r"your professional domain", r"from the xlsx", r"for both properties", r"Both property sale deeds", r"_archive/backups", r"Spouse \\u00b7 age"):
        assert not re.search(words, said), words


def test_words_and_links_have_a_floor():
    """Nothing a person reads is written under 12 px, and no link falls back to the browser's own blue."""
    app = (APP / "ops.js").read_text(encoding="utf-8")
    small = [m for m in re.finditer(r"font-size:\s*(\d+(?:\.\d+)?)px", app) if float(m[1]) < 12 and "sup" not in app[max(0, m.start() - 60):m.start()].split("}")[-1]]
    assert not small, app[small[0].start() - 80:small[0].end()]
    assert re.search(r"^a\{color:inherit;", (APP / "index.html").read_text(encoding="utf-8"), re.M)
