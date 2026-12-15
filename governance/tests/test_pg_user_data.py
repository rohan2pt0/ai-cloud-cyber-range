"""VulnBank Postgres major-version upgrade check (queue pg19-upgrade, slice 2): the doctor can tell how much of your
own data the range Postgres holds before a move to a new major version, so the helper and the doctor line are held
here as plain static checks on the one CLI."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SH = ROOT / "securax"
TEXT = SH.read_text()


def _function(name):
    start = TEXT.index(name + "(){")
    end = TEXT.index("\n}", start) + 2
    return TEXT[start:end]


def _doctor():
    start = TEXT.index("  doctor)")
    end = TEXT.index("\n  demo)", start)
    return TEXT[start:end]


def test_pg_user_data_is_defined_near_the_helpers():
    assert "pg_user_data(){" in TEXT


def test_pg_user_data_finds_the_range_postgres_and_counts_your_objects():
    body = _function("pg_user_data")
    assert "docker ps -q" in body
    assert "com.docker.compose.project=vulnbank-range" in body
    assert "com.docker.compose.service=postgres" in body
    assert "unknown" in body
    assert "psql -U range -d range -tAc" in body
    assert "pg_tables" in body
    assert "pg_database" in body
    assert "return 2" in body
    assert "return 0" in body


def test_doctor_reports_what_pg_user_data_finds():
    block = _doctor()
    assert "pg_user_data" in block
    assert "safe to move to a new major version" in block
    assert "back up first (./securax backup)" in block
