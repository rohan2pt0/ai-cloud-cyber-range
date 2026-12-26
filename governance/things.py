#!/usr/bin/env python3
"""The estate's device rail: what SecuRAX offers a mirror, a home hub or a device built at home, in one neutral form.

    ./securax things                    what a device can see and ask for, and what it never can
    ./securax things state [ID]         what is happening now, in the plain fields a device receives (JSON)
    ./securax things describe ID        the W3C Web of Things description of it (JSON)
    ./securax things home ID            the Home Assistant message that makes it appear by itself, with its buttons (JSON)
    ./securax things ask ID ACTION      do what a device asked, if it is allowed (today: ask ai stop)
    ./securax things check              every listed thing is real and inside the rule

The rule (governance/things.json): a device may only move things to the safer side. It can stop the AI; only a person can start it again
(./securax ai resume all). It sees how many things need fixing, never what they are. Nothing here opens a port or sends anything: a bridge to a
home network is its own step, with a threat model first (queue home-device-bridge).
"""

from __future__ import annotations

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

REG = ROOT / "governance" / "things.json"


def registry() -> dict:
    return json.loads(REG.read_text("utf-8"))


def _thing(tid: str) -> dict:
    for t in registry()["things"]:
        if t["id"] == tid:
            return t
    raise KeyError(tid)


def clean(state: dict) -> dict:
    """Only the listed fields, as short text, numbers or yes/no: whatever else a caller passes by mistake stays here."""
    out = {}
    for k in registry()["fields"]:
        v = state.get(k)
        if isinstance(v, (bool, int, float)):
            out[k] = v
        elif isinstance(v, str):
            out[k] = v[:120]
    return out


def _estate() -> dict:
    from governance import repairs

    rep = repairs.collect()
    n, now = len(rep["items"]), rep["act"]
    if now or n:
        return {"running": True, "step": "act" if now else "repair", "words": f"{now} to fix today" if now else f"{n} to fix", "count": str(now or n)}
    if rep["snapshot_ts"] is None or rep["errors"]:  # nothing found is not the same as nothing wrong
        return {"running": True, "step": "unknown", "words": "Not checked yet", "count": ""}
    return {"running": True, "step": "well", "words": "All is well", "count": "0"}


def _ai() -> dict:
    from governance import aicontrol

    try:
        data = aicontrol.read()
    except ValueError:  # an unreadable switch: the gateway treats it as "stop all", so say the same
        data = {"all": {"reason": "unreadable"}}
    n = len(data.get("models") or {})
    if data.get("all"):
        return {"running": False, "step": "stopped", "words": "The AI is stopped"}
    return {"running": True, "step": "part" if n else "running", "words": f"{n} stopped, the rest running" if n else "The AI is on"}


SOURCES = {"estate": _estate, "ai": _ai}


def state(tid: str) -> dict:
    t = _thing(tid)
    if tid not in SOURCES:
        return clean({"thing": tid, "title": t["title"], "running": False, "step": "in the app"})
    return clean({"thing": tid, "title": t["title"], **SOURCES[tid]()})


def ask(tid: str, action: str, by: str = "a device") -> bool:
    """Do it only if this thing offers it. The one estate action today is the safe one: stop the AI."""
    if action not in _thing(tid)["actions"] or (tid, action) != ("ai", "stop"):
        return False
    from governance import aicontrol

    aicontrol.stop("all", f"asked from {by}", by)
    return True


def describe(tid: str) -> dict:
    """W3C Web of Things, Thing Description 1.1."""
    reg, t = registry(), _thing(tid)
    kind = {"running": "boolean", "progress": "number"}
    return {
        "@context": "https://www.w3.org/2022/wot/td/v1.1",
        "id": f"urn:securax:{tid}",
        "title": t["title"],
        "securityDefinitions": {"token": {"scheme": "bearer"}},
        "security": "token",
        "properties": {
            f: {"type": kind.get(f, "string"), "readOnly": True, "observable": True, "forms": [{"href": "state", "op": ["readproperty", "observeproperty"]}]}
            for f in reg["fields"]
        },
        "actions": {
            a: {"title": reg["actions"][a], "safe": False, "idempotent": a != "pause", "forms": [{"href": f"ask/{a}", "op": "invokeaction"}]} for a in t["actions"]
        },
    }


