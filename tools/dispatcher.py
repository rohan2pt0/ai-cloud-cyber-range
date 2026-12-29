#!/usr/bin/env python3
"""The dispatcher: what runs next, on the cheapest rung that can do it, within the budgets (doc 140).

    python3 tools/dispatcher.py plan [--json] [--offline]   what runs next and why: the rung, the provider, the budgets
    python3 tools/dispatcher.py status                       budgets in use, builds in flight, items done per rung this week
    python3 tools/dispatcher.py run [--freed RUN_ID] [--dry] GitHub only: dispatch the planned build, merge green PRs, list Claude work
    python3 tools/dispatcher.py rung0                        run the no-model jobs (sync scripts); prints the ids that changed files
    python3 tools/dispatcher.py week                         items finished per rung in the last 7 days (for ./securax progress)

The ladder (governance/budget.json): rung 0 is no model at all (scripts and CI jobs); rung 1 the free or cheap open models;
rung 2 the strong open models; rung 3 a Claude session, for strong-tier work, writing briefs and review only. An item starts on
the cheapest rung that can do it (strong tier never below rung 2) and climbs one rung only after two red tries at the one below.

Trust is the product: code decides, AI only proposes. No model takes part in scoring, choosing, budgeting or merging. The state
is not kept anywhere new: it is read each time from GitHub (the autobuild runs and their names, the open PRs) and from git (the
merged branches), so two runs agree and a lost runner loses nothing. Standard library only.
"""
from __future__ import annotations

import datetime as dt
import fnmatch
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUEUE = ROOT / "governance" / "queue.json"
BUDGET = ROOT / "governance" / "budget.json"
sys.path.insert(0, str(ROOT / "lifecycle"))

RUN_NAME = re.compile(r"^autobuild · (?P<item>[\w.-]+) · r(?P<rung>[0-3])(?: · (?P<provider>[\w-]+))?")
BRANCH = re.compile(r"^(?:autobuild/r(?P<rung>[12])|dispatch/r(?P<r0>0))-(?P<item>[\w.-]+?)-(?P<run>\d+)$")
MERGE_MSG = re.compile(r"^Merge pull request #\d+ from [\w.-]+/(?P<branch>\S+)")
IN_FLIGHT = {"queued", "in_progress", "pending", "waiting", "requested"}


def load(p: pathlib.Path) -> dict:
    return json.loads(p.read_text("utf-8"))


# ---------------------------------------------------------------- scoring -------------------------------------------------

def _date(s: str | None) -> dt.date | None:
    try:
        return dt.date.fromisoformat(str(s)[:10])
    except (TypeError, ValueError):
        return None


def score(item: dict, today: dt.date, near: int = 7) -> float:
    """risk x reach / effort (1-5 each), doubled when overdue and raised by half when due within `near` days."""
    r, re_, e = (list(item.get("rre") or []) + [2, 2, 3])[:3] if item.get("rre") else (2, 2, 3)
    s = r * re_ / max(e, 1)
    due = _date(item.get("due"))
    if due and due < today:
        s *= 2
    elif due and (due - today).days <= near:
        s *= 1.5
    return round(s, 2)


def rank(items: list[dict], today: dt.date, budget: dict) -> list[dict]:
    """Open items the estate can work on, hard gates first, then by score, then the earliest due."""
    hard = set(budget.get("hard_gates", []))
    live = [i for i in items if i.get("state") == "open" and i.get("needs") != "owner"]
    return sorted(live, key=lambda i: (i.get("gate") not in hard, -score(i, today, budget.get("near_due_days", 7)),
                                       str(i.get("due", "9999")), i["id"]))


# ---------------------------------------------------------------- the ladder ----------------------------------------------

def deps_met(item: dict, root: pathlib.Path | None = None) -> bool:
    """An item waits until the code it builds on is on main: each after_main entry is [path, text], met when the file exists
    and holds the text (case ignored). The briefs that build on one another queue themselves this way, so no session has to
    remember the order (owner 2026-12-22: Claude must never be the single point of failure)."""
    base = root or pathlib.Path(__file__).resolve().parent.parent
    for entry in item.get("after_main", []) or []:
        try:
            path, text = entry
            f = base / path
            if not f.is_file() or str(text).lower() not in f.read_text(encoding="utf-8", errors="ignore").lower():
                return False
        except (TypeError, ValueError, OSError):
            return False                               # a malformed entry waits: never build on a guess
    return True


