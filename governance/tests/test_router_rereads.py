"""`./securax up` wrote a new list of AI models, but a router that was already running kept the old one: Compose does not see a change inside a file it mounts
(2026-12-30: the council's paid model was allowed, and the answer was "upstream model unavailable"). The start now restarts the router when, and only when, the list changed."""
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINES = (ROOT / "securax").read_text("utf-8").splitlines()


def part(name: str) -> str:
    at = next(i for i, x in enumerate(LINES) if x.strip().startswith(name + "(){"))
    end = at
    while not LINES[end].rstrip().endswith("}"):
        end += 1
    return "\n".join(LINES[at:end + 1])


def start(tmp_path: Path, before: str | None, after: str, up: int = 0, again: int = 0, inside: bool = False) -> tuple[list[str], str, int]:
    (tmp_path / "local/compose").mkdir(parents=True)
    (tmp_path / "bin").mkdir()
    (tmp_path / "bin/docker").write_text(f'#!/bin/sh\necho "$*" >> "{tmp_path}/said"\ncase "$*" in *" up "*) exit {up};; *) exit {again};; esac\n')
    (tmp_path / "bin/docker").chmod(0o755)
    made = tmp_path / "list.yaml"
    if before is not None:
        made.write_text(before)
    (tmp_path / "local/compose/tls-internal.yml").write_text("services:\n  litellm-tls:\n")
    if inside:
        (tmp_path / "local/compose/.env").write_text("COMPOSE_FILE=docker-compose.yml:tls.yml:tls-internal.yml\nTLS_INTERNAL=1\n")
    was = next(x for x in LINES if x.strip().startswith("ROUTER_WAS="))
    script = "\n".join(["set -euo pipefail", "C(){ echo \"$*\"; }", "keys_unlock(){ :; }", f'ROOT="{tmp_path}"; GENCFG="{made}"; UPLOG="{tmp_path}/log"', was, f'printf %s "{after}" > "$GENCFG"',
                        part("tls_on"), part("has_sidecar"), part("internal_on"), part("ai_restart"), part("dc_up"), part("router_reread"), "if dc_up a; then echo STARTED; else echo FAILED; fi", "if dc_up b; then :; fi"])
    r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=30, env={"PATH": f"{tmp_path}/bin:{os.environ['PATH']}"})
    return (tmp_path / "said").read_text().splitlines(), r.stdout, r.returncode


def test_a_changed_list_restarts_the_router_once(tmp_path):
    said, out, code = start(tmp_path, "one", "one two")
    assert [x for x in said if "restart" in x] == ["compose --profile ai restart litellm"] and "STARTED" in out and code == 0
    assert "restart" in said[1], said                            # after the start, never before it


def test_the_same_list_or_a_first_start_restarts_nothing(tmp_path):
    for i, before in enumerate(("one", None)):
        said, out, code = start(tmp_path / str(i), before, "one")
        assert not [x for x in said if "restart" in x] and "STARTED" in out and code == 0


def test_a_failed_start_is_still_a_failed_start(tmp_path):
    said, out, _ = start(tmp_path, "one", "two", up=1)
    assert "FAILED" in out and not [x for x in said if "restart" in x]


def test_a_router_that_will_not_restart_is_said_and_stops_nothing(tmp_path):
    _, out, code = start(tmp_path, "one", "two", again=1)
    assert "did not restart" in out and "STARTED" in out and code == 0


def test_the_tls_server_beside_the_router_follows_it(tmp_path):
    said, _, code = start(tmp_path, "one", "two", inside=True)      # it lives in the router's own network: left behind, every encrypted call is refused
    assert [x for x in said if "restart" in x] == ["compose --profile ai restart litellm", "compose --profile ai restart litellm-tls"] and code == 0


def test_nobody_restarts_the_router_another_way():
    other = [x for x in LINES if "restart litellm" in x and "ai_restart litellm" not in x and not x.lstrip().startswith("#")]
    assert not other, other