def home_assistant(tid: str, home: str = "home") -> dict:
    """Home Assistant's MQTT device discovery: one kept message, and the device and its buttons appear by themselves."""
    reg, t = registry(), _thing(tid)
    home = re.sub(r"[^A-Za-z0-9_-]", "", home)[:40]
    dev, base = f"securax_{home}_{tid}", f"securax/{home}/{tid}"
    cmps = {
        f"{dev}_running": {"p": "binary_sensor", "name": "Running", "unique_id": f"{dev}_running", "value_template": "{{ 'ON' if value_json.running else 'OFF' }}"}
    }
    for f, name in (("words", "Say"), ("count", "Count"), ("title", "Now")):
        cmps[f"{dev}_{f}"] = {"p": "sensor", "name": name, "unique_id": f"{dev}_{f}", "value_template": "{{ value_json." + f + " | default('') }}"}
    for a in t["actions"]:
        cmps[f"{dev}_{a}"] = {"p": "button", "name": reg["actions"][a], "unique_id": f"{dev}_{a}", "command_topic": f"{base}/ask", "payload_press": a}
    payload = {"dev": {"ids": [dev], "name": t["title"], "mf": "SecuRAX"}, "o": {"name": "SecuRAX"}, "state_topic": f"{base}/state", "cmps": cmps}
    return {"topic": f"homeassistant/device/{dev}/config", "retain": True, "state_topic": f"{base}/state", "payload": payload}


def problems(features: list[dict] | None = None) -> list[str]:
    reg, bad = registry(), []
    ids = [t["id"] for t in reg["things"]]
    if len(ids) != len(set(ids)):
        bad.append("two things share an id")
    for t in reg["things"]:
        if not (ROOT / t["from"]).is_file():
            bad.append(f"{t['id']}: {t['from']} does not exist")
        for a in t["actions"]:
            if a not in reg["actions"]:
                bad.append(f"{t['id']}: {a} is not a safe action")
        if (t["side"] == "estate") != (t["id"] in SOURCES):
            bad.append(f"{t['id']}: nothing answers for it")
    if features is None:
        features = json.loads((ROOT / "features.json").read_text("utf-8"))["features"]
    for f in features:
        if f.get("added", "") >= reg["new_features_since"]:
            says = reg["features"].get(f["id"], "")
            if says not in ids and not says.startswith("none: "):
                bad.append(f"feature {f['id']}: say in governance/things.json which thing shows it to a device, or 'none: why'")
    return bad


def main(argv: list[str] | None = None) -> int:
    a = list(sys.argv[1:] if argv is None else argv)
    cmd = a[0] if a else "list"
    reg = registry()
    ids = [t["id"] for t in reg["things"]]
    if cmd in ("-h", "--help", "help"):
        print(__doc__)
        return 0
    if cmd == "check":
        bad = problems()
        print("\n".join("✘ " + b for b in bad) if bad else f"✔ {len(ids)} things, all real and inside the rule")
        return 1 if bad else 0
    if cmd == "list":
        print("What another device can see and ask for:\n")
        for t in reg["things"]:
            print(f"  {t['id']:9} {t['title']}: {t['shows']}")
            print(f"            may ask: {', '.join(t['actions']) or 'nothing, it only shows'}")
        print(f"\n{reg['rule']}\nNever shown: {', '.join(reg['never_shown'])}.\nTry one:  ./securax things state estate")
        return 0
    if cmd == "state" and len(a) == 1:
        print(json.dumps([state(t["id"]) for t in reg["things"] if t["side"] == "estate"], ensure_ascii=False))
        return 0
    if len(a) < 2 or a[1] not in ids:
        print(f"Say which one: {', '.join(ids)}. For example:  ./securax things {cmd if cmd in ('state', 'describe', 'home', 'ask') else 'state'} ai")
        return 2
    if cmd == "ask":
        if len(a) > 2 and ask(a[1], a[2]):
            print("✔ The AI is stopped. Only a person starts it again:  ./securax ai resume all")
            return 0
        print("✘ A device may not ask for that here. " + reg["rule"])
        return 1
    out = {"state": state, "describe": describe, "home": home_assistant}.get(cmd)
    if not out:
        print(__doc__)
        return 2
    print(json.dumps(out(a[1]), indent=1, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