def task_text(item: dict) -> str:
    """The words handed to the builder: the item's own brief when it has one, else its ask and its next step."""
    return item.get("brief") or f"{item.get('ask', '')}. Next step: {item.get('next', '')}"


def is_strong(item: dict, decide=None) -> bool:
    if item.get("tier") == "strong" or item.get("gate") == "security":
        return True
    if decide is None:
        import route
        decide = route.decide
    return decide(f"{item.get('ask', '')}. {item.get('next', '')}. {item.get('brief', '')}").get("tier") == "strong"


def base_rung(item: dict, decide=None) -> int:
    """The cheapest rung that can do the item: 0 for a script, 2 for strong tier (never 1), else 1."""
    if item.get("run"):
        return 0
    return 2 if is_strong(item, decide) else 1


def climb(base: int, fails: dict[int, int], after: int = 2) -> tuple[int, str]:
    """Escalate one rung at a time, and only after `after` recorded red tries at the rung below."""
    rung, why = base, f"starts at rung {base}"
    while 0 < rung < 3 and fails.get(rung, 0) >= after:
        why = f"{fails[rung]} red tries at rung {rung}, so rung {rung + 1}"
        rung += 1
    return rung, why


def history(runs: list[dict]) -> dict[str, dict]:
    """Per item: red tries per rung, whether one is in flight, and the last green, from the autobuild runs' names."""
    out: dict[str, dict] = {}
    for r in runs:
        m = RUN_NAME.match(r.get("name") or r.get("display_title") or "")
        if not m:
            continue
        h = out.setdefault(m["item"], {"fails": {}, "in_flight": False, "green": ""})
        rung = int(m["rung"])
        if r.get("status") in IN_FLIGHT:
            h["in_flight"] = True
        elif r.get("conclusion") == "failure":
            h["fails"][rung] = h["fails"].get(rung, 0) + 1
        elif r.get("conclusion") == "success":
            h["green"] = max(h["green"], str(r.get("created_at", "")))
    return out


def provider_use(runs: list[dict], today: dt.date) -> dict[str, int]:
    """Builds started today per provider, from the run names (the dispatcher names the provider it chose)."""
    out: dict[str, int] = {}
    for r in runs:
        m = RUN_NAME.match(r.get("name") or r.get("display_title") or "")
        if m and m["provider"] and str(r.get("created_at", ""))[:10] == today.isoformat():
            out[m["provider"]] = out.get(m["provider"], 0) + 1
    return out


def provider_month_use(runs: list[dict], today: dt.date) -> dict[str, int]:
    """Builds started this calendar month per provider, from the run names (the dispatcher names the provider it chose)."""
    out: dict[str, int] = {}
    month = today.strftime("%Y-%m")
    for r in runs:
        m = RUN_NAME.match(r.get("name") or r.get("display_title") or "")
        if m and m["provider"] and str(r.get("created_at", ""))[:7] == month:
            out[m["provider"]] = out.get(m["provider"], 0) + 1
    return out


def pick_provider(rung: int, budget: dict, health: dict | None, used: dict[str, int],
                  month_used: dict[str, int] | None = None) -> tuple[str | None, str]:
    """The first provider on this rung that answers and is under its daily and monthly caps; None when all are out."""
    caps = budget.get("provider_daily_runs", {})
    monthly = budget.get("provider_monthly_usd", {})
    costs = budget.get("cost_per_run_usd", {})
    month_used = month_used or {}
    why = []
    for p in budget.get("rung_providers", {}).get(str(rung), []):
        if health is not None and not health.get(p, False):
            why.append(f"{p} down or out of allowance")
        elif used.get(p, 0) >= caps.get(p, 10 ** 6):
            why.append(f"{p} at its daily cap ({caps[p]})")
        elif p in monthly and month_used.get(p, 0) * costs.get(p, 0) >= monthly[p]:
            why.append(f"{p} at its monthly cap ({monthly[p]} USD)")
        else:
            return p, "; ".join(why + [f"{p} has room"])
    return None, "; ".join(why) or "no provider on this rung"


