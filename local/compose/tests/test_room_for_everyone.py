"""One part that grows without end must never take the others down (2026-12-28: the AI router had no limit on the live server). Every service has a
memory limit, comes back by itself, and keeps a bounded log; the parts a small server always runs fit inside it together."""
import pathlib
import re

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[3]


class Loader(yaml.SafeLoader):
    pass


Loader.add_multi_constructor("!", lambda loader, suffix, node: None)
SERVICES = yaml.load((ROOT / "local/compose/docker-compose.yml").read_text("utf-8"), Loader)["services"]      # noqa: S506
ALWAYS_ON = ["gateway", "litellm", "ollama", "open-webui", "guiding-map", "estate-sync"]
SERVER_MB = 8192


def mb(v) -> int:
    v = re.sub(r"^\$\{[A-Z_]+:-(.+)\}$", r"\1", str(v))
    m = re.fullmatch(r"(\d+)([mg])", v)
    assert m, f"unreadable memory limit {v!r}"
    return int(m[1]) * (1024 if m[2] == "g" else 1)


def test_every_service_has_a_limit_and_a_bounded_log():
    assert not [n for n, s in SERVICES.items() if not s.get("mem_limit")]
    assert not [n for n, s in SERVICES.items() if not (s.get("logging") or {}).get("options", {}).get("max-size")]


def test_every_part_a_person_relies_on_comes_back_by_itself():
    assert not [n for n, s in SERVICES.items() if {"core", "ai", "door"} & set(s.get("profiles", [])) and s.get("restart") != "unless-stopped"]


def test_a_small_server_holds_them_all_at_their_limits():
    """The local model takes what is left (OLLAMA_MEM is set from the machine's size), so it is counted at the smallest that answers: 3 GB."""
    others = sum(mb(SERVICES[n]["mem_limit"]) for n in ALWAYS_ON if n != "ollama") + mb(SERVICES["front-door"]["mem_limit"]) + mb(SERVICES["door-edge"]["mem_limit"])
    assert others + 3072 + 512 <= SERVER_MB, f"{others} MB before the model and the system"
