"""A model list written with the vault shut dropped the person's cloud models (2026-12-29: asking `./securax keys` what was there switched the voice model off).
So the list is written in one place that opens the vault first, and `keys` with nobody at the keyboard only tells, and changes nothing."""
import importlib.util
import os
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CLI = (ROOT / "securax").read_text("utf-8")


def test_the_model_list_is_written_in_one_place_with_the_vault_open():
    calls = [x for x in CLI.splitlines() if "gen_litellm_config.py" in x and "--write" in x and "--baseline" not in x]
    assert len(calls) == 1 and re.match(r"router_config\(\)\{ keys_unlock quiet; python3 ", calls[0]), calls
    assert len(re.findall(r"router_config (?:2>&1 )?>/dev/null", CLI)) >= 6


def test_asking_what_is_there_changes_nothing(tmp_path):
    here = tmp_path / "estate"
    (here / "local/compose").mkdir(parents=True)
    shutil.copy(ROOT / "securax", here / "securax")
    shutil.copy(ROOT / "local/compose/gen_litellm_config.py", here / "local/compose")
    shutil.copytree(ROOT / "governance", here / "governance", ignore=shutil.ignore_patterns("tests", "__pycache__"))
    shutil.copy(ROOT / "brand.env", here / "brand.env")
    (here / "local/compose/.env").write_text("GEMINI_API_KEY=\n")
    made = here / "local/compose/litellm-config.generated.yaml"
    made.write_text("as it was\n")
    env = {"PATH": os.environ["PATH"], "HOME": str(tmp_path), "TERM": "dumb"}
    for words in ([], ["list"], ["what"]):
        r = subprocess.run(["bash", str(here / "securax"), "keys", *words], env=env, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=60, start_new_session=True)
        assert "Set up" not in r.stdout and re.search("[Kk]ey", r.stdout), (words, r.stdout[-300:], r.stderr[-300:])
        assert made.read_text() == "as it was\n" and (here / "local/compose/.env").read_text() == "GEMINI_API_KEY=\n", words


def test_a_note_beside_an_empty_key_is_not_a_key(tmp_path):
    spec = importlib.util.spec_from_file_location("gen_cfg", ROOT / "local/compose/gen_litellm_config.py")
    gen = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gen)
    f = tmp_path / "e"
    f.write_text("XAI_API_KEY=   # get one at the provider\nA=x#y\nB='z'\n")
    assert gen.parse_env_file(str(f)) == {"XAI_API_KEY": "", "A": "x#y", "B": "z"}