def branch_item(ref: str) -> tuple[str, int] | None:
    m = BRANCH.match(ref or "")
    if not m:
        return None
    return m["item"], int(m["rung"] or m["r0"])


def merged_items(log: str) -> dict[str, int]:
    """item -> rung, from merge commit subjects on main (`git log --merges --format=%s`)."""
    out: dict[str, int] = {}
    for line in log.splitlines():
        m = MERGE_MSG.match(line.strip())
        b = branch_item(m["branch"]) if m else None
        if b:
            out.setdefault(b[0], b[1])
    return out


def plan(queue: dict, budget: dict, state: dict, today: dt.date, decide=None, brief_problems=None) -> dict:
    """The next action per free slot. state: runs (autobuild runs), prs (open PRs), health ({provider: ok} or None when not
    probed), claude_share (or None), merged (item -> rung, from git), freed (a run id that has just finished)."""
    if brief_problems is None:
        import autobuild_ci
        brief_problems = autobuild_ci.brief_problems
    freed = [r for r in state.get("runs", []) if str(r.get("id")) == str(state.get("freed", ""))]
    runs = [r for r in state.get("runs", []) if r not in freed]     # the run that called us is ending: its slot is free
    hist = history(runs)
    # ...but its result is not final yet, so its item waits for the next round instead of being built twice
    just_ended = {m["item"] for r in freed if (m := RUN_NAME.match(r.get("name") or r.get("display_title") or ""))}
    used = provider_use(runs, today)
    month_used = provider_month_use(runs, today)
    in_flight = [r for r in runs if r.get("status") in IN_FLIGHT]
    open_refs = [p.get("head", {}).get("ref", "") for p in state.get("prs", [])]
    in_review = {b[0] for ref in open_refs if (b := branch_item(ref))}
    build_prs = sum(1 for ref in open_refs if ref.startswith("autobuild/"))
    merged = state.get("merged", {})
    slots = max(0, budget.get("in_flight_builds", 1) - len(in_flight))
    if build_prs >= budget.get("open_pr_cap", 4):
        slots, cap_note = 0, f"{build_prs} build PRs open (cap {budget['open_pr_cap']}): merge or close one first"
    else:
        cap_note = ""
    share = state.get("claude_share")
    over = share is not None and share > budget.get("claude_share_max", 0.2)
    p = {"builds": [], "rung0": [j["id"] for j in budget.get("rung0_jobs", [])], "claude": [], "needs_brief": [], "held": [], "waiting": [],
         "budget": {"in_flight": len(in_flight), "in_flight_max": budget.get("in_flight_builds", 1), "build_prs": build_prs,
                    "open_pr_cap": budget.get("open_pr_cap", 4), "provider_use": used, "provider_caps": budget.get("provider_daily_runs", {}),
                    "health": state.get("health"), "claude_share": share, "claude_share_max": budget.get("claude_share_max", 0.2),
                    "note": cap_note or ("a build is in flight: the next starts when it ends" if in_flight else "")}}
    for item in rank(queue.get("items", []), today, budget):
        iid = item["id"]
        h = hist.get(iid, {"fails": {}, "in_flight": False, "green": ""})
        if iid in in_review or h["in_flight"] or iid in merged or iid in just_ended:
            continue
        if not deps_met(item):
            p["waiting"].append(iid)                   # what it builds on is not on main yet
            continue
        if h["green"] and (today - (_date(h["green"]) or today)).days <= 3:
            continue                                   # built green lately; its PR is being looked at
        base = base_rung(item, decide)
        rung, why = climb(base, h["fails"], budget.get("escalate_after", 2))
        row = {"item": iid, "rung": rung, "score": score(item, today, budget.get("near_due_days", 7)), "why": why,
               "gate": item.get("gate", "")}
        if rung == 0:
            p["rung0"].append(iid)
            continue
        if rung == 3:
            p["claude"].append(row | {"do": "build or decide (strong tier, after two red tries at rung 2)"})
            continue
        bad = brief_problems(task_text(item))
        if bad:
            p["needs_brief"].append(row | {"do": "write a one-step brief into the item's brief field", "why": bad[0]})
            continue
        if len(p["builds"]) >= slots:
            continue                                   # ranked order: the first that fits takes the slot
        prov, pwhy = pick_provider(rung, budget, state.get("health"), used, month_used)
        if prov is None:
            p["held"].append(row | {"why": f"rung {rung}: {pwhy}; rung-0 jobs still run"})
            continue
        p["builds"].append(row | {"provider": prov, "why": f"{why}; {pwhy}", "task": task_text(item)})
    limit = budget.get("claude_items_when_over", 2) if over else budget.get("claude_items", 6)
    claude = sorted(p["claude"] + p["needs_brief"], key=lambda x: (x["gate"] not in budget.get("hard_gates", []), -x["score"]))
    p["claude_list"] = claude[:limit]
    p["claude_note"] = (f"Claude's share is {share:.0%}, over the {budget['claude_share_max']:.0%} goal: only the top {limit}"
                        if over else "")
    return p


