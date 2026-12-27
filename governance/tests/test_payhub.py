"""The payment hub: one ledger with Venture, fees worked out right, one next step, and it can never move money."""
import datetime as dt
import json
import pathlib

import pytest

from governance import payhub as P


@pytest.fixture(autouse=True)
def private(tmp_path, monkeypatch):
    monkeypatch.setenv("SECURAX_VAULT_DIR", str(tmp_path))
    monkeypatch.setattr(P, "today", lambda: dt.date(2027, 3, 31))
    return tmp_path


def test_what_you_keep_after_fees():
    P.main(["rate", "USD=80"])
    got = {k["route"]: round(k["keep"], 2) for k in P.keep(1000, "INR", False, P.mine())}
    assert got == {"bank": 1000, "dodo": 933, "paddle": 910, "store": 850}      # 1000 - 5.5% - 0.15 x 80; 1000 - 5% - 0.50 x 80
    assert round({k["route"]: k["keep"] for k in P.keep(10, "USD", True, P.mine())}["dodo"], 2) == 724   # 800 - 44 - 32


def test_one_ledger_shared_with_venture():
    P.main(["rate", "USD=80"])
    assert P.main(["in", "10", "USD", "Plan", "--via", "dodo", "--from", "abroad", "--product", "personal"]) == 0
    assert P.main(["out", "300", "Server", "--for", "Hosting"]) == 0
    log = P.venture._mine()["log"]
    assert [(e["kind"], e["amount"]) for e in log] == [("revenue", 800), ("money", 300)] and log[0]["paid"] == 10 and log[0]["product"] == "personal"
    assert P.venture.ledger()["revenue"] == 800
    p = P.page()
    assert (p["in"], p["out"], p["year_abroad"]) == (800, 300, 800)


def test_the_worst_thing_comes_first_and_only_one_is_open(capsys):
    P.main(["budget", "hosting=1000"])
    P.main(["out", "1500", "Server", "--for", "hosting"])
    P.main(["due", "Domain", "1200", "2027-03-20", "--every", "year"])
    capsys.readouterr()
    P.main([])
    out = capsys.readouterr().out
    assert "Do this now: Domain" in out and "Later (1): hosting is over its budget" in out and out.count("Do this now") == 1


def test_a_paid_bill_moves_to_its_next_date():
    P.main(["due", "Host", "500", "2027-01-31", "--every", "month"])
    assert P.main(["paid", "host"]) == 0
    assert P.mine()["due"][0]["date"] == "2027-02-28" and P.venture._mine()["log"][-1]["for"] == "bills"
    assert P.after(dt.date(2028, 2, 29), "year") == dt.date(2029, 2, 28) and P.after(dt.date(2027, 12, 5), "month") == dt.date(2028, 1, 5)


def test_the_tax_line_is_seen_before_it_is_crossed():
    P.main(["in", "1700000", "Contract", "--via", "bank"])
    assert any("GST" in x for x in P.page()["todo"]) and P.fy_start(dt.date(2027, 4, 1)) == "2027-04-01" and P.fy_start(dt.date(2027, 3, 31)) == "2026-04-01"


@pytest.mark.parametrize("args", [["in", "10"], ["in", "x", "a", "--via", "dodo"], ["in", "-5", "a", "--via", "dodo"], ["in", "nan", "a", "--via", "dodo"], ["keep", "10", "EUR"],
                                  ["budget", "x"], ["rate", "INR=2"], ["rate", "USD=0"], ["due", "a", "1", "soon"], ["paid", "none"], ["out", "5", "a", "--card", "1"], ["charge"]])
def test_a_wrong_line_says_what_to_do_and_writes_nothing(args, private, capsys):
    assert P.main(args) == 2 and capsys.readouterr().err.strip()
    assert not (private / "venture.json").exists() and not (private / "payhub.json").exists()


def test_indian_grouping():
    assert [P.rs(x) for x in (0, 999, 1000, 123456, 12345678, -448)] == ["\u20b90", "\u20b9999", "\u20b91,000", "\u20b91,23,456", "\u20b91,23,45,678", "-\u20b9448"]


def test_private_file_and_no_way_to_move_money(private):
    P.main(["budget", "ads=10"])
    assert (private / "payhub.json").stat().st_mode & 0o077 == 0
    src = pathlib.Path(P.__file__).read_text("utf-8")
    assert not [w for w in ("urllib", "requests", "http.client", "socket", "subprocess", "API_KEY") if w in src]


def test_every_route_says_what_it_costs_and_when_that_was_read():
    for r in json.loads((pathlib.Path(P.__file__).parent / "payhub.json").read_text("utf-8"))["routes"].values():
        assert r["use"] and r["seller"] and dt.date.fromisoformat(r["seen"]) and {"pct_home", "fixed_home", "pct_abroad", "fixed_abroad"} <= set(r)
