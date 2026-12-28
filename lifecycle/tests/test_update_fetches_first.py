"""An update stops the estate for seconds, not for a download: what is new is fetched and built while the old parts still serve (2026-12-28, seen on a
real server: everything was down while a 2 GB image came in). The function itself runs here against a stand-in docker."""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLI = (ROOT / "securax").read_text("utf-8")


def _run(tmp_path, services, rc=0):
    (tmp_path / "bin").mkdir()
    d = tmp_path / "bin/docker"
    d.write_text(f"#!/bin/bash\necho \"$*\" >> {tmp_path}/log\ncase \"$*\" in *' ps '*) printf '{services}';; *) exit {rc};; esac\n")
    d.chmod(0o755)
    fn = re.search(r"^fetch_ahead\(\)\{.*?return 0; \}$", CLI, re.S | re.M).group(0)
    p = subprocess.run(["bash", "-uo", "pipefail", "-c", f'C(){{ echo "$1"; }}\nROOT="{ROOT}"\n{fn}\nfetch_ahead; echo "rc $?"'], capture_output=True, text=True,
                       env={"PATH": f"{tmp_path}/bin:/usr/bin:/bin", "HOME": str(tmp_path)})
    return p.stdout, (tmp_path / "log").read_text()


def test_it_happens_before_anything_stops():
    body = CLI[CLI.index("\n  update)"):]
    assert 0 < body.index("|| fetch_ahead") < body.index('"$0" down')


def test_only_the_parts_that_run_are_fetched_and_built(tmp_path):
    out, log = _run(tmp_path, "gateway\\nollama\\n")
    assert "pull --quiet --ignore-buildable gateway ollama" in log and "build --quiet gateway ollama" in log and " down" not in log and " up" not in log
    assert "rc 0" in out


def test_nothing_running_fetches_nothing_and_a_failed_fetch_stops_nothing(tmp_path):
    out, log = _run(tmp_path, "")
    assert "pull" not in log and "rc 0" in out
    (tmp_path / "2").mkdir()
    out, log = _run(tmp_path / "2", "gateway\\n", rc=1)
    assert "could be fetched ahead" in out and "rc 0" in out
