# Fable autopilot

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The one prompt pasted into each Fable session and its task list (one task marked next). [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

One short prompt, pasted unchanged into a new Fable session each time. Each session takes the first task marked
**next**, does only that, marks it done, marks the following task **next**, pushes and opens one PR. The owner never has
to come back to a navigator between runs.

The prompt to paste (Fable, Medium effort, a new session each time):

> Read docs/specs/fable-autopilot.md from branch claude/queue-calm-and-real-zero-setup-3jgb9b (git show; if it is on
> main, read it there). Do the one task marked next, following the Rules in that file exactly. Then edit that file on
> your new branch: mark the task done with your PR number, mark the following task next. Push, open one PR, and end
> with: what you did in five lines, what you did not run, and "Paste the same prompt again for the next task."

## Rules (every task)

- **Files, not chat:** specs, content as data (`guiding-map/levers/*.json`, with `verified`, `review`, `confirm`,
  `where`), and short test-first briefs an open model can finish in 20 minutes. Never change app code
  (`guiding-map/*.html`, `ops.js`, `apps/`).
- **A new branch from main.** Read the content of open PR branches with `git show` when you need it; never merge them.
  Commit and push after each file, so a stop loses nothing.
- **Verify before you write a fact:** web-search scheme rules, laws, amounts and numbers; cite sources; mark anything
  unverified with a `confirm` line. India first, a Global note where it differs.
- **Privacy:** no real names, places, employers or personal figures; fake examples only. `./securax privacy check`
  before the last push.
- **Gates:** `ruff check .`, then `git add -A`, then `python3 -m lifecycle.fitness`. A CHANGELOG line under
  [Unreleased]; `python3 tools/readme_sync.py`. Say what you could not run.
- **Not twice:** before you start, list the open PRs. If one already did the task marked next (main's copy of this
  file goes stale until the list merges: task 1 was written three times, PRs #311, #312 and #315), do not redo it.
  Take the task marked next in the newest copy of this file (the open merge-train PR's branch) and build on that branch.
- **Budget:** stay under 60% of context. If told "stop", push what you have and open the PR at once.
- **No merging, no PR subscriptions.**
- **Look before you start (added 2026-11-17, PR #327):** this file moves only when a PR merges, so the same prompt pasted
  before a merge repeats the same task (slice 2 of the ledger was done eight times). First list the open pull requests. A
  task that an open PR already covers is taken: do not redo it; take the next task that is not taken, and say so.

## Tasks, in order (highest value per token first)

Alternate: after a task-0 run, mark the first content task not done **next**; after a content task, mark task 0 **next**. Exactly one task is **next** at any time.

1. **done (PR #311).** **Life systems, content.** Write `guiding-map/levers/life-systems.json` and `docs/specs/life-systems.md`
0. **slice 2 done (PR #327); slice 4: PR #321; stays open.** Continue the review ledger: take the next unreviewed slice (at most 15 files), fix the cheap issues, brief
   the rest, update the ledger. (`docs/specs/review-ledger.md`; this task stays open until every row there is reviewed.
   Its one exception to the first rule: cheap fixes outside the Life OS and `apps/` are made, not briefed.)
2. **done (PR #318).** **Profession packs, archetypes 5 to 10.** Extend `guiding-map/levers/professions.json` (same shape as the first
   four): founders and business owners; investors and finance; aviation, defence and intelligence; volatile short
   careers (athletes, actors, media, authors); research and academia; technical specialists. Verify each licence or
   renewal rule; mark the rest confirm.
3. **next.** **More savings levers.** Extend `guiding-map/levers/levers.json`: the 10 largest states' own schemes (energy,
   transport, health, education, women, seniors), scholarships, insurance cost cuts, energy tariffs, and a Global set
   (no country assumed). Same fields as the existing levers; cite every source.
4. **Growth templates for income.** `guiding-map/levers/growth.json` and `docs/specs/growth.md`: a personal-brand
   system (LinkedIn cadence and post templates, a one-page site found by search, outreach scripts, a weekly loop), a
   side-income ladder that respects employment and conduct rules, and drafts a local model writes but never sends
   without a tap.
5. **Contradiction guard and the remaining validation.** `docs/specs/contradiction-guard.md` with one rule table
   (each conflict, the question asked, the two buttons) and every remaining field's rule (money cards, Kids, Commit,
   OKR key results, Inbox amounts, Life Map flow fields) as test-first briefs.
6. **Review sweep.** Read the open PRs' diffs (`gh` is not available: use `git show`/`git diff` on their branches) as
   a senior reviewer. Write `docs/specs/review-sweep.md`: per PR, merge / fix first / hold, the risks, and a merge
   order. Change nothing else.
7. **Threat models for what ships next.** For the native apps, the updater, hosted sync at scale and the scheme watch's
   auto-draft: one model each in `governance/threat-models.json` (all six STRIDE ways, evidence or a dated acceptance).

When the list is done, the session writes the next seven tasks itself, ranked the same way from
`governance/queue.json`, and marks the first **next**.
