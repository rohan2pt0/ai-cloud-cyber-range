#!/usr/bin/env python3
"""The reflex: when one of the estate's own routines fails, try one safe repair, prove it, and remember it.

  reflex            what failed, why, what was tried, and whether it held
  reflex run        one round (a routine, each hour, after the estate has noted what failed): at most one repair
  reflex --json     the same for other programs and for the weekly review
  reflex off | on   only watch, or watch and repair

Until 2027-01-02 a failure became a form nobody filled in: six reports, twelve actions, none done. Now each failure is a loop that
closes: notice, name the cause, try, prove (the same routine runs green), hold for seven days, and only then is it called mended.
If it comes back, the same record opens again and says so. What code cannot mend is listed for a tested change, never hidden.
Limits: three tries with longer and longer waits, one repair a round, only the commands in ALLOWED, never while a crisis is open."""
from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "governance"))
sys.path.insert(0, str(ROOT))
import autopilot  # noqa: E402

TABLE = ROOT / "governance" / "reflexes.json"
ALLOWED = {("storage", "--auto"), ("heartbeat", "beat")}                # safe to repeat; each keeps to what can be made again
NEVER_AGAIN = {"nightly-update", "mission-rules"}                       # a second run is a second change, not a proof
MARK = "<!-- kept by the reflex: written again after each round until a person writes here -->"
WORDS = {"room": "no room on the disk", "link": "a broken link between two parts", "outside": "something outside that did not answer", "ours": "our own work"}


def table() -> dict:
    return json.loads(TABLE.read_text("utf-8"))


def seen_path() -> pathlib.Path:
    return autopilot.state_dir() / "learned.json"


def off_path() -> pathlib.Path:
    return autopilot.state_dir() / "reflex.off"


def cause(tail: str, t: dict | None = None) -> dict:
    t = t or table()
    return next((r for r in t["reflexes"] if re.search(r["match"], tail or "", re.I)), t["else"])


def crisis_open(now: float | None = None) -> bool:
    """In a crisis the estate watches and a person decides. Open: asked for in the last 14 days and something is still pending.
    A record that cannot be read counts as open: then nothing is repaired by itself."""
    try:
        import crisis
        for r in crisis.runs():
            age = ((now or time.time()) - dt.datetime.fromisoformat(r["opened_at"]).timestamp()) / 86400
            if age < 14 and any(i["status"] == "pending" for s in r["sections"] for i in s["items"]):
                return True
        return False
    except Exception:  # noqa: BLE001 (any doubt: only watch)
        return True


def again(job: str) -> tuple[int, str]:
    """Run the routine itself once more and keep the run in its own history, as the schedule does."""
    from routines import scheduler
    j = next(j for j in scheduler.load_jobs() if j.id == job)
    code, out = scheduler._default_runner(j.command)
    scheduler.record_run(job, code, out, time.strftime("%Y-%m-%dT%H:%M"))
    return code, out


def version() -> str:
    """The version now installed, or nothing when it cannot be read."""
    import recovery
    rc, head = recovery.git("rev-parse", "HEAD")
    return "" if rc else head


def may(job: str) -> bool:
    """Only a check may be run again: a reminder run twice is two messages."""
    return job not in NEVER_AGAIN and not job.startswith("autopilot-") and autopilot._kinds().get(job) == "guard"


def run(now: float | None = None, history: dict | None = None, act=None, rerun=again, allowed=may, say=print, crisis=crisis_open, head=version) -> dict:
    now, t, p = now or time.time(), table(), seen_path()
    seen = autopilot._load(p, {})
    history = autopilot._load(autopilot.HISTORY, {}) if history is None else history
    act = act or (lambda cmd: autopilot.securax(*cmd, timeout=600)[0])
    did = {"tried": [], "healed": [], "held": []}
    stamp = time.strftime("%Y-%m-%dT%H:%M", time.localtime(now))
    resting, here = off_path().exists() or crisis(), head()
    for job, rec in sorted(seen.items()):
        runs = history.get(job) or []
        if not rec.get("open"):
            if not rec.get("closed"):                                    # noted before the reflex existed: watched from its last good run
                rec["closed"] = next((r["t"] for r in reversed(runs) if r.get("code") == 0), stamp)
                write(job, rec)
            good = [r for r in runs if r.get("code") == 0 and r.get("t", "") >= rec.get("closed", "9")]
            if rec.get("closed") and not rec.get("held") and autopilot._age_days(rec["closed"], now) >= t["held_days"] and good:
                rec["held"] = stamp
                did["held"].append(job)
                write(job, rec)
            continue
        bad = [r for r in runs if r.get("code")]
        c = cause((bad[-1].get("tail") if bad else rec.get("line")) or "", t)
        rec["why"] = c["why"]
        tries = rec.setdefault("tries", [])
        waits = t["waits_h"]
        due = len(tries) < len(waits) and (not tries or autopilot._age_days(tries[-1]["t"], now) * 24 >= waits[len(tries)])
        if c.get("again") and len(tries) >= len(waits):
            rec["why"] = "ours"                                          # asked three times over more than a day: no longer a passing cloud
        newer = bool(here) and rec.setdefault("version", here) != here    # an update came: what needed a change is asked once more
        if rec["why"] == "ours" and newer and not resting and not did["tried"] and allowed(job):
            rec["version"] = here
            code, _ = rerun(job)
            tries.append({"t": stamp, "reflex": "after-update", "did": None, "rc": None, "ok": code == 0})
            did["tried"].append(job)
            if code == 0:
                rec.update(open=False, closed=stamp, healed="by a change")
                did["healed"].append(job)
        elif c.get("again") and due and not resting and not did["tried"] and allowed(job):
            if c["do"] and tuple(c["do"]) not in ALLOWED:
                raise ValueError(f"{c['id']}: this command is not allowed to run by itself")
            first = act(c["do"]) if c["do"] else None
            code, _ = rerun(job)
            tries.append({"t": stamp, "reflex": c["id"], "did": c["do"], "rc": first, "ok": code == 0})
            did["tried"].append(job)
            if code == 0:
                rec.update(open=False, closed=stamp, healed="by itself")
                did["healed"].append(job)
        write(job, rec)
    autopilot._save(p, seen)
    if did["tried"] or did["held"]:
        say(f"reflex: tried {len(did['tried'])}, mended {len(did['healed'])}, proven to hold {len(did['held'])}")
    return did


