"""VulnBank Postgres 19 move (queue pg19-upgrade, slice 3): Postgres 19 runs on its own volume, the 18 volume stays
declared and untouched so going back always works, and `./securax pg carry` reads 18 with a temporary, offline
container and loads the dump into 19. Held here as plain static checks; the live run is the sandbox journey (slice 4)."""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
SH = ROOT / "securax"
TEXT = SH.read_text()
COMPOSE = (ROOT / "local" / "compose" / "docker-compose.yml").read_text()


def _branch(name, nxt):
    start = TEXT.index(f"\n  {name})\n")
    end = TEXT.index(f"\n  {nxt})\n", start)
    return TEXT[start:end]


def _service(name):
    start = COMPOSE.index(f"\n  {name}:\n")
    m = re.search(r"\n  [a-z][a-z0-9-]*:\n", COMPOSE[start + 1:])
    return COMPOSE[start:start + 1 + m.start()] if m else COMPOSE[start:]


def _top_volumes():
    start = COMPOSE.index("\nvolumes:\n")
    m = re.search(r"\n[a-z]", COMPOSE[start + 1:])
    return COMPOSE[start:start + 1 + m.start()] if m else COMPOSE[start:]


def test_compose_runs_postgres_19_on_its_own_volume():
    svc = _service("postgres")
    assert "image: postgres:19-alpine" in svc
    assert "postgres:18-alpine" not in svc
    assert '"pgdata19:/var/lib/postgresql"' in svc
    assert "pgdata18:/" not in svc


def test_compose_still_declares_pgdata18_so_going_back_works():
    vols = _top_volumes()
    assert re.search(r"^  pgdata19:", vols, re.M)
    assert re.search(r"^  pgdata18:.*untouched", vols, re.M)


def test_carry_branch_reads_18_offline_and_loads_19():
    body = _branch("pg", "watch")
    assert "carry" in body
    assert "vulnbank-range_pgdata18" in body
    assert "docker volume inspect" in body
    assert "nothing to carry" in body
    assert "postgres:18-alpine" in body
    assert "--network none" in body
    assert "--rm" in body
    assert "pg_isready" in body
    assert "pg_dumpall -U range" in body
    assert "psql -U range -d postgres -v ON_ERROR_STOP=0" in body
    assert "com.docker.compose.service=postgres" in body
    assert "./securax up" in body
    assert 'ev POSTGRES_PASSWORD' in body
    assert "trap " in body and "rm -f" in body and "docker rm -f" in body


def test_carry_never_writes_to_pgdata18():
    body = _branch("pg", "watch")
    mounts = re.findall(r"-v \"?\$?\{?(\w+)\}?\"?:(\S+)", body)
    assert mounts == [("OLDVOL", "/var/lib/postgresql")]       # one mount: the temporary 18 reading its own files
    for bad in ("pg_restore", "pg_upgrade", "docker volume rm", "initdb"):
        assert bad not in body
    # the only psql that loads data goes into the running 19 service ($PG), never into the 18 container
    loads = re.findall(r"docker exec -i \"\$(\w+)\" psql", body)
    assert loads == ["PG"]
    assert "pgdata18" not in TEXT.replace(body, "").replace("vulnbank-range_pgdata18 >/dev/null", "")


def test_help_lists_pg_carry():
    m = re.search(r"cat <<'HELP'\n(.*?)\nHELP\n", TEXT, re.S)
    assert m and re.search(r"^  pg carry\s{2,}\S", m.group(1), re.M)


def test_doctor_suggests_pg_carry_when_18_data_is_kept():
    start = TEXT.index("  doctor)")
    block = TEXT[start:TEXT.index("\n  demo)", start)]
    assert "vulnbank-range_pgdata18" in block
    assert "./securax pg carry" in block
