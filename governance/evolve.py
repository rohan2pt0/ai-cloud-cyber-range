#!/usr/bin/env python3
"""`./securax evolve` — the estate's growth map: what runs as an amoeba, what is ready to grow, and the one step (doc 128).

The `amoeba` principle: ship the simplest living thing that helps today — one person, no server, offline — but carry the
DNA to become the enterprise organism, and build the dormant rail so it can. This reads the estate's own conditions
(how many nodes are live, whether a gateway or a fleet server or an internal mirror or more than one team is present,
and stress signals) and, for each declared capability, shows the stage it is in, whether conditions now favour the next
stage, and the exact rail to pull — doing the safe, in-box steps itself and leaving anything that provisions, costs or
touches endpoints behind ./securax approve. Nature is the architect: a cell becomes an organism only as conditions call.

  ./securax evolve                      the growth map: every capability, its stage, and what is ready to grow now
  ./securax evolve <capability>         the full growth path of one capability (stages, triggers, the rail each needs)
  ./securax evolve --json               the map as data
  ./securax evolve --conditions         just the conditions the estate senses right now

Conditions are read locally — nothing leaves the box. The growth map is DATA (governance/evolution.json); every
enterprise-capable feature should declare its rail there (fitness evolution-declared ratchets the count up, never down).
Standard library only. Growing a form never happens silently: a consequential step is always proposed, never performed.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import pathlib
import shutil
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
LIB = HERE / "evolution.json"


def lib() -> dict:
    return json.loads(LIB.read_text("utf-8"))


PEER_FRESH = 2 * 86400  # a machine heard from within two days is one of ours; "lost" is one of ours that is silent now
PEER_LOST = 1800


def _peers(now: float | None = None) -> dict[str, tuple[float, float]]:
    """Each other machine: when it last answered, and when it was last asked. From the estate's own sync record; empty when there is none."""
    try:
        spec = importlib.util.spec_from_file_location("resilience", HERE / "resilience.py")
        res = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(res)
        out: dict[str, tuple[float, float]] = {}
        for line in res.health_path().read_text("utf-8").splitlines():
            try:
                x = json.loads(line)
                ok, asked = out.get(x["peer"], (0.0, 0.0))
                out[x["peer"]] = (max(ok, x["at"]) if x["ok"] else ok, max(asked, x["at"]))
            except (ValueError, KeyError, TypeError):
                continue
        return out
    except Exception:  # noqa: BLE001 (no record yet: a lone amoeba)
        return {}


def machine() -> dict:
    """What this machine has and how hard it is working. A reading that cannot be taken is left out, never guessed."""
    out: dict = {"cpus": os.cpu_count() or 1}
    try:
        mem = {ln.split(":")[0]: int(ln.split()[1]) for ln in pathlib.Path("/proc/meminfo").read_text("ascii").splitlines() if len(ln.split()) > 1}
        out["memory_gb"] = round(mem["MemTotal"] / 1048576, 1)
        out["memory_free_pct"] = round(mem["MemAvailable"] / mem["MemTotal"] * 100)
    except (OSError, ValueError, KeyError):
        pass
    try:
        out["busy"] = round(os.getloadavg()[2] / out["cpus"], 2)  # the last 15 minutes, so one busy moment is not a trend
    except (OSError, AttributeError):
        pass
    du = shutil.disk_usage(ROOT)
    out["disk_free_pct"] = round(du.free / du.total * 100) if du.total else 0
    try:
        spec = importlib.util.spec_from_file_location("best_fit", HERE / "best_fit.py")
        bf = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(bf)
        out["graphics_gb"] = round(bf.card_gb(), 1)
    except Exception:  # noqa: BLE001
        pass
    return out


def strained(m: dict) -> list[str]:
    """Why this machine is short of something, in plain words; empty when it is not."""
    why = []
    if m.get("memory_free_pct", 100) < 8:
        why.append(f"memory: {m['memory_free_pct']}% free")
    if m.get("busy", 0) > 1.5:
        why.append(f"processor: {m['busy']} jobs waiting for each core over 15 minutes")
    if m.get("disk_free_pct", 100) < 5:
        why.append(f"disk: {m['disk_free_pct']}% free")
    return why


