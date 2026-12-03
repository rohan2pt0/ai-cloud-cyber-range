"""Doc 138 stays honest: its threat totals match the register, and every risk tag on a diagram has a row in section 10."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = (ROOT / "docs" / "securax" / "138-ARCHITECTURE-MAP.md").read_text("utf-8")


def test_totals_match_the_threat_register():
    models = json.loads((ROOT / "governance" / "threat-models.json").read_text("utf-8"))["models"]
    threats = [t for m in models.values() for t in m["threats"]]
    m = re.search(r"Totals: \*\*(\d+) threat models, (\d+) threats\*\*: (\d+) mitigated with proof, (\d+) accepted", DOC)
    assert m, "section 7 has no totals line"
    assert [int(x) for x in m.groups()] == [len(models), len(threats), sum(t["status"] == "mitigated" for t in threats),
                                            sum(t["status"] == "accepted" for t in threats)], "rerun the count in section 7"


def test_every_risk_tag_has_a_row_and_a_colour():
    tags = set(re.findall(r"⚠[^\]\"]*?\b(R\d+)", DOC)) | {t for s in re.findall(r"⚠ ([R\d ·,a-z-]+)", DOC) for t in re.findall(r"R\d+", s)}
    rows = set(re.findall(r"^\| (R\d+) \|", DOC, re.M))
    assert tags and tags <= rows, f"tags without a row in section 10: {sorted(tags - rows)}"
    assert DOC.count("classDef crit") >= 3, "the critical colour is drawn on diagrams 1, 3c and 7"
