"""A raw tar of a live Postgres volume is not consistent and cannot load into a newer major, so ./securax backup
dumps the running VulnBank Postgres with pg_dumpall, and ./securax restore --pg-dump loads it back with psql."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLI = (ROOT / "securax").read_text("utf-8")


def branch(name: str) -> str:
    start = CLI.index(f"  {name})")
    end = CLI.index("\n  watch)", start) if name == "restore" else CLI.index("\n  restore)", start)
    return CLI[start:end]


def test_backup_dumps_postgres_and_records_it_in_the_manifest():
    b = branch("backup")
    assert "com.docker.compose.service=postgres" in b
    assert "pg_dumpall -U range" in b
    assert "postgres-dump.sql.gz" in b
    assert '"$STG/MANIFEST"' in b
    assert "postgres-dump" in b


def test_restore_offers_pg_dump_and_pipes_the_dump_into_psql():
    r = branch("restore")
    assert "--pg-dump" in r
    assert "postgres-dump.sql.gz" in r
    assert "psql -U range -d postgres -v ON_ERROR_STOP=0" in r
