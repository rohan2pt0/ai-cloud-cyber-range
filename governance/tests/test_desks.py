"""The desks registry: one desk per job, who may act alone, what asks first, and a handover with no name in it."""
import copy
import json
import pathlib

import pytest

from governance import desks

IDS = {"launch", "press", "content", "legal", "money", "sales", "support", "product"}
FIELDS = ("id", "name", "outcome", "duties", "tools", "alone", "asks", "never", "handbook", "measures", "backup")


def _row(**kw):
    d = {"id": "x", "name": "X", "outcome": "An outcome", "duties": ["one"], "tools": ["t"], "alone": ["a"],
         "asks": ["b"], "never": ["c"], "handbook": ["h"], "measures": ["m"], "backup": "y"}
    d.update(kw)
    return d


def _keys(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield k
            yield from _keys(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from _keys(v)


def test_the_shipped_registry_has_no_problems():
    assert desks.problems() == []
    assert desks.problems(desks.registry()) == []
    assert desks.problems(desks.registry()["desks"]) == []


def test_the_shipped_registry_shape():
    ds = desks.registry()["desks"]
    assert {d["id"] for d in ds} == IDS
    for d in ds:
        for f in FIELDS:
            assert f in d and d[f], f"{d.get('id')}: missing or empty {f}"
            if isinstance(d[f], str):
                assert d[f].strip()
        a, b, c = (set(d[k]) for k in ("alone", "asks", "never"))
        assert not (a & b) and not (a & c) and not (b & c), f"{d['id']}: overlapping action lists"


@pytest.mark.parametrize("one,two", [("alone", "asks"), ("alone", "never"), ("asks", "never")])
def test_an_action_in_two_limit_lists_is_a_problem(one, two):
    d = copy.deepcopy(desks.registry())
    first = d["desks"][0]
    shared = first[one][0]
    if shared not in first[two]:
        first[two].append(shared)
    got = desks.problems(d["desks"])
    assert any(shared in str(m) and one in str(m) and two in str(m) and "both" in str(m) for m in got)


def test_problems_find_bad_ids_backups_and_records():
    rows = [_row(id="a", alone=["x"], asks=[], never=[], backup="a"), "not a desk",
            _row(id="a", alone=[], asks=[], never=[], backup="missing")]
    got = desks.problems(rows)
    assert any("share an id" in m for m in got)
    assert any("not a record" in m for m in got)
    assert any("backup cannot be itself" in m for m in got)
    assert any("backup missing is not a desk" in m for m in got)
    assert not any(": missing" in m for m in got)
    assert not any("missing desks" in m for m in got)
    backup_bad = desks.problems([_row(backup=5)])
    assert backup_bad == ["x: backup must be words"]
    bad = desks.problems({"desks": [{"id": "x"}]})
    assert any("missing outcome" in m for m in bad)
    assert not any("expected 8" in m for m in bad)
    assert any("must be a non-empty list of words" in m for m in bad)
    assert desks.problems("not a list") == ["the desk list is missing"]


def test_the_shipped_desk_ids_are_required(monkeypatch):
    rows = copy.deepcopy(desks.registry()["desks"])
    rows[-1]["id"] = "other"
    monkeypatch.setattr(desks, "registry", lambda: {"desks": rows})
    got = desks.problems()
    assert any("missing desks: product" in m for m in got)
    assert any("unknown desks: other" in m for m in got)


def test_the_shipped_shape_is_checked(monkeypatch):
    monkeypatch.setattr(desks, "registry", lambda: {"desks": [{"id": "only"}]})
    got = desks.problems()
    assert any("1 desks: expected 8" in m for m in got)
    assert any("missing outcome" in m for m in got)
    assert any("must be words" in m for m in got)
    assert any("must be a non-empty list of words" in m for m in got)


def test_can_says_alone_asks_or_no():
    assert desks.can("press", "send-email") == "asks"
    assert desks.can("press", "not-a-real-action") == "no"
    assert desks.can("press", "draft-reply") == "alone"
    assert desks.can("press", "delete-data") == "no"
    assert desks.can("not-a-desk", "send-email") == "no"


def test_limits_and_first_week_are_plain_words():
    d = desks.desk("press")
    lim = desks.limits(d)
    assert lim == ["Alone: " + ", ".join(d["alone"]), "Asks a person first: " + ", ".join(d["asks"]),
                   "Never: " + ", ".join(d["never"])]
    assert desks.limits({"alone": [], "asks": [], "never": []}) == ["Alone: nothing", "Asks a person first: nothing", "Never: nothing"]
    assert desks.first_week(d) == d["handbook"][:3]
    assert desks.first_week({"handbook": [], "duties": ["first duty"]}) == ["first duty"]
    assert desks.first_week({"handbook": [], "duties": ["a", "b", "c"]}) == ["a", "b"]
    assert desks.first_week({}) == ["Read the desk and do the first duty"]


def test_handover_is_plain_words_and_never_a_persons_name(tmp_path, monkeypatch, capsys):
    (tmp_path / "desks.json").write_text(json.dumps({"press": "Fake Desk Holder"}), "utf-8")
    monkeypatch.setenv("SECURAX_VAULT_DIR", str(tmp_path))
    capsys.readouterr()
    returned = desks.handover("press")
    printed = capsys.readouterr().out
    assert isinstance(returned, str) and "Handover: Press" in returned
    text = (printed + "\n" + returned).lower()
    assert "duties" in text and "limits" in text and "handbook" in text and "first week" in text
    assert "fake desk holder" not in text
    pub = json.loads((pathlib.Path(desks.__file__).parent / "desks.json").read_text("utf-8"))
    assert not (set(k.lower() for k in _keys(pub)) & {"person", "people", "owner"})


def test_the_command_reads_the_desks(capsys):
    assert desks.main([]) == 0
    out = capsys.readouterr().out
    assert all(i in out for i in IDS)
    assert desks.main(["list"]) == 0 and "Launch" in capsys.readouterr().out
    assert desks.main(["page"]) == 0 and "Press" in capsys.readouterr().out
    assert desks.main(["--help"]) == 0 and "desks" in capsys.readouterr().out
    assert desks.main(["help"]) == 0 and "desks" in capsys.readouterr().out
    assert desks.main(["-h"]) == 0
    assert desks.main(["nonsense"]) == 2


def test_the_command_shows_one_desk(capsys):
    assert desks.main(["show", "press"]) == 0
    out = capsys.readouterr().out
    assert "Press" in out and "Duties:" in out and "Limits:" in out and "Handbook:" in out and "Measures:" in out
    assert "Backup desk: content" in out
    assert desks.main(["show"]) == 2 and "Say which desk" in capsys.readouterr().out
    assert desks.main(["show", "nope"]) == 2 and "Say which desk" in capsys.readouterr().out
    assert desks.main(["show", "press", "extra"]) == 2


def test_the_command_says_who_decides_and_hands_over(capsys):
    assert desks.main(["can", "press", "send-email"]) == 0 and capsys.readouterr().out.strip() == "asks"
    assert desks.main(["can", "press", "nope"]) == 0 and capsys.readouterr().out.strip() == "no"
    assert desks.main(["can", "press"]) == 2 and "Say the desk and the action" in capsys.readouterr().out
    assert desks.main(["can", "nope", "x"]) == 2 and "Say which desk" in capsys.readouterr().out
    assert desks.main(["can", "press", "x", "y"]) == 2
    assert desks.main(["handover", "press"]) == 0 and "First week:" in capsys.readouterr().out
    assert desks.main(["handover"]) == 2 and "Say which desk" in capsys.readouterr().out
    assert desks.main(["handover", "press", "extra"]) == 2


def test_check_is_zero_when_whole_and_one_when_not(monkeypatch, capsys):
    assert desks.main(["check"]) == 0 and "ok: 8 desks" in capsys.readouterr().out
    monkeypatch.setattr(desks, "problems", lambda: ["a desk is broken"])
    assert desks.main(["check"]) == 1 and "bad: a desk is broken" in capsys.readouterr().out


def test_nothing_goes_public_without_a_person():
    """Owner's rule: no desk publishes, posts, sends or contacts anyone outside by itself."""
    for d in desks.registry()["desks"]:
        out = [a for a in d["alone"] if a.split("-")[0] in ("publish", "schedule", "send", "contact", "pay", "sign", "refund")]
        assert not out, f"{d['id']}: {out}"