def write(job: str, rec: dict) -> bool:
    """The report, written by code from what really happened. A page a person has written in is never touched."""
    f = pathlib.Path(rec.get("postmortem") or "")
    try:
        old = f.read_text("utf-8")
    except OSError:
        return False
    if MARK not in old and not ("drafted by ./securax autopilot learn" in old and "What did people experience, for how long" in old and "\n## What happened\n\n## Why" in old):
        return False
    title = old.splitlines()[0]
    state = "mended and proven to hold" if rec.get("held") else "running again, being watched" if not rec.get("open") else "open"
    last = re.search(r"Its last line: `(.*)`", old)
    c = next((x for x in table()["reflexes"] if x["why"] == rec.get("why")), table()["else"])
    due = (dt.date.fromisoformat(rec["first"][:10]) + dt.timedelta(days=14)).isoformat()
    out = [title, "", f"- **First seen:** {rec.get('first', '?')}  ·  **State:** {state}", MARK, "",
           "## What happened", f"The routine `{job}` failed {rec.get('count', 1)} time(s)" + (f" and came back {rec['came_back']} time(s) after it was mended" if rec.get("came_back") else "") + ".",
           f"Its last line: `{last.group(1) if last else ''}`", "", "## Why", f"Kind of cause: {WORDS.get(rec.get('why'), 'not named yet')}. {c['say'] if rec.get('tries') or rec.get('why') == 'ours' else ''}".rstrip(), "", "## What was tried"]
    out += [f"- {x['t']}: {('./securax ' + ' '.join(x['did']) + ', then ') if x['did'] else ''}ran it again: {'it works' if x['ok'] else 'still failing'}" for x in rec.get("tries", [])] or ["- nothing by itself: no safe repair is known for this"]
    out += ["", "## Actions", f"- [{'x' if rec.get('held') else ' '}] Mend the cause, proven by seven days without it coming back — owner: {'the estate' if rec.get('why') != 'ours' else 'the builders'} — due: {due}", ""]
    f.write_text("\n".join(out), "utf-8")
    return True


def voice() -> bool:
    """Can the estate reach a person at all? A system that cannot speak looks exactly like one where all is well."""
    try:
        import notify
        return bool(notify.channels())
    except Exception:  # noqa: BLE001 (a doubt is reported as no voice: the safe side)
        return False


def score(seen: dict | None = None, now: float | None = None) -> dict:
    now = now or time.time()
    rows = autopilot._load(seen_path(), {}) if seen is None else seen
    o = {k: v for k, v in rows.items() if v.get("open")}
    return {"failures": len(rows), "open": len(o), "mended_by_itself": sum(v.get("healed") == "by itself" for v in rows.values()),
            "held": sum(bool(v.get("held")) for v in rows.values()), "came_back": sum(v.get("came_back", 0) for v in rows.values()),
            "needs_a_change": sorted(k for k, v in o.items() if v.get("why") == "ours"),
            "oldest_open_days": round(max((autopilot._age_days(v.get("first", ""), now) for v in o.values()), default=0), 1)}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="securax reflex", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", nargs="?", default="show", choices=("show", "run", "on", "off"))
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    if a.cmd in ("on", "off"):
        off_path().unlink(missing_ok=True) if a.cmd == "on" else off_path().write_text("off", "utf-8")
        print("The reflex repairs again." if a.cmd == "on" else "The reflex only watches now. Turn it on again: ./securax reflex on")
        return 0
    if a.cmd == "run":
        run()
        return 0
    seen, s = autopilot._load(seen_path(), {}), score()
    if a.json:
        print(json.dumps({"score": s, "voice": voice(), "records": seen}, indent=1))
        return 0
    print(f"{s['failures']} failures noticed: {s['mended_by_itself']} mended by the estate itself, {s['held']} proven to hold for seven days, {s['came_back']} came back, {s['open']} open"
          + (f" (the oldest for {s['oldest_open_days']:g} days)." if s["open"] else "."))
    for job, r in sorted(seen.items()):
        state = "held" if r.get("held") else "running again, being watched" if not r.get("open") else f"open: {WORDS.get(r.get('why'), 'cause not named yet')}"
        print(f"  {'✔' if not r.get('open') else '✗'} {job}: {state}" + (f", {len(r['tries'])} tried" if r.get("tries") else ""))
    if not voice():
        print("The estate cannot reach you: no phone has alerts on. Open the Life OS on your phone and tap Allow alerts.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
