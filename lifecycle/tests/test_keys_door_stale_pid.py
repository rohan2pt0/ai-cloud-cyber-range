"""`./securax up` runs under `set -e`: a keys door that is already gone (a restart, a crash) must not end the start-up."""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_a_dead_keys_door_does_not_stop_the_start_up(tmp_path):
    src = (ROOT / "securax").read_text("utf-8")
    door = re.search(r'^keys_door\(\)\{.*?^  echo \$! > "\$pidf"; \}$', src, re.S | re.M).group(0)
    gone = subprocess.Popen(["true"])
    gone.wait()
    pid = tmp_path / ".securax" / "keys-door.pid"
    pid.parent.mkdir()
    pid.write_text(str(gone.pid))
    run = subprocess.run(["bash", "-c", f"set -euo pipefail\n{door}\nkeys_door stop\necho STILL-RUNNING"],
                         env={"HOME": str(tmp_path), "PATH": "/usr/bin:/bin", "ROOT": str(ROOT)}, capture_output=True, text=True)
    assert run.returncode == 0 and "STILL-RUNNING" in run.stdout, run.stderr
    assert not pid.exists()