def advice(m: dict) -> str:
    """The one step that fits this machine now: shed to the vital few when it is strained, use what it has when it is rich."""
    why = strained(m)
    if why:
        what = "./securax storage --auto   frees disk space" if len(why) == 1 and why[0].startswith("disk") else "./securax up --safe   runs only the gateway and the home screen; plain ./securax up brings the rest back"
        return f"short of {'; '.join(why)}.  {what}"
    if m.get("graphics_gb", 0) >= 8 or m.get("memory_gb", 0) >= 40:
        has = f"a {m['graphics_gb']:.0f} GB graphics card" if m.get("graphics_gb", 0) >= 8 else f"{m['memory_gb']:.0f} GB of memory"
        return f"room to grow: {has} can carry a stronger model than the default.  ./securax bench best   names the best one that fits; the model that refuses less can wake too (doc 56)"
    return ""


def conditions(now: float | None = None, m: dict | None = None) -> dict:
    """What the estate senses about itself, right now, locally: measured first, and a setting can still say yes (never no)."""
    now = now or time.time()
    peers = _peers(now)
    ours = [p for p, (ok, asked) in peers.items() if now - ok < PEER_FRESH]
    m = machine() if m is None else m
    return {
        "nodes": 1 + len(ours),
        "gateway": bool(os.getenv("GATEWAY_URL")),
        "fleet_server": bool(os.getenv("VELOCIRAPTOR_SERVER") or os.getenv("SECURAX_FLEET_SERVER")),
        "internal_mirror": bool(os.getenv("SECURAX_HUNT_MIRROR")),
        "teams": bool(os.getenv("SECURAX_TEAMS") or os.getenv("SECURAX_TENANTS")),
        "load": bool(os.getenv("SECURAX_LOAD_HIGH")) or bool(strained(m)),
        "lost_node": bool(os.getenv("SECURAX_NODE_LOST")) or any(peers[p][1] - peers[p][0] > PEER_LOST for p in ours),
    }


def _met(token: str, cond: dict) -> bool:
    """Evaluate one trigger token against the conditions. Supports `key`, `key>N` and `nodes>N`."""
    token = token.strip()
    if ">" in token:
        key, _, num = token.partition(">")
        key, num = key.strip(), num.strip()
        try:
            return float(cond.get(key, 0) or 0) > float(num)
        except (TypeError, ValueError):
            return False
    return bool(cond.get(token))


def _stage_now(cap: dict, cond: dict) -> int:
    """Index of the highest stage whose conditions are met (0 = amoeba, always 'have')."""
    idx = 0
    for i, st in enumerate(cap["stages"]):
        if i == 0:
            continue
        when = st.get("when", [])
        if st.get("have") or (when and all(_met(w, cond) for w in when)):     # a stage already built is where you ARE
            idx = i
    return idx


def _next_ready(cap: dict, cond: dict) -> dict | None:
    """The next stage up from the amoeba whose conditions are now met but which is not the baseline stage — i.e. ready to grow."""
    for i, st in enumerate(cap["stages"]):
        if i == 0 or st.get("have"):          # the amoeba, and any stage already built, are not "ready to grow"
            continue
        when = st.get("when", [])
        if when and all(_met(w, cond) for w in when):
            return {"index": i, **st}
    return None


def cmd_map(a, cond: dict) -> int:
    data = lib()
    caps = data["capabilities"]
    print("▶ The estate's growth map (principle: start as an amoeba, carry the DNA)\n")
    _print_conditions(cond, short=True)
    print()
    ready = 0
    for cid, cap in caps.items():
        nxt = _next_ready(cap, cond)
        here = cap["stages"][_stage_now(cap, cond)]
        if nxt:
            ready += 1
            how = "the estate can grow it" if nxt.get("actuation") == "auto" else "needs your approval (it provisions / costs / touches endpoints)"
            print(f"  ⇧ {cid:<10} amoeba → {nxt['id']}: conditions favour growing.  {how}")
            print(f"       grows to: {nxt.get('grows_to', '')}")
            print(f"       rail (already built): {nxt.get('rail', '')}")
            print(f"       see:  ./securax evolve {cid}")
        else:
            print(f"  · {cid:<10} {here['id']}: right-sized for now — nothing to grow (this is good)")
    print()
    if ready:
        print(f"{ready} capability(ies) are ready to grow. The estate grows the safe, in-box steps itself; anything that")
        print("provisions, costs or touches an endpoint is proposed for your ./securax approve, never done silently.")
    else:
        print("Everything is right-sized for today's conditions. The organism grows only when conditions call for it.")
    return 0


