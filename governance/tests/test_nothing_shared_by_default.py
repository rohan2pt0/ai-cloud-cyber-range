"""Nothing is shared by default (queue defaults-no-sharing): each borrowed program that reports its use to its maker, or puts a public share button in
front of a person, is told not to; a new program must be looked at and listed here. And the app itself asks before anything leaves."""
import pathlib
import re

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]
QUIET = {   # image -> what must be said to it (read in its own documentation, 2026-12-29)
    "grafana/grafana": {"GF_ANALYTICS_REPORTING_ENABLED": "false", "GF_ANALYTICS_CHECK_FOR_UPDATES": "false", "GF_ANALYTICS_CHECK_FOR_PLUGIN_UPDATES": "false", "GF_SNAPSHOTS_EXTERNAL_ENABLED": "false"},
    "grafana/loki": {"command": "-reporting.enabled=false"},
    "n8nio/n8n": {"N8N_DIAGNOSTICS_ENABLED": "false", "N8N_VERSION_NOTIFICATIONS_ENABLED": "false"},
    "ghcr.io/open-webui/open-webui": {"ENABLE_COMMUNITY_SHARING": "false", "ENABLE_VERSION_UPDATE_CHECK": "false"},
    "mintplexlabs/anythingllm": {"DISABLE_TELEMETRY": "true"},
    "mattermost/mattermost-team-edition": {"MM_LOGSETTINGS_ENABLEDIAGNOSTICS": "false"},
    "aquasec/trivy": {"entrypoint": "--disable-telemetry --skip-version-check"},
    "codercom/code-server": {"command": "--disable-telemetry"},
}
# No usage report that is on by default is known to us. LiteLLM was read (docs.litellm.ai/docs/proxy/telemetry: off when self-hosted); the others are not all read
# to the bottom, so this list is what to check again when one of them changes hands or licence (queue licence-turns).
KNOWN = {"chrislusf/seaweedfs", "cloudflare/cloudflared", "ghcr.io/berriai/litellm", "ghcr.io/dani-garcia/vaultwarden", "ghcr.io/openbao/openbao", "nginx", "ollama/ollama",
         "postgres", "prom/alertmanager", "prom/prometheus", "quay.io/keycloak/keycloak", "universonic/stable-diffusion-webui", "securax/estate-sync", "securax/front-door", "securax/pdf-suite", "securax/voice", "vulnbank/llm-gateway"}


def services():
    class Loose(yaml.SafeLoader):
        pass
    Loose.add_multi_constructor("!", lambda ld, _s, n: ld.construct_sequence(n) if isinstance(n, yaml.SequenceNode) else ld.construct_mapping(n) if isinstance(n, yaml.MappingNode) else ld.construct_scalar(n))
    for f in sorted((ROOT / "local/compose").glob("*.yml")):
        for name, s in ((yaml.load(f.read_text("utf-8"), Loose) or {}).get("services") or {}).items():
            if isinstance(s, dict) and s.get("image"):
                image = re.sub(r"^\$\{\w+:-(.*)\}$", r"\1", s["image"]).split("@")[0]
                yield f.name, name, image.rsplit(":", 1)[0], s


def test_every_borrowed_program_is_told_to_keep_quiet():
    seen = set()
    for where, name, image, s in services():
        assert image in QUIET or image in KNOWN, f"{where}: {name} runs {image}. Read what it sends by default, then list it here"
        env = s.get("environment") or {}
        env = env if isinstance(env, dict) else dict(x.split("=", 1) for x in env)
        for key, want in QUIET.get(image, {}).items():
            line = key in ("command", "entrypoint")
            said = " ".join(map(str, s.get(key) or [])) if line else str(env.get(key))
            assert (want in said) if line else said == want, f"{where}: {name} needs {key}={want}"
        seen.add(image)
    assert set(QUIET) <= seen, f"no longer run, take them off the list: {set(QUIET) - seen}"


def test_the_app_asks_before_anything_leaves():
    ops = (ROOT / "guiding-map/ops.js").read_text("utf-8")
    on = set(re.findall(r'G\("(gm_\w+)", (?:true|1)\)', ops))
    assert on <= {"gm_ambient", "gm_calm", "gm_focus_show", "gm_haptics", "gm_more_all", "gm_open_sound", "gm_simple"}, f"starts switched on: {on}. If it sends anything, it must start off"
    egress = (ROOT / "guiding-map/shared/egress.js").read_text("utf-8")
    assert "Sealed mode (gm_sealed) allows no outside service at all" in egress and "only those outside services they switched on themselves" in egress
