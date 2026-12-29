"""The public proof numbers are safe: only the named keys, only numbers and dates, and a name, an e-mail, an address or
money can never reach the page. A number that cannot be measured is left out, never shown as a false zero."""
import json
import pathlib

from governance import proof as P

ROOT = pathlib.Path(__file__).resolve().parents[2]
NOW = 1_000_000_000.0


def _iso(hours_ago):
    import datetime as dt
    return (dt.datetime.fromtimestamp(NOW - hours_ago * 3600, dt.timezone.utc)
            .isoformat().replace("+00:00", "Z"))


def _runs():
    def run(name, end, hours_ago, sha):
        return {"name": name, "conclusion": end, "created_at": _iso(hours_ago), "head_sha": sha}
    return [run("devsecops", "success", 50, "a"), run("e2e-sandbox", "failure", 40, "b"),
            run("e2e-sandbox", "success", 36, "b")]


def test_only_the_allowed_keys_and_only_numbers_and_dates():
    out = P.numbers(_runs(), {"updates_per_week": 24.0, "tests": 750, "threat_models": 52,
                              "open_model_share": 0.83, "as_of": "2024-01-15"}, now=NOW)
    assert set(out) <= set(P.ALLOWED)
    assert out["updates_per_week"] == 24.0 and out["tests"] == 750 and out["threat_models"] == 52
    assert out["open_model_share"] == 0.83 and out["as_of"] == "2024-01-15"
    assert out["checks_broken_share"] == 0.5 and out["time_to_put_right_hours"] == 4.0
    for key, value in out.items():
        ok = isinstance(value, (int, float)) and not isinstance(value, bool) or (
            isinstance(value, str) and P.DATE_RE.fullmatch(value))
        assert ok, f"{key} is not a number or a date: {value!r}"


def test_the_output_is_never_leaked_personal_data():
    out = P.numbers(None, {"tests": 1})
    text = json.dumps(out)
    assert "@" not in text and "Rs" not in text


def test_an_unknown_key_raises():
    for facts in ({"galactic_overlord": 1}, {"total_spend": 500}):
        try:
            P.numbers([], facts)
        except ValueError:
            continue
        raise AssertionError(f"{facts} should have raised ValueError")


def test_a_name_an_email_an_address_or_money_raises():
    for bad in ("Jane Doe", "jane@example.com", "12 Main Street", "Rs 1,20,000", "1,20,000"):
        try:
            P.numbers([], {"tests": bad})
        except ValueError:
            continue
        raise AssertionError(f"{bad!r} should have raised ValueError")


def test_a_number_that_cannot_be_measured_is_left_out_never_zero():
    out = P.numbers([], {"tests": None})
    assert "tests" not in out
    assert "checks_broken_share" not in out and "time_to_put_right_hours" not in out
    assert "updates_per_week" not in out and "threat_models" not in out and "open_model_share" not in out


def test_a_real_zero_is_kept_because_it_was_measured():
    out = P.numbers(None, {"tests": 0})
    assert out["tests"] == 0


def test_the_repository_gatherer_returns_only_safe_numbers():
    facts = P.repo_facts()
    assert set(facts) <= set(P.ALLOWED)
    assert isinstance(facts["tests"], int) and facts["tests"] > 0
    models = json.loads((ROOT / "governance" / "threat-models.json").read_text("utf-8"))["models"]
    assert facts["threat_models"] == len(models)
    assert 0.0 <= facts["open_model_share"] <= 1.0
    assert isinstance(facts["updates_per_week"], (int, float))
    assert set(P.numbers(None, facts)) <= set(P.ALLOWED)


def test_the_command_writes_nothing_without_out(tmp_path):
    facts = tmp_path / "facts.json"
    facts.write_text(json.dumps({"tests": 750, "updates_per_week": 12.0}), "utf-8")
    assert P.main(["--facts", str(facts)]) == 0
    assert sorted(p.name for p in tmp_path.iterdir()) == ["facts.json"]


def test_the_command_writes_the_file_only_with_out(tmp_path):
    facts = tmp_path / "facts.json"
    facts.write_text(json.dumps({"tests": 750}), "utf-8")
    out = tmp_path / "proof.json"
    assert P.main(["--facts", str(facts), "--out", str(out)]) == 0
    data = json.loads(out.read_text("utf-8"))
    assert set(data) <= set(P.ALLOWED) and data["tests"] == 750