def _print_conditions(cond: dict, short: bool = False) -> None:
    bits = [f"nodes={cond['nodes']}",
            "gateway" + ("✓" if cond["gateway"] else "✗"),
            "fleet-server" + ("✓" if cond["fleet_server"] else "✗"),
            "mirror" + ("✓" if cond["internal_mirror"] else "✗"),
            "multi-team" + ("✓" if cond["teams"] else "✗")]
    print("  conditions sensed: " + "  ".join(bits))
    m = machine()
    have = [f"{m['memory_gb']} GB memory ({m['memory_free_pct']}% free)" if "memory_gb" in m else "", f"{m['cpus']} processor cores" + (f" ({m['busy']} busy)" if "busy" in m else ""), f"disk {m['disk_free_pct']}% free", f"{m['graphics_gb']} GB graphics" if m.get("graphics_gb") else "no graphics card found"]  # fmt: skip
    print("  this machine:      " + ", ".join(x for x in have if x))
    tip = advice(m)
    if tip:
        print("  → " + tip)
    if not short:
        print("  stress signals: load " + ("HIGH" if cond["load"] else "normal")
              + ", lost-node " + ("YES → run in amoeba (no-server) mode" if cond["lost_node"] else "no"))


def cmd_conditions(a, cond: dict) -> int:
    print("▶ Conditions the estate senses right now (local, nothing leaves the box):\n")
    _print_conditions(cond, short=False)
    print("\n  Set a signal to let the estate see a change, e.g. SECURAX_HUNT_MIRROR=<url>, GATEWAY_URL=<url>,")
    print("  SECURAX_TEAMS=1, SECURAX_FLEET_SERVER=<addr>. Machines, load and a lost machine are measured.")
    return 0


def cmd_one(a, cond: dict) -> int:
    data = lib()
    cap = data["capabilities"].get(a.capability)
    if not cap:
        print(f"no capability {a.capability!r} in the growth map; known: {', '.join(data['capabilities'])}")
        return 2
    here = _stage_now(cap, cond)
    print(f"▶ {a.capability} — growth path  (amoeba form: {cap['organism']})\n")
    for i, st in enumerate(cap["stages"]):
        mark = "●" if i == here else ("○" if i < here else "◍")
        tag = "YOU ARE HERE" if i == here else ("have" if st.get("have") else "")
        when = st.get("when", [])
        met = (not when) or all(_met(w, cond) for w in when)
        cond_str = "" if not when else ("  [conditions " + ("MET" if met else "not yet") + ": " + ", ".join(when) + "]")
        print(f"  {mark} {st['id']}  {tag}{cond_str}")
        if st.get("is"):
            print(f"       is: {st['is']}")
        if st.get("grows_to"):
            print(f"       grows to: {st['grows_to']}")
        if st.get("rail"):
            print(f"       rail (already built, dormant): {st['rail']}")
        if st.get("actuation"):
            how = "safe, in-box — the estate can do it" if st["actuation"] == "auto" else "behind ./securax approve (provisions / costs / touches endpoints)"
            print(f"       actuation: {how}")
    if cap.get("unfavourable"):
        print("\n  Under stress (antifragile):")
        for k, v in cap["unfavourable"].items():
            print(f"       {k}: {v}")
    nxt = _next_ready(cap, cond)
    if nxt and nxt["index"] != here:
        print(f"\n  ⇧ Ready to grow to '{nxt['id']}'. Pull the rail:  {nxt.get('rail', '')}")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="evolve", description=__doc__.split("\n\n")[0])
    ap.add_argument("capability", nargs="?")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--conditions", action="store_true")
    a = ap.parse_args(argv)
    cond = conditions()
    if a.json:
        print(json.dumps({"conditions": cond, "map": lib()}, indent=2))
        return 0
    if a.conditions:
        return cmd_conditions(a, cond)
    if a.capability:
        return cmd_one(a, cond)
    return cmd_map(a, cond)


if __name__ == "__main__":
    sys.exit(main())
