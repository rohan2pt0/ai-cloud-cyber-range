"""Owner, 2026-12-27: "I need to utilize every bit and byte I am paying for". Found the same day on a rented 8 GB server: it ran the laptop's
small model with 5 GB of memory idle, and dropped it after half an hour, so the next question waited 13 seconds."""
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _size(tmp_path, mem, dedicated, extra=""):
    cli = (ROOT / "securax").read_text("utf-8")
    fn = lambda n: re.search(r"^" + n + r"\(\)\{.*?^\}$", cli, re.M | re.S).group(0)  # noqa: E731
    one = lambda n: re.search(r"^" + n + r"\(\)\{.*\}.*$", cli, re.M).group(0)  # noqa: E731
    env = tmp_path / "local" / "compose" / ".env"
    env.parent.mkdir(parents=True, exist_ok=True)
    env.write_text("OLLAMA_KEEP_ALIVE=30m\n" + ("SECURAX_DEDICATED=1\n" if dedicated else "") + extra)
    skv = re.search(r"^skv\(\) ?\{.*?(?:\}$)", cli, re.M | re.S).group(0)
    sh = "\n".join(["C(){ echo \"$1\"; }", f'ROOT="{tmp_path}"', one("ev"), skv, fn("docker_res"), fn("autosize"), "autosize"])
    r = subprocess.run(["bash", "-c", sh], capture_output=True, text=True, env={"PATH": "/usr/bin:/bin:/usr/local/bin", "SECURAX_SIM_MEM_MB": str(mem), "SECURAX_SIM_CPUS": "2"})
    assert "Sized to this machine" in r.stdout, r.stderr
    return dict(x.split("=", 1) for x in env.read_text().splitlines() if "=" in x)


def test_a_server_of_its_own_uses_its_memory(tmp_path):
    e = _size(tmp_path, 7941, True)
    assert e["LOCAL_MODEL"] == "qwen2.5:3b" and e["OLLAMA_KEEP_ALIVE"] == "-1"


def test_a_laptop_of_the_same_size_keeps_room_for_its_owner(tmp_path):
    e = _size(tmp_path, 7941, False)
    assert e["LOCAL_MODEL"] == "qwen2.5:1.5b" and e["OLLAMA_KEEP_ALIVE"] == "30m"


def test_a_persons_own_choice_is_kept(tmp_path):
    e = _size(tmp_path, 7941, True, "LOCAL_MODEL=mine:1b\nLOCAL_MODEL_PIN=1\n")
    assert e["LOCAL_MODEL"] == "mine:1b"


def test_the_server_installer_says_the_machine_is_its_own():
    assert "SECURAX_DEDICATED=1" in (ROOT / "install.sh").read_text("utf-8")
