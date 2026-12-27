"""`./securax start` waits for a steady answer (2026-12-27: a service answered, blinked, and the command gave up on it)."""
import pathlib
import subprocess

SRC = (pathlib.Path(__file__).resolve().parents[2] / "securax").read_text("utf-8")
LOOP = next(x for x in SRC.splitlines() if x.strip().startswith("_i=0; _ok=0; while"))


def _run(answers: str) -> str:
    script = f'''set -e
n=0; A=({answers}); web_up(){{ local a="${{A[$n]:-${{A[-1]}}}}"; n=$((n+1)); [ "$a" = 1 ]; }}; sleep(){{ :; }}; _n=x; _pt=1
{LOOP}
echo "$_ok $_i"'''
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True, check=True).stdout.strip()


def test_a_blink_means_wait_on_and_a_dead_service_is_said_to_be_down():
    assert _run("1 1") == "1 0"
    assert _run("0 1 0 1 1") == "1 2"
    assert _run("0") == "0 40"
