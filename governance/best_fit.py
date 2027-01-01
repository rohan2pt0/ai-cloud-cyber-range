"""BEST FIT: choose by evidence, never by hype (principle `best-by-evidence`, owner 2026-12-25).

One rule for every choice with a published measure (a model, a tool, a plan, a provider):
  1. compare the options on what we gain and what it costs us, from a dated, public source;
  2. drop every option another one beats on both (the Pareto frontier);
  3. drop what does not fit our own limit (memory, rupees, time);
  4. take the best of the rest; inside its margin of error, the cheapest one wins;
  5. prove it on our own work before switching, and look again by the review date.

    python3 -m governance.best_fit models                 local models for THIS machine, from today's public leaderboard
    python3 -m governance.best_fit models --gb 24         the same for a 24 GB graphics card
    python3 -m governance.best_fit models --gb 24 --file index.json,results.json     offline, from saved files
    python3 -m governance.best_fit models --open-minded --gb 16   only versions that refuse less (provider `openmind`, doc 56)
    python3 -m governance.best_fit cloud --need cyber --max-usd 2 [--open] [--batch]     online models: quality against price, live
    python3 -m governance.best_fit repos ollama/ollama ggml-org/llama.cpp      GitHub repositories: licence, safety, then use
    python3 -m governance.best_fit sources                                     is every source (governance/evidence.json) alive and fresh?

It only recommends: nothing is downloaded or changed. `./securax bench` then measures the pick on this machine. Standard library only.
"""
from __future__ import annotations

import argparse
import datetime
import io
import json
import pathlib
import re
import subprocess
import sys
import time
import urllib.request
import zipfile

SOURCE = "https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard"
FILES = ("index.json", "results.json")
CLOUD = "https://openrouter.ai/api/v1/models"
EVIDENCE = pathlib.Path(__file__).with_name("evidence.json")
NEEDS = {"general": "intelligence_index", "coding": "coding_agent_index", "cyber": "cyber_index", "languages": "multilingual_index"}
OPEN_MINDED = re.compile(r"uncensored|abliterat|heretic|decensor", re.I)
MARGIN = 2                       # points: the online scores come without an error range, so a small lead is treated as a tie


def frontier(rows: list[dict], gain: str = "gain", cost: str = "cost") -> list[dict]:
    """The rows no other row beats: nothing costs the same or less and gains more (or gains the same for less). Cheapest first."""
    out: list[dict] = []
    for r in sorted((r for r in rows if r.get(gain) is not None and r.get(cost) is not None), key=lambda r: (r[cost], -r[gain])):
        if not out or r[gain] > out[-1][gain]:
            out.append(r)
    return out


def pick(rows: list[dict], limit: float, gain: str = "gain", cost: str = "cost", low: str = "low") -> dict | None:
    """The best row within the limit; when a cheaper one scores inside the best one's margin of error, the cheaper one."""
    fits = [r for r in frontier(rows, gain, cost) if r[cost] <= limit]
    if not fits:
        return None
    best = fits[-1]
    floor = best[gain] if best.get(low) is None else best[low]
    return next(r for r in fits if r[gain] >= floor)


def models(index: dict, *memory: dict) -> list[dict]:
    """Leaderboard rows with a finished score and a known memory need. Text from the web is kept as short plain text only."""
    need = {}
    for d in memory:
        for r in d.get("rows", []):
            if isinstance(r.get("min_vram_gb"), (int, float)):
                need.setdefault(str(r.get("model")), float(r["min_vram_gb"]))
    out = []
    for r in index.get("rows", []):
        name, score = str(r.get("model")), r.get("index")
        gb = need.get(name, need.get(str(r.get("deepswe_model"))))       # the memory sits under the name of the coding run
        if isinstance(score, (int, float)) and gb:
            low = r.get("index_ci_low")
            out.append({"name": "".join(c for c in name if c.isprintable())[:90], "gain": float(score), "cost": gb,
                        "low": float(low) if isinstance(low, (int, float)) else None})
    return out


def load(files: str = "") -> list[dict]:
    if files:
        return [json.loads(pathlib.Path(f).read_text(encoding="utf-8")) for f in files.split(",")]
    got = []
    for f in FILES:
        got.append(json.loads(fetch(f"{SOURCE}/resolve/main/{f}")))
    return got


def fetch(url: str, most: int = 60_000_000) -> bytes:
    for wait in (0, 3, 10):                          # a busy server is asked again before giving up
        time.sleep(wait)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "best-fit/1"}), timeout=30) as r:
                return r.read(most)
        except OSError as e:
            if wait == 10 or getattr(e, "code", 500) in (400, 401, 403, 404, 410):
                raise
    return b""


