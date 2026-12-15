"""`why` recognises an n8n database made by a newer n8n, and the shipped n8n image stays on major version 3."""
import importlib.util
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("why_n8n_under_test", ROOT / "governance" / "why.py")
why = importlib.util.module_from_spec(spec)
spec.loader.exec_module(why)


def test_n8n_migration_failure_gets_its_own_restore_hint():
    log = "n8n ready\nError: migrations failed for n8n database"
    assert why.hint(log) == (
        "n8n data was upgraded by a newer n8n and this one cannot read it. Restore the backup ./securax update took first: "
        "./securax restore latest. Your other data is untouched."
    )


def test_generic_database_failure_keeps_the_generic_hint_without_n8n():
    h = why.hint("sqlalchemy.exc OperationalError")
    assert h == (
        "The app could not open its database. Take a backup first (./securax backup), then ./securax down and ./securax up. "
        "Do not delete the data volume."
    )
    assert "n8n" not in h.lower()


def test_n8n_service_image_is_on_major_version_3():
    lines = (ROOT / "local" / "compose" / "docker-compose.yml").read_text().splitlines()
    services = next(i for i, line in enumerate(lines) if re.match(r"^services:\s*$", line))
    start = next(i for i, line in enumerate(lines[services + 1:], services + 1) if re.match(r"^  n8n:\s*(#.*)?$", line))
    image = None
    for line in lines[start + 1:]:
        if re.match(r"^  \S", line):
            break
        m = re.match(r"^\s+image:\s*(\S+)", line)
        if m:
            image = m.group(1)
            break
    assert image is not None, "n8n service has no image"
    assert image.startswith("n8nio/n8n:3"), image
