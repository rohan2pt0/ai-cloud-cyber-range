"""The privacy notice (PRIVACY.md): a draft, in plain words, naming every part and every declared flow, and no person or address."""
import importlib.util
import json
import pathlib
import re

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]


@pytest.fixture(scope="module")
def rg():
    spec = importlib.util.spec_from_file_location("release_gates_under_test", ROOT / "governance" / "release_gates.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def notice():
    path = ROOT / "PRIVACY.md"
    assert path.exists(), "PRIVACY.md does not exist"
    return path.read_text()


def test_the_notice_is_a_draft_and_opens_with_the_draft_line():
    head = [ln for ln in notice().splitlines() if ln.strip()][:5]
    assert any("draft: not in force until the owner and counsel approve it" in ln.lower() for ln in head), \
        "PRIVACY.md must open with the draft line in its first 5 non-empty lines"


def test_the_notice_has_the_seven_parts_by_name(rg):
    text = notice().lower()
    missing = [p for p in rg.PRIVACY_PARTS if p not in text]
    assert not missing, f"PRIVACY.md does not name: {missing}"


def test_every_declared_flow_is_named():
    text = notice().lower()
    flows = json.loads((ROOT / "governance" / "release-gates.json").read_text())["flows"]
    missing = [f["id"] for f in flows if f["id"].lower() not in text]
    assert not missing, f"PRIVACY.md does not name: {missing}"


def test_it_says_what_is_never_collected():
    assert re.search(r"what we never collect", notice(), re.I), "PRIVACY.md must say what we never collect"


def test_it_names_no_person_and_holds_no_address():
    text = notice()
    assert "the contact on the site" in text.lower(), "PRIVACY.md must point to the contact on the site"
    assert not re.search(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b", text), "PRIVACY.md must hold no e-mail address"
    assert not re.search(r"https?://", text, re.I), "PRIVACY.md must hold no URL"
    assert not re.search(r"\b(?:\d[ -]?){13,19}\b", text), "PRIVACY.md must hold no long digit run"


def test_it_is_in_plain_words():
    text = notice()
    jargon = [w for w in ("DSCR", "KPI", "KRI", "IRR", "CAGR", "PII", "DPIA", "SLA") if re.search(rf"\b{w}\b", text, re.I)]
    assert not jargon, f"PRIVACY.md uses jargon: {jargon}"
    prose = re.sub(r"[*`#>]", "", text)                                  # measure the words, not the markdown markers
    over = [s for s in re.split(r"(?<=[.!?])\s+", prose) if len(s.split()) > 40]
    assert not over, f"PRIVACY.md has a sentence over 40 words: {max(over, key=lambda s: len(s.split())).strip()}"
