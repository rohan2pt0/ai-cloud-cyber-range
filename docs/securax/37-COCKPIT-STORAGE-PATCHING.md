# 37 · Cockpit, storage growth, patching, impact

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** A dark cockpit: one master lamp, one action with the rest under Later, six primary instruments, every detail folded. `cockpit_page` journey + priority and layout tests. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

For the person who does **not** want to read logs: one page that says whether things are fine, one report that says where the files are going, one safe way to update, and one command that says what a change can hurt. None of it adds a service, a port, a script or a login.

## The cockpit — `./securax cockpit`
Writes `portal/cockpit.html` (served at `http://localhost:8088/portal/cockpit.html`, linked from the Command Center; also refreshed by `./securax up`). It is a **snapshot**, stamped with its time. It contains no script and makes no external request (a test proves it).

| Section | What it answers | Where the numbers come from |
|---|---|---|
| Headline + *Do next* | Is it OK, and what is the one thing to do next (the rest under *Later*)? | worst status across the vital signs; urgent+important items first |
| **Vital signs** (KPI = doing its job, KRI = risk building up) | services healthy, gateway answering, who may call it, where sensitive data may go, key expiry, latest backup, free disk, days until full, oldest running software, threat-data age, incident clocks, requests/refusals in 24 h, engineering promises, compliance coverage | docker, the gateway's `/healthz` and audit log, `.env`, `storage`, `incident`, `fitness`, the maps |
| **Eisenhower** | urgent × important → *Do now / Schedule / Automate / Park* | urgent = a deadline or measured problem; important = moves risk or compliance most |
| **80/20** | which few themes close most of the weighted gap | all maps' backlogs weighted by priority (gap 1.5×), grouped by theme; the highlighted bars are the first ~80 % |
| **Maturity radar** | NIST CSF 2.0 categories (SEBI CSCRF is built on them): target vs *designed* (a mechanism exists) vs *demonstrated* (a test/journey proves it) | the SEBI CSCRF map; organisational duties are not scored |
| **AI-specific risk** | MIT AI Risk Repository domains and NIST AI 600-1 categories | `comply mit-ai-risk`, `comply nist-ai-600-1` |
| Trends | coverage, free disk, things needing action | history kept in `~/.securax/cockpit-history.jsonl` (needs a few days) |

`--ai` adds a short plain-English briefing written by your **local** model from the numbers (labelled a draft; it never changes a status). Thresholds live in `governance/cockpit.json`. `SECURAX_PROFILE=regulated` (or `./securax regulated on`) makes open sign-in and missing residency red; on a laptop they are "no data".
### How it is laid out: a dark cockpit

A fighter or shuttle cockpit stays dark while all is well, so the pilot sees at once the one thing that is not. The page follows the same rules:

1. **One master lamp** at the top: *ALL CLEAR*, *WATCH*, *ACT* or *NO DATA*, with one headline.
2. **One action** under it (chosen by risk), the rest folded under *Later*, each with its command.
3. **Six primary instruments** in one row: backup, disk, backup encryption, HTTPS, the gateway and SEBI CSCRF coverage, plus Govern. A nominal instrument stays grey; only a problem lights up.
4. **Lit annunciators** only for other problems. Nothing is listed when nothing is wrong.
5. **Everything else is folded**, each panel with a one-line summary: Systems (every vital sign), Govern, Setup, the AI briefing, Mission planning.

Colours pass WCAG AA contrast in both themes; `guiding-map/tests/ui_audit.py` measures it.

Honest limits: it shows only what this machine can see (not running = *No data*, never *OK*); green means "nothing measured is wrong", not "secure"; radar scores are our own assessment, not an audit; it does not update itself — run `./securax cockpit`.

## Where the files are, and how they grow — `./securax storage`
| What | Where | Grows? | Policy |
|---|---|---|---|
| Databases, chats, workflows, **model store** | Docker volumes | slowly; the model store is the big one | keep one or two models; `storage` flags any volume over 5 GB |
| Backups | `./backups` (or `SECURAX_BACKUP_DIR`) | one archive per backup | newest `BACKUP_KEEP` (default 7) kept; **copy one off the machine** (3-2-1) — a backup on the same disk is not a backup |
| Incident cases, offline threat data, history | `~/.securax` | very slowly | small; cases are append-only logs |
| Docker images and build cache | Docker | after every update | `storage --tidy` removes dangling images and old build cache; never volumes |
| Container logs | Docker | **bounded** | rotate by themselves (10 MB × 3 per container) |
`storage` reports sizes and free space, records a reading at most every 12 h, and forecasts the day the disk fills (needs 3 readings over 2+ days; says "learning" until then). It never deletes volumes or backups.

