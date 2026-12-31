# 140. The dispatcher: the right resource for each job, every hour

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built 2026-12-03: GitHub runs the dispatcher every hour and when a build ends; it picks the cheapest rung, holds the budgets and merges green PRs by rules in code. Amber until the first hourly runs are seen green and most queue items have a one-step brief. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

SecuRAX builds itself around the clock without a person or a Claude session in the loop. GitHub runs a small piece of
plain code every hour and the moment a build ends. It reads the queue, picks the next job, and sends it to the cheapest
resource that can do it. No model takes part in that choice.

## What you see

- `./securax dispatch` prints what runs next, on which rung, through which provider, and why; and the budgets in use.
- `./securax dispatch status` adds the items finished this week on each rung.
- `./securax progress` shows one line: done this week per rung, and Claude's share of this month's commits (goal 20% or less).
- One GitHub issue, labelled `claude-round`, lists the only work left for Claude. The dispatcher rewrites it every run.

## The ladder

| Rung | Who does the work | What it gets |
|---|---|---|
| 0 | No model: scripts and CI jobs (features, status, README and changelog sync; KEV refresh and scheme watch run in their own workflows) | anything a script can do |
| 1 | Free or cheap open models: OpenCode Go, then OpenRouter, then Gemini | an item with a one-step brief, not strong tier |
| 2 | The strong open models, same providers | strong tier (security, crypto, identity, sync, regulator mapping, many areas), or an item with two red tries at rung 1 |
| 3 | A Claude session | strong-tier decisions, writing briefs, reviewing held PRs; an item with two red tries at rung 2 |

The rules, all in code (`tools/dispatcher.py`) and data (`governance/budget.json`):

1. **Order.** Open items, hard gates first (security, single points of failure), then risk × reach ÷ effort, doubled when
   overdue and raised by half when due within a week. Items only the owner can finish are skipped.
2. **Cheapest capable rung.** Strong tier never starts below rung 2 (`lifecycle/route.py` decides strong tier).
3. **Escalate on evidence.** One rung up only after two red tries at the rung below. A cancelled run is not a red try.
4. **Budgets.** One build in flight, at most four build PRs open, a daily cap per provider. A provider that is down or out of
   allowance is skipped for the next on the same rung; when all are out, the build waits and rung 0 still runs.
5. **Claude's share.** When it is over 20%, the Claude list shrinks to the top two.
6. **A brief first.** Rungs 1 and 2 build only an item whose brief passes `autobuild_ci.py check` (one step, one named test).
   Writing those briefs is rung-3 work, and today it is the binding constraint: most queue items have no brief yet.

## How it stays honest

- **No new state.** The dispatcher reads its history from GitHub each time: every autobuild run is named
  `autobuild · item · rRUNG · provider`, every build branch is `autobuild/rRUNG-ITEM-RUN`, and every merge commit keeps the
  branch name. Two runs reach the same answer, and a lost runner loses nothing.
- **Never two builds.** The dispatch workflow has one concurrency group that never cancels; it counts every autobuild run that
  is queued, pending or in progress, including ones started by hand; and after starting a build it waits until GitHub lists it.
- **Merging without Claude.** A dispatcher PR merges itself only when every rule holds: a dispatcher branch, opened by the
  build workflow, not from a fork, its item not security- or legal-gated, no file on the review list (workflows, the dispatcher,
  the budget, the queue, the router and the gates, and every strong-tier path), at least four checks, all finished and green
  (Trivy aside). Anything else waits in the `claude-round` issue.

## GitHub facts it relies on

Checked against GitHub's documentation on 2026-12-03:

- Standard GitHub-hosted runners are free in public repositories, so the hourly run costs nothing.
- An event made with the workflow's own token starts no new workflow run, except `workflow_dispatch` and
  `repository_dispatch`. A pull request it opens gets runs that wait for approval. So:
  - the build and the rung-0 job start each PR's checks by `workflow_dispatch` on its branch;
  - after a merge, the dispatcher starts the main-branch workflows (devsecops, docs, lifecycle) the same way;
  - a finished build calls the dispatcher by `workflow_dispatch`. The `workflow_run` trigger is a second path, not relied on.
- No secret was added. A GitHub App token would remove the dispatches above; it waits in the queue for the owner.

## When GitHub Actions is down

The ladder of builders falls back in this order (doc 131):

1. GitHub Actions, the dispatcher and `autobuild.yml`.
2. The GitLab mirror holds every branch, so the code is never lost.
3. The laptop: `./securax dispatch` shows the next item, and `./securax autobuild "the brief"` builds it with the same gates.
4. A Claude session through the `delegate` skill (path B).

## Limits, plainly

- Most queue items have no one-step brief yet, so the open models wait on Claude writing briefs. The dispatcher lists the top
  ones by risk in the `claude-round` issue.
- GitHub itself refuses any merge into `main` without a passed all-green check (a rule since 31 December 2026). Every job that
  opens a pull request therefore starts `all-green.yml` too.
- Provider health comes from a small real request each hour. A provider that answers that request can still fail a long build;
  that counts as a red try.