# ---------------------------------------------------------------- merging -------------------------------------------------

def _hit(path: str, pats: list[str]) -> bool:
    return any(fnmatch.fnmatch(path, p) or (p.endswith("/**") and path.startswith(p[:-3] + "/")) for p in pats)


def merge_decision(pr: dict, checks: list[dict], statuses: list[dict], files: list[str], queue: dict, budget: dict,
                   repo: str, strong_paths: list[str] | None = None) -> tuple[bool, str]:
    """Whether a dispatcher PR may merge itself. Every rule must hold; the first that fails is the reason. Pure: no network."""
    a = budget.get("automerge", {})
    ref = pr.get("head", {}).get("ref", "")
    if not any(ref.startswith(x) for x in a.get("branch_prefixes", [])):
        return False, "not a dispatcher branch"
    if pr.get("head", {}).get("repo", {}).get("full_name") != repo:
        return False, "from a fork"
    if pr.get("user", {}).get("login") not in a.get("authors", []):
        return False, "not opened by the build workflow"
    return general_decision(pr, checks, statuses, files, queue, budget, strong_paths)


def general_decision(pr: dict, checks: list[dict], statuses: list[dict], files: list[str], queue: dict, budget: dict,
                     strong_paths: list[str] | None = None) -> tuple[bool, str]:
    """The rules every PR meets before it merges itself, whoever opened it: not a draft, not held, its item not gated for
    Claude, no sensitive path, and every check green. The same policy block as `automerge` in governance/budget.json."""
    a = budget.get("automerge", {})
    ref = pr.get("head", {}).get("ref", "")
    if pr.get("draft"):
        return False, "draft"
    if any(lb.get("name") in ("hold", "claude-review") for lb in pr.get("labels", [])):
        return False, "held for review"
    b = branch_item(ref)
    gates = {i["id"]: i.get("gate", "") for i in queue.get("items", [])}
    if b and gates.get(b[0]) in a.get("never_gates", []):
        return False, f"its item is {gates[b[0]]}-gated: Claude reviews it"
    if strong_paths is None:
        try:
            strong_paths = load(ROOT / "lifecycle" / "route.json").get("strong_paths", [])
        except (OSError, ValueError):
            strong_paths = []
    sensitive = [f for f in files if _hit(f, a.get("review_paths", []) + strong_paths)]
    if sensitive:
        return False, f"touches {sensitive[0]}: Claude reviews it"
    if not files:
        return False, "no files changed"
    ignore = set(a.get("ignore_checks", []))
    latest: dict[str, dict] = {}       # a re-run replaces the earlier result; a run waiting for approval never ran at all
    for c in sorted(checks, key=lambda c: (str(c.get("started_at") or ""), c.get("id") or 0)):
        if c.get("name") not in ignore and c.get("conclusion") != "action_required":
            latest[c.get("name", "")] = c
    real = list(latest.values())
    if len(real) < a.get("min_checks", 4):
        return False, f"only {len(real)} checks ran (need {a.get('min_checks', 4)}): its CI has not started"
    pending = [c["name"] for c in real if c.get("status") != "completed"]
    if pending:
        return False, f"{len(pending)} checks still running ({pending[0]})"
    ok = set(a.get("ok_conclusions", ["success", "skipped", "neutral"]))
    red = [c["name"] for c in real if c.get("conclusion") not in ok]
    if red:
        return False, f"red: {red[0]}"
    bad = [s.get("context") for s in statuses if s.get("state") not in ("success",) and s.get("context") not in ignore]
    if bad:
        return False, f"status not green: {bad[0]}"
    return True, f"all {len(real)} checks green"