def plain(s: object, most: int = 90) -> str:
    return "".join(c for c in str(s) if c.isprintable())[:most]


def cloud(data: dict, need: str, only_open: bool = False, batch: bool = False, today: str = "") -> list[dict]:
    """Online models with a score for the need: gain is the score, cost is US dollars per million tokens (3 read to 1 written)."""
    out = []
    for m in data.get("data", []):
        score = ((m.get("benchmarks") or {}).get("artificial_analysis") or {}).get(NEEDS[need])
        try:
            usd = (3 * float(m["pricing"]["prompt"]) + float(m["pricing"]["completion"])) / 4 * 1e6
        except (KeyError, TypeError, ValueError):
            continue
        gone = m.get("expiration_date") and str(m["expiration_date"])[:10] <= (today or time.strftime("%Y-%m-%d"))
        if not isinstance(score, (int, float)) or usd <= 0 or gone or (only_open and not m.get("is_open_weight")) \
                or (not batch and str(m.get("id")).endswith(":batch")):
            continue                                 # a free route may train on what it is sent and has low limits: never the default.
                                                     # a batch price is for answers that may come hours later, not for live use
        out.append({"name": plain(m.get("id")), "gain": float(score), "cost": round(usd, 3), "low": score - MARGIN,
                    "open": bool(m.get("is_open_weight"))})
    return out


def repo(name: str, d: dict) -> dict:
    """A GitHub repository against the gates: a known open licence first, then the OpenSSF safety score, then how many use it."""
    lic, safe = str(d.get("license") or ""), (d.get("scorecard") or {}).get("overallScore")
    why = []
    if not lic or lic.lower() in ("non-standard", "unknown", "noassertion"):
        why.append("no clear open licence")
    if isinstance(safe, (int, float)) and safe < 4:
        why.append(f"weak safety score {safe}/10")
    if (d.get("starsCount") or 0) < 500:
        why.append("too few users to trust yet")
    return {"name": name, "stars": d.get("starsCount") or 0, "licence": plain(lic, 30) or "none", "safety": safe, "why": why}


def when(src: dict, raw: bytes) -> str:
    """The date a source gives for itself, YYYY-MM-DD, or "" when it gives none."""
    how = src.get("date") or ""
    if how == "zip":
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            return "%04d-%02d-%02d" % max(i.date_time[:3] for i in z.infolist())
    if not how:
        return ""
    d = json.loads(raw)
    if how == "meta.updated":
        return next((str(m["value"])[:10] for m in d.get("meta", []) if m.get("label") == "updated"), "")
    if how.startswith("newest:"):
        seen: list[str] = []

        def walk(x: object, key: str) -> None:
            if isinstance(x, dict):
                for k, v in x.items():
                    if k == key and isinstance(v, (int, float)):
                        seen.append(time.strftime("%Y-%m-%d", time.gmtime(v)))
                    elif k == key and isinstance(v, str) and re.match(r"20\d\d-\d\d-\d\d", v):
                        seen.append(v[:10])
                    else:
                        walk(v, key)
            elif isinstance(x, list):
                for v in x:
                    walk(v, key)
        walk(d, how[7:].split(".")[-1])
        return max(seen, default="")
    for k in how.split("."):
        d = d[int(k)] if isinstance(d, list) else d[k]
    return str(d)[:10]


def sources() -> int:
    bad = 0
    today = datetime.date.today()
    for s in json.loads(EVIDENCE.read_text(encoding="utf-8"))["sources"]:
        try:
            raw = fetch(s["url"])
            got = when(s, raw)
            old = (today - datetime.date.fromisoformat(got)).days if got else 0
            state = "no date found" if s["date"] and not got else f"old: {got}" if s["fresh_days"] and old > s["fresh_days"] else "ok"
        except (OSError, ValueError, KeyError, IndexError, TypeError, zipfile.BadZipFile) as e:
            got, state = "", f"down ({type(e).__name__} {getattr(e, 'code', '')})".replace(" )", ")")
        bad += state != "ok"
        print(f"  {'✔' if state == 'ok' else '✘'} {s['name']:<58} {got or 'live':<11} {'' if state == 'ok' else state}\n      decides {s['decides']}")
    print("\nEvery source is alive and fresh." if not bad else f"\n{bad} need attention: do not choose by them until fixed.")
    return 1 if bad else 0


