"""The Postgres 19 move is proven on a real estate (queue pg19-upgrade, slice 4): the sandbox journey pg_upgrade puts a
probe row in 18, carries it with `./securax pg carry`, finds it in 19, and starts 18 again afterwards. Docker is not in
every session, so these static checks hold the journey's shape; CI runs it live when compose or the CLI changes."""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = (ROOT / "sandbox" / "run.py").read_text()
IMPACT = json.loads((ROOT / "lifecycle" / "impact.json").read_text())


def _journey():
    start = RUN.index('@journey("pg_upgrade"')
    m = re.search(r"\n@journey\(", RUN[start + 1:])
    return RUN[start:start + 1 + m.start()] if m else RUN[start:]


def test_journey_is_defined():
    assert re.search(r'@journey\("pg_upgrade", "[^"]+"\)\ndef j_pg_upgrade\(sb: H\.Sandbox, c: Checks\):', RUN)


def test_it_seeds_18_with_a_probe_row():
    body = _journey()
    assert "postgres:18-alpine" in RUN and '"--network", "none"' in RUN
    assert "CREATE TABLE carry_probe(id int)" in body and "VALUES (7)" in body


def test_it_runs_pg_carry_and_finds_the_row_in_19():
    body = _journey()
    assert 'sb.securax("pg", "carry"' in body
    carry = body.index('sb.securax("pg", "carry"')
    after = body[carry:]
    assert '_psql(pg, "SELECT id FROM carry_probe")' in after
    assert 'startswith("19")' in body


def test_it_checks_18_again_after_the_estate_stops():
    body = _journey()
    after = body[body.index('sb.securax("pg", "carry"'):]
    down = after.index("sb.down()")
    assert "_pg18(back, pw)" in after[down:]
    assert '_psql(back, "SELECT id FROM carry_probe")' in after[down:]


def test_it_cleans_up_even_on_failure():
    body = _journey()
    final = body[body.index("finally:"):]
    assert '"docker", "rm", "-f"' in final and "PG18_VOL" in final and '"volume", "rm", "-f"' in final


def test_impact_maps_the_journey_where_backup_restore_is():
    homes = [k for k, v in IMPACT["components"].items() if "backup_restore" in v.get("guarded_by", [])]
    assert homes
    for k in homes:
        assert "pg_upgrade" in IMPACT["components"][k]["guarded_by"]