def green_merge_decision(pr: dict, checks: list[dict], statuses: list[dict], files: list[str], queue: dict, budget: dict,
                         repo: str, strong_paths: list[str] | None = None) -> tuple[bool, str]:
    """Whether ANY open PR in this repository may merge itself (the merge-when-green rule). Same gates as a dispatcher PR,
    minus the branch name and author. Pure: no network."""
    if pr.get("head", {}).get("repo", {}).get("full_name") != repo:
        return False, "from a fork"
    return general_decision(pr, checks, statuses, files, queue, budget, strong_paths)


def flake_rerun_runs(checks: list[dict], budget: dict) -> list[int]:
    """Workflow run ids of failed checks named as infrastructure flakes in budget["green_merge"]["flake_checks"]. Pure."""
    names = budget.get("green_merge", {}).get("flake_checks", [])
    runs: list[int] = []
    for c in checks:
        if c.get("conclusion") != "failure" or not any(str(c.get("name", "")).startswith(n) for n in names):
            continue
        m = re.search(r"/actions/runs/(\d+)", c.get("details_url") or "")
        if m and int(m.group(1)) not in runs:
            runs.append(int(m.group(1)))
    return runs


def merge_green(gh, queue: dict, budget: dict, dry: bool = False, say=print) -> dict:
    """Merge every open PR that passes green_merge_decision, pinned to its head commit. A failed infrastructure flake gets one
    re-run of its failed jobs (only while the run is on its first attempt, so once per head). After a merge, main's
    push workflows start by dispatch, because a merge made with GITHUB_TOKEN starts none of them by itself."""
    done: dict = {"merged": [], "rerun": [], "waiting": []}
    try:
        strong = load(ROOT / "lifecycle" / "route.json").get("strong_paths", [])
    except (OSError, ValueError):
        strong = []
    for pr in gh.prs():
        if pr.get("draft"):
            continue
        sha = pr["head"]["sha"]
        checks, statuses = gh.checks(sha)
        ok, why = green_merge_decision(pr, checks, statuses, gh.files(pr["number"]), queue, budget, gh.repo, strong)
        say(f"PR #{pr['number']} {pr['head']['ref']}: {'merge' if ok else 'wait'} ({why})")
        if ok:
            if dry:
                continue
            try:
                gh.call("PUT", f"pulls/{pr['number']}/merge", {"sha": sha, "merge_method": "squash"})
                done["merged"].append(pr["number"])
            except urllib.error.HTTPError as e:
                say(f"  could not merge: {e.code}")
            continue
        done["waiting"].append(pr["number"])
        if why.startswith("red:") and not dry:
            for rid in flake_rerun_runs(checks, budget):
                if gh.get(f"actions/runs/{rid}").get("run_attempt", 1) != 1:
                    continue                       # already re-ran once for this head: a second red is real
                try:
                    gh.call("POST", f"actions/runs/{rid}/rerun-failed-jobs")
                    done["rerun"].append(rid)
                    say(f"  re-ran the failed infrastructure jobs of run {rid} once")
                except urllib.error.HTTPError as e:
                    say(f"  could not re-run run {rid}: {e.code}")
    if done["merged"] and not dry:
        for wf in budget.get("green_merge", {}).get("after_merge_dispatch", []):
            try:
                gh.call("POST", f"actions/workflows/{wf}/dispatches", {"ref": "main"})
            except urllib.error.HTTPError as e:
                say(f"  could not start {wf} on main: {e.code}")
    return done