Since doc 80, `./securax storage --auto` runs every 6 hours and does the safe part by itself.

## Patching — what gets patched, how, and by whom
| Component | Mechanism | Your part |
|---|---|---|
| SecuRAX's own code | **`./securax update`**: backup → pull → recreate → check the estate really starts → **automatic rollback** to the version that worked (exit 3) if it does not | run it weekly |
| Third-party images (compose tags), Python, npm, GitHub Actions, Docker, Terraform providers | **Dependabot** opens pull requests (weekly; Terraform monthly); the sandbox and CI must pass before merge | merge when green, then `./securax update` |
| Pinned installers (k3s, helm, kind, kubectl, Tailscale) | version- and hash-pinned; a change is a reviewed commit | re-pin with the commands in the files when you bump a version |
| Local AI models | `./securax pull`; `./securax bench` says which installed model fits this machine | occasionally |
| Threat data (KEV, ATT&CK) | `./securax offline sync` | monthly (the cockpit warns at 14/45 days) |
| Third-party skills/plugins | `./securax vet` before use; re-vet on every bump | when adding one |
| A Postgres major version (the range moved 18 → 19) | each major runs on its own volume (`pgdata19`); the old one (`pgdata18`) is kept untouched, so going back always works | after `./securax up`, run **`./securax pg carry`** once: a temporary, offline Postgres 18 reads the old volume and its dump loads into 19 (`./securax doctor` suggests it) |
| Your OS, WSL, Docker Desktop | your operating system's updates | yes |
A suggested rhythm: **weekly** merge Dependabot PRs + `update`; **monthly** `offline sync` + look at the cockpit's "oldest running software"; **quarterly** restore drill + rotate keys; **half-yearly** disaster-recovery drill (`./securax gameday all`). `./securax rhythm` is where these are scheduled.
What the safe update does **not** do: roll back *data* (a code update does not touch your volumes; the pre-update backup is printed so `./securax restore` is always available) and it only rolls back automatically when your checkout had no uncommitted changes.

## What can this change hurt? — `./securax impact`
`lifecycle/impact.json` maps every tracked file to a component, what each component feeds, and which real-product journeys guard it. `./securax impact` turns your diff into: components touched → also affected downstream → the exact `sandbox/run.py -j …` line to re-prove it; a touched component with no guarding journey is called out as a **blind spot**. `fitness` fails if a file has no owner or a named journey does not exist, so the map cannot rot.

## Following one request
Every AI request carries a W3C `traceparent` from the caller through the gateway to the router (a valid inbound one is continued, otherwise a trace is started), is echoed in the response with `X-Request-ID`, and is named in the audit line (`trace_id`). Any OpenTelemetry-compatible tool can follow it; no SDK or dependency was added.

## How "Do next" is chosen and the rest folded

Inside every Eisenhower quadrant the order is: **red before amber**, then **more important first**, then a **live vital
sign before a backlog item**, and for backlog items **high before medium**. "Do next" reads the first unfinished
item of Do now, then Schedule, so this order is the advice; the rest waits under **Later (n)**. A gap reported by two
regulatory maps appears once.
Tests: `governance/tests/test_cockpit_priority.py`.

## The board pack

`./securax board` writes `portal/board.html`, and every health check refreshes it. It opens from the health page and from All apps.

- **In one minute:** what is measured, how much of it is proven, and the weakest area, in words a chair can read out.
- **Three risks and three decisions:** each risk says what it means for the business; you name who answers for it and by when.
- **SEBI Cyber Capability Index:** the 23 lines, weights and ratings of CSCRF Annexure-K, worked out from your own counts (`governance/cci.json`). SEBI does not say how a part-met target scores; the page gives the share reached, and says so.
- **Record of the review:** who was present, what was agreed, and two lines to sign. Print it or save it as a PDF.

What you type stays on that device and never syncs. A line nobody counted scores nothing, and no rating shows until all 23 are counted.
