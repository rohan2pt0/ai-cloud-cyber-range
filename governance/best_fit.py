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

It only recommends: nothing is downloaded or changed. `./securax bench` then measures the pick on this machine. Standard library only.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys
import time
import urllib.request

SOURCE = "https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard"
FILES = ("index.json", "results.json")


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
        for wait in (0, 3, 10):                  # a busy server is asked again before giving up
            time.sleep(wait)
            try:
                with urllib.request.urlopen(f"{SOURCE}/resolve/main/{f}", timeout=30) as r:
                    got.append(json.loads(r.read(20_000_000)))
                break
            except OSError:
                if wait == 10:
                    raise
    return got


def card_gb() -> float:
    """This machine's graphics memory in GB, 0 when there is none to be found."""
    try:
        o = subprocess.run(["nvidia-smi", "--query-gpu=memory.total", "--format=csv,noheader,nounits"], capture_output=True, text=True, timeout=10)
        return max((int(x) for x in o.stdout.split()), default=0) / 1024
    except (OSError, ValueError, subprocess.SubprocessError):
        return 0.0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="best_fit", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", choices=["models"])
    ap.add_argument("--gb", type=float, default=0, help="graphics memory in GB (default: this machine's)")
    ap.add_argument("--file", default="", help="saved leaderboard files, comma-separated: scores first")
    a = ap.parse_args(argv)
    try:
        index, *memory = load(a.file)
    except (OSError, ValueError) as e:
        print(f"The leaderboard could not be read ({type(e).__name__} {getattr(e, "code", "")}). Nothing was changed; the current model stays. Try again online.")
        return 1
    rows, gb = models(index, *memory), a.gb or card_gb()
    if not rows:
        print("The leaderboard's format changed, so nothing is recommended. The current model stays.")
        return 1
    front = frontier(rows)
    print(f"{len(rows)} models measured; {len(front)} that no other beats on both score and memory:\n")
    for r in front:
        print(f"  {r['gain']:5.1f} points  {r['cost']:6.1f} GB  {'fits' if gb and r['cost'] <= gb else '    '}  {r['name']}")
    when = next((str(m.get("value"))[:30] for m in index.get("meta", []) if isinstance(m, dict) and m.get("label") == "updated"), "date unknown")
    print(f"\nSource: {SOURCE} ({when}). Scores are for coding tasks with a 262k-token context.")
    if not gb:
        print("No graphics card was found here. Add --gb with your card's memory to see the pick.")
        return 0
    p = pick(rows, gb)
    print(f"For {gb:g} GB: {p['name']}. Next: install it, then `./securax bench` proves it on this machine before anything switches."
          if p else f"Nothing measured fits {gb:g} GB. Keep the current small model; `./securax bench` picks among those installed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
