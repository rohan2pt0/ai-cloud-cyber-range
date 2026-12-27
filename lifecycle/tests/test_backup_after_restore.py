"""Found on a real server, 2026-12-27: a restore made the chat's volume without its label, so every later backup left the chats out and still said
"saved & verified". A backup now finds a volume by its label or by its name, and a restore gives the label back."""
import importlib.util
import pathlib
import stat

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("cli_restore", HERE / "test_cli_restore_and_stop.py")
cli = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cli)

DOCKER = """#!/bin/sh
echo "docker $*" >> "$CALLS"
case "$*" in
  "volume ls -q --filter label="*) echo vulnbank-range_estatesync ;;
  "volume ls -q --filter name="*) printf 'vulnbank-range_estatesync\\nvulnbank-range_openwebui\\nvulnbank-range_ollama\\n' ;;
esac
exit 0
"""


def test_a_volume_without_its_label_is_still_backed_up(tmp_path):
    home, bindir, calls = cli._estate(tmp_path)
    tool = bindir / "docker"
    tool.write_text(DOCKER)
    tool.chmod(tool.stat().st_mode | stat.S_IEXEC)
    _, log = cli._run(home, bindir, calls, "backup", str(tmp_path / "out"))
    made = [x for x in log.splitlines() if x.startswith("docker run") and " czf " in x]
    assert sum("vulnbank-range_openwebui:/v" in x for x in made) == 1, log
    assert sum("vulnbank-range_estatesync:/v" in x for x in made) == 1, "once, though both ways find it"
    assert not any("vulnbank-range_ollama:/v" in x for x in made), "models are downloaded again, not backed up"


def test_a_restore_gives_the_volume_its_label_back(tmp_path):
    home, bindir, calls = cli._estate(tmp_path)
    good = cli._backup_file(tmp_path, ["vulnbank-range_openwebui"])
    _, log = cli._run(home, bindir, calls, "restore", str(good), "--yes")
    line = next(x for x in log.splitlines() if x.startswith("docker volume create"))
    assert "com.docker.compose.project=vulnbank-range" in line and "com.docker.compose.volume=openwebui" in line
