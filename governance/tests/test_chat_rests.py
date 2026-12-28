"""The separate Chat app may rest (`./securax stop chat`): every address of it leads to Ask, and nothing starts or downloads it by itself."""
import pathlib
import re
import subprocess

import pytest

from governance import cockpit, tls

ROOT = pathlib.Path(__file__).resolve().parents[2]
CLI = (ROOT / "securax").read_text("utf-8")


@pytest.mark.parametrize("internal", [False, True])
def test_its_addresses_lead_to_ask(tmp_path, monkeypatch, internal):
    monkeypatch.setattr(tls, "ENVF", tmp_path / ".env")
    on = tls.render_edge_conf("home.test", internal=internal)
    (tmp_path / ".env").write_text("CHAT_PROFILE=resting\n", "utf-8")
    off = tls.render_edge_conf("home.test", internal=internal)
    assert "open-webui" in on and "open-webui" not in off
    assert "return 302 https://hub.home.test/#ask;" in off and "return 302 https://$host/#ask;" in off and "location = /_up/chat { return 410; }" in off
    assert off.count("{") == off.count("}") and off.count("server {") == on.count("server {")      # every other door is as it was


def test_the_plain_address_says_it_rests_too():
    conf = (ROOT / "local/compose/guiding-map.conf").read_text("utf-8")
    assert re.search(r"location = /_up/chat  \{ if \(-f /srv/portal/chat-rests\) \{ return 410; \}", conf)


def test_the_phone_is_told(tmp_path, monkeypatch):
    data = {"metrics": [], "overall": "green"}
    monkeypatch.setattr(cockpit, "read_env", lambda *a: {})
    assert "rests" not in cockpit.health_card(data)
    monkeypatch.setattr(cockpit, "read_env", lambda *a: {"CHAT_PROFILE": "resting"})
    assert cockpit.health_card(data)["rests"] == ["chat"]


def test_no_start_names_it_while_it_rests_and_its_data_is_never_removed():
    fn = re.search(r"^less_chat\(\)\{.*$", CLI, re.M).group(0)
    say = lambda rests: subprocess.run(["bash", "-c", f"chat_rests(){{ {rests}; }}\n{fn}\nless_chat 'gateway open-webui open-webui-tls estate-sync'"], capture_output=True, text=True).stdout.strip()  # noqa: E731
    assert say("true") == "gateway estate-sync" and say("false") == "gateway open-webui open-webui-tls estate-sync"
    for f, svc in (("docker-compose.yml", "open-webui"), ("tls-internal.yml", "open-webui-tls")):
        part = (ROOT / "local/compose" / f).read_text("utf-8").split(f"\n  {svc}:\n")[1].split("\n    restart:")[0][:1800]
        assert '["${CHAT_PROFILE:-ai}"]' in part
    stop = CLI[CLI.index('if [ "${2:-}" = chat ]; then\n      preflight'):]
    stop = stop[:stop.index("\n    fi\n")]
    assert "rm -sf $_list" in stop and "volume rm" not in stop and " -v" not in stop
