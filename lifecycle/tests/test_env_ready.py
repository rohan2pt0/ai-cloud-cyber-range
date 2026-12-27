"""A settings file is complete whoever made it first (the server rehearsal, 2026-12-27: HTTPS made .env, so no password existed)."""
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = (ROOT / "securax").read_text("utf-8")
FN = SRC[SRC.index("skv(){"):SRC.index("# ev KEY [DEFAULT]")]


def _ready(tmp_path, before):
    f = tmp_path / ".env"
    if before is not None:
        f.write_text(before)
    subprocess.run(["bash", "-c", f'ROOT="{ROOT}"\n{FN}\nenv_ready "{f}"'], check=True)
    return dict(x.split("=", 1) for x in f.read_text().splitlines() if "=" in x and not x.startswith("#")), f


def test_a_file_made_by_https_first_gets_everything_and_its_own_passwords(tmp_path):
    env, f = _ready(tmp_path, "TLS_DIR=/x\nCOMPOSE_FILE=docker-compose.yml:tls.yml\n")
    assert env["TLS_DIR"] == "/x" and env["COMPOSE_FILE"].endswith("tls.yml") and "LITELLM_MASTER_KEY" in env
    assert len(env["POSTGRES_PASSWORD"]) == 32 and len(env["GRAFANA_PASSWORD"]) == 32 and env["POSTGRES_PASSWORD"] != env["GRAFANA_PASSWORD"]
    assert f.stat().st_mode & 0o77 == 0


def test_a_new_file_has_no_placeholder_password(tmp_path):
    env, _ = _ready(tmp_path, None)
    assert not env["POSTGRES_PASSWORD"].startswith("change-me") and not env["GRAFANA_PASSWORD"].startswith("change-me")


def test_values_a_running_machine_already_uses_are_never_changed(tmp_path):
    before = "LITELLM_MASTER_KEY=sk-abc\nPOSTGRES_PASSWORD=change-me-strong\nGRAFANA_PASSWORD=mine\n"
    env, f = _ready(tmp_path, before)
    assert f.read_text() == before and env["GRAFANA_PASSWORD"] == "mine"