def show_cloud(a: argparse.Namespace) -> int:
    rows = cloud(json.loads(fetch(CLOUD)), a.need, a.open, a.batch)
    if not rows:
        print("No scored models came back, so nothing is recommended. The current model stays.")
        return 1
    print(f"{len(rows)} online models have a {a.need} score; those no other beats on both quality and price:\n")
    for r in frontier(rows):
        print(f"  {r['gain']:5.1f} points  ${r['cost']:<7g} {'open  ' if r['open'] else 'closed'}  {r['name']}")
    p = pick(rows, a.max_usd or float("inf"))
    print("\nScores: Artificial Analysis through OpenRouter, read now. Price: US dollars per million tokens, three read for one written.\n"
          + (f"Pick{f' up to ${a.max_usd:g}' if a.max_usd else ''}: {p['name']} (the cheapest within {MARGIN} points of the best). Next: try it on our own task before switching."
             if p else "Nothing fits that price."))
    return 0


def show_repos(names: list[str]) -> int:
    rows = []
    for n in names:
        if not re.fullmatch(r"[\w.-]+/[\w.-]+", n):
            print(f"  {plain(n)}: write it as owner/name")
            continue
        try:
            rows.append(repo(n, json.loads(fetch("https://api.deps.dev/v3/projects/github.com%2F" + n.replace("/", "%2F")))))
        except (OSError, ValueError) as e:
            print(f"  {n}: could not be checked ({getattr(e, 'code', type(e).__name__)})")
    rows.sort(key=lambda r: (bool(r["why"]), -(r["safety"] or 0), -r["stars"]))
    for r in rows:
        print(f"  {'✔' if not r['why'] else '✘'} {r['name']:<34} {r['stars']:>8,} stars  {r['licence']:<14} safety {r['safety'] if r['safety'] is not None else 'not scored':<10} {'; '.join(r['why'])}")
    print("\nBefore adding one: read its last releases and open security notices; stars alone can be bought.")
    return 0 if rows else 1


def card_gb() -> float:
    """This machine's graphics memory in GB, 0 when there is none to be found."""
    try:
        o = subprocess.run(["nvidia-smi", "--query-gpu=memory.total", "--format=csv,noheader,nounits"], capture_output=True, text=True, timeout=10)
        return max((int(x) for x in o.stdout.split()), default=0) / 1024
    except (OSError, ValueError, subprocess.SubprocessError):
        return 0.0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="best_fit", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", choices=["models", "cloud", "repos", "sources"])
    ap.add_argument("names", nargs="*", help="repos: owner/name ...")
    ap.add_argument("--need", choices=list(NEEDS), default="general")
    ap.add_argument("--max-usd", type=float, default=0, help="cloud: most dollars per million tokens")
    ap.add_argument("--open", action="store_true", help="cloud: only models whose weights are open")
    ap.add_argument("--batch", action="store_true", help="cloud: also the cheaper prices for work that can wait hours")
    ap.add_argument("--gb", type=float, default=0, help="graphics memory in GB (default: this machine's)")
    ap.add_argument("--open-minded", action="store_true", help="models: only the versions that refuse less (they compete in the full list too)")
    ap.add_argument("--file", default="", help="saved leaderboard files, comma-separated: scores first")
    a = ap.parse_args(argv)
    if a.what != "models":
        try:
            return sources() if a.what == "sources" else show_repos(a.names) if a.what == "repos" else show_cloud(a)
        except (OSError, ValueError) as e:
            print(f"The source could not be read ({type(e).__name__} {getattr(e, 'code', '')}). Nothing was changed.")
            return 1
    try:
        index, *memory = load(a.file)
    except (OSError, ValueError) as e:
        print(f"The leaderboard could not be read ({type(e).__name__} {getattr(e, "code", "")}). Nothing was changed; the current model stays. Try again online.")
        return 1
    rows, gb = models(index, *memory), a.gb or card_gb()
    if a.open_minded and rows:
        rows = [r for r in rows if OPEN_MINDED.search(r["name"])]
        if not rows:
            print("No version that refuses less has been measured yet. Nothing was changed.")
            return 1
    if not rows:
        print("The leaderboard's format changed, so nothing is recommended. The current model stays.")
        return 1
    front = frontier(rows)
    print(f"{len(rows)} models measured; {len(front)} that no other beats on both score and memory:\n")
    for r in front:
        print(f"  {r['gain']:5.1f} points  {r['cost']:6.1f} GB  {'fits' if gb and r['cost'] <= gb else '    '}  {r['name']}")
    stamp = next((str(m.get("value"))[:30] for m in index.get("meta", []) if isinstance(m, dict) and m.get("label") == "updated"), "date unknown")
    print(f"\nSource: {SOURCE} ({stamp}). Scores are for coding tasks with a 262k-token context.")
    if not gb:
        print("No graphics card was found here. Add --gb with your card's memory to see the pick.")
        return 0
    p = pick(rows, gb)
    print(f"For {gb:g} GB: {p['name']}. Next: install it, then `./securax bench` proves it on this machine before anything switches."
          if p else f"Nothing measured fits {gb:g} GB. Keep the current small model; `./securax bench` picks among those installed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