# ---------------------------------------------------------------- GitHub (REST) ------------------------------------------

class GitHub:
    """The few REST calls the dispatcher needs, with the workflow's token. Nothing else in this file touches the network."""

    def __init__(self, repo: str, token: str, opener=urllib.request.urlopen, api: str = "https://api.github.com"):
        self.repo, self.token, self.opener, self.api = repo, token, opener, api

    def call(self, method: str, path: str, body: dict | None = None):
        url = path if path.startswith("http") else f"{self.api}/repos/{self.repo}/{path}"
        req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                     headers={"Authorization": f"Bearer {self.token}", "Accept": "application/vnd.github+json",
                                              "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "securax-dispatcher"})
        with self.opener(req, timeout=30) as r:
            raw = r.read()
        return json.loads(raw) if raw else {}

    def get(self, path: str):
        return self.call("GET", path)

    def runs(self) -> list[dict]:
        """Newest first, back to the first of this month: the monthly money cap counts them all, not only the last hundred."""
        month, out = f"{dt.datetime.now(dt.timezone.utc):%Y-%m}", []
        for page in range(1, 11):
            got = self.get(f"actions/workflows/autobuild.yml/runs?per_page=100&page={page}").get("workflow_runs", [])
            out += got
            if len(got) < 100 or str(got[-1].get("created_at", ""))[:7] < month:
                break
        return out

    def prs(self) -> list[dict]:
        return self.get("pulls?state=open&per_page=100")

    def checks(self, sha: str) -> tuple[list[dict], list[dict]]:
        c = self.get(f"commits/{sha}/check-runs?per_page=100").get("check_runs", [])
        s = self.get(f"commits/{sha}/status").get("statuses", [])
        return c, s

    def files(self, n: int) -> list[str]:
        return [f["filename"] for f in self.get(f"pulls/{n}/files?per_page=100")]


def gather(gh: GitHub | None, health: dict | None = None) -> dict:
    state: dict = {"runs": [], "prs": [], "health": health, "claude_share": claude_share(), "merged": merged_items(_git_merges())}
    if gh is not None:
        state["runs"], state["prs"] = gh.runs(), gh.prs()
    return state


def _git_merges(days: int | None = None) -> str:
    args = ["git", "-C", str(ROOT), "log", "--merges", "--format=%s"] + ([f"--since={days}.days"] if days else [])
    try:
        return subprocess.run(args, capture_output=True, text=True, timeout=60).stdout
    except (OSError, subprocess.SubprocessError):
        return ""


def claude_share() -> float | None:
    try:
        import share
        rep = share.report(share.commits(dt.date.today().strftime("%Y-%m-01")))
        return rep[0].get("claude_share") if rep else None
    except Exception:  # noqa: BLE001 (the share is advice for the plan, never a reason to stop)
        return None


def week_by_rung(log: str | None = None) -> dict:
    """Items finished in the last 7 days per rung, from merged branch names (rung 3 = every other merge: Claude or the owner)."""
    log = _git_merges(7) if log is None else log
    out = {"rung 0": 0, "rung 1": 0, "rung 2": 0, "open models (before the ladder)": 0, "rung 3 or owner": 0}
    for line in log.splitlines():
        m = MERGE_MSG.match(line.strip())
        if not m:
            continue
        b = branch_item(m["branch"])
        if b:
            out[f"rung {b[1]}"] += 1
        elif m["branch"].startswith("autobuild/"):
            out["open models (before the ladder)"] += 1
        else:
            out["rung 3 or owner"] += 1
    return out


def progress_line() -> str | None:
    w = week_by_rung()
    if not sum(w.values()):
        return None
    s = claude_share()
    return ("Done this week by rung: " + ", ".join(f"{k} {v}" for k, v in w.items() if v) +
            (f"; Claude's share this month {s:.0%} (goal 20% or less)" if s is not None else "") + "  (./securax dispatch)")


# ---------------------------------------------------------------- the run (GitHub Actions) --------------------------------

def run_name(item: str, rung: int, provider: str) -> str:
    return f"autobuild · {item} · r{rung} · {provider}"


def act(gh: GitHub, p: dict, queue: dict, budget: dict, dry: bool = False, say=print, wait=time.sleep) -> dict:
    """Do what the plan says: merge green PRs, start at most the free number of builds, and list Claude's work."""
    done = {"merged": [], "held": [], "dispatched": []}
    for pr in gh.prs():
        if not any(pr.get("head", {}).get("ref", "").startswith(x) for x in budget["automerge"]["branch_prefixes"]):
            continue
        checks, statuses = gh.checks(pr["head"]["sha"])
        ok, why = merge_decision(pr, checks, statuses, gh.files(pr["number"]), queue, budget, gh.repo)
        say(f"PR #{pr['number']} {pr['head']['ref']}: {'merge' if ok else 'wait'} ({why})")
        if ok and not dry:
            try:
                gh.call("PUT", f"pulls/{pr['number']}/merge", {"sha": pr["head"]["sha"], "merge_method": "merge"})
                done["merged"].append(pr["number"])
            except urllib.error.HTTPError as e:
                say(f"  could not merge: {e.code}")
        elif "Claude reviews" in why:
            done["held"].append(pr["number"])
    if done["merged"] and not dry:                     # a merge by this token starts no push workflow: start them on main
        for wf in budget["automerge"].get("after_merge_dispatch", []):
            try:
                gh.call("POST", f"actions/workflows/{wf}/dispatches", {"ref": "main"})
            except urllib.error.HTTPError as e:
                say(f"  could not start {wf} on main: {e.code}")
    for b in p["builds"]:
        say(f"build: {b['item']} on rung {b['rung']} via {b['provider']} ({b['why']})")
        if dry:
            continue
        gh.call("POST", "actions/workflows/autobuild.yml/dispatches",
                {"ref": "main", "inputs": {"task": b["task"], "item": b["item"], "rung": str(b["rung"]), "provider": b["provider"]}})
        done["dispatched"].append(b["item"])
        for _ in range(12):                            # wait until the run is listed, so the next dispatch run sees it in flight
            wait(5)
            if any(RUN_NAME.match(r.get("display_title") or "") and r.get("status") in IN_FLIGHT for r in gh.runs()):
                break
    return done


def issue_markdown(p: dict, done: dict | None = None) -> str:
    """The one issue the Claude round reads (label claude-round): strong-tier work, briefs to write, PRs held for review."""
    rows = [f"- [ ] `{x['item']}` (score {x['score']}{', ' + x['gate'] + '-gated' if x['gate'] else ''}): {x['do']}. Why: {x['why'][:160]}"
            for x in p["claude_list"]]
    held = (done or {}).get("held", [])
    return "\n".join([
        "Written by tools/dispatcher.py on every dispatch run (doc 140). The Claude round does only what is here: strong-tier",
        "work, one-step briefs (into the item's `brief` field in governance/queue.json) and the review of held PRs.",
        "", f"Claude's share this month: {p['budget']['claude_share']:.0%} (goal 20% or less). {p['claude_note']}"
        if p["budget"]["claude_share"] is not None else "", "", "## Work for Claude", *(rows or ["Nothing: the open models have it."]),
        "", "## PRs held for Claude's review", *([f"- #{n}" for n in held] or ["None."]),
        "", f"Waiting for a brief: {len(p['needs_brief'])}. Strong tier or escalated: {len(p['claude'])}."])


def report(p: dict, say=print) -> None:
    b = p["budget"]
    say(f"Builds in flight: {b['in_flight']}/{b['in_flight_max']}   build PRs open: {b['build_prs']}/{b['open_pr_cap']}"
        + (f"   Claude share: {b['claude_share']:.0%} (goal {b['claude_share_max']:.0%})" if b["claude_share"] is not None else ""))
    if b["provider_use"] or b["health"] is not None:
        say("Providers today: " + ", ".join(f"{k} {b['provider_use'].get(k, 0)}/{v}" + ("" if b["health"] is None else
            (" up" if b["health"].get(k) else " DOWN")) for k, v in b["provider_caps"].items()))
    if b["note"]:
        say("Note: " + b["note"])
    say("\nNext build: " + ("; ".join(f"{x['item']} on rung {x['rung']} via {x['provider']} ({x['why']})" for x in p["builds"])
                            or "none this round"))
    say("Rung 0 (no model): " + ", ".join(p["rung0"]))
    for x in p["held"][:3]:
        say(f"Held: {x['item']} ({x['why']})")
    if p["claude_list"]:
        say("\nFor the Claude round (rung 3)" + (f", {p['claude_note']}" if p["claude_note"] else "") + ":")
        for x in p["claude_list"]:
            say(f"  {x['item']}  [score {x['score']}{', ' + x['gate'] if x['gate'] else ''}]  {x['do']} ({x['why'][:90]})")
    say(f"\nWaiting for a brief: {len(p['needs_brief'])}   strong tier or escalated: {len(p['claude'])}")


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    cmd = argv[0] if argv else "plan"
    today = dt.date.today()
    budget, queue = load(BUDGET), load(QUEUE)
    if cmd in ("-h", "--help", "help"):
        print(__doc__)
        return 0
    if cmd == "week":
        print(json.dumps(week_by_rung()))
        return 0
    if cmd == "rung0":
        changed = []
        for j in budget.get("rung0_jobs", []):
            before = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain"], capture_output=True, text=True).stdout
            r = subprocess.run(j["run"], cwd=str(ROOT), capture_output=True, text=True, timeout=600)
            after = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain"], capture_output=True, text=True).stdout
            print(f"{j['id']}: exit {r.returncode}" + ("" if r.returncode == 0 else f" ({(r.stderr or r.stdout).strip()[-160:]})"),
                  file=sys.stderr)
            if after != before:
                changed.append(j["id"])
        print(" ".join(changed))
        return 0
    token, repo = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN"), os.environ.get("GITHUB_REPOSITORY", "")
    gh = GitHub(repo, token) if token and repo and "--offline" not in argv else None
    if cmd == "green":                                  # merge-when-green for every open PR (.github/workflows/merge-green.yml)
        if gh is None:
            print("green needs GH_TOKEN and GITHUB_REPOSITORY (it is meant for .github/workflows/merge-green.yml)", file=sys.stderr)
            return 2
        merge_green(gh, queue, budget, dry="--dry" in argv)
        return 0
    health = None
    if os.environ.get("DISPATCH_HEALTH"):
        try:
            health = {k: bool(v.get("ok")) for k, v in json.loads(os.environ["DISPATCH_HEALTH"]).items()}
        except (ValueError, AttributeError):
            health = None
    state = gather(gh, health)
    if "--freed" in argv:
        state["freed"] = argv[argv.index("--freed") + 1] if argv.index("--freed") + 1 < len(argv) else ""
    p = plan(queue, budget, state, today)
    if cmd in ("plan", "status"):
        if "--json" in argv:
            print(json.dumps(p, indent=1))
            return 0
        if gh is None:
            print("(offline: no GitHub state read; builds in flight and open PRs are not counted)")
        report(p)
        if cmd == "status":
            print("\nDone this week by rung: " + json.dumps(week_by_rung()))
        return 0
    if cmd == "run":
        if gh is None:
            print("run needs GH_TOKEN and GITHUB_REPOSITORY (it is meant for .github/workflows/dispatch.yml)", file=sys.stderr)
            return 2
        report(p)
        done = act(gh, p, queue, budget, dry="--dry" in argv)
        out = os.environ.get("DISPATCH_OUT")
        if out:
            pathlib.Path(out).write_text(json.dumps({"plan": p, "done": done}, indent=1), encoding="utf-8")
            pathlib.Path(out).with_suffix(".md").write_text(issue_markdown(p, done), encoding="utf-8")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
