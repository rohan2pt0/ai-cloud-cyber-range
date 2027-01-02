# 92 · The autopilot: the estate learns, drills and looks ahead by itself

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The gateway keeps a per-caller baseline and flags a stolen key by how it behaves. Built and tested: hourly, a newly failing routine gets a postmortem draft and an alert, a recurring one is escalated with the fix command, a recovery is announced; nightly, the 2 drills that most need it run and a slower recovery is flagged; hourly, disk, backup headroom, the AI allowance and latency are forecast with a robust trend and warned 7 days ahead; CI opens an issue when the nightly sandbox is red. The forecasts start after 2 days of readings on your machine. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The ask:** make the estate more intelligent, so it stops depending on its owner to notice what is wrong. Do what is best.

**The answer in one line:** three closed loops that run by themselves. One learns from every failure, one drills the estate every night, and one sees trouble days before it arrives. A person still approves every fix.

## 1. Why loops, not a bigger model

What made the estate fragile was never a lack of model intelligence. It was that nothing joined the dots:
- a routine failed, and no one learned from it;
- a drill was written once and never run again;
- the disk filled slowly, and the alarm came when it was full.

Each loop below closes one of those gaps with the parts the estate already had (routines, drills, postmortems, notifications). It needs no new dependency and no cloud spend.

## 2. The three loops

| Loop | When | What it does | How it decides |
|---|---|---|---|
| **Learn** (`autopilot learn`) | hourly | A routine that newly fails gets a **postmortem draft** in `vault/postmortems`, naming the routine and its last words, plus an alert. One that fails 3 times in 7 days is **escalated** with the command that starts a fix you approve (`./securax autobuild "…"`). A recovery is announced once | Reports (which are meant to find things), reminders and the autopilot itself are left out, so it never loops on its own noise |
| **Drill** (`autopilot drill`) | 3:40 am nightly | Runs the 2 drills that most need it: from the continuity plan (restore twin, rollback check, code bundle, models, disk, accounts), plus the resilience and honesty checks. A failure, or a recovery much slower than usual, reaches your phone | score = days since last run (never = 100) × 2 if critical × 3 if it failed last time. Over a few weeks every drill runs; the risky ones run most. "Much slower" means over 1.5 times its usual median time, and at least 2 minutes more |
| **Forecast** (`autopilot forecast`) | hourly | Records free disk space, backup headroom (whether the copies that retention keeps still fit), the AI allowance used this month, and answer latency. Warns when a trend will cross its limit **within 7 days**, at most once a day per warning | The Theil–Sen slope (the median of all pairwise slopes), so one odd reading cannot fool it. It needs 6 readings over 2 days first, and until then says it is still learning |

```bash
./securax autopilot            # one screen: failures being learned from, drills (next first), forecasts
```

**CI does the same for the code.** When the nightly run of every journey on `main` goes red, an issue opens by itself, naming the run. A later red night comments on the same issue, and the next green night closes it.

## 2b. The fourth loop: the reflex closes what the others open (2027-01-02)

**What was wrong.** On 2 January 2027 the real server was read. The learning loop had written six failure reports with twelve actions, and none was done: the pages were blank forms waiting for a person. Four checks failed again and again. The weekly message still said failures were "turned into fixes". It noticed, and did not learn.

**What the largest operators do.** Google's reliability guide says that [without tracking, the actions of a postmortem are forgotten and the outage returns](https://sre.google/workbook/postmortem-culture/). Facebook built [a service that turns an alert into a repair, checks the result and passes on to people only what it cannot mend](https://engineering.fb.com/2011/09/15/data-center-engineering/making-facebook-self-healing/). Google also warns that [automation without thought makes as many problems as it solves](https://sre.google/sre-book/automation-at-google/), so the limits matter as much as the repair.

**The loop.** `./securax reflex` runs each hour: notice; name the kind of cause (no room, a broken link, something outside, or our own work); try one safe repair; run the same routine again as the proof; watch for seven days. Only then is the action ticked. If it comes back, the same record opens again and counts it.

**Its limits.** Two commands only, each safe to repeat. Three tries, with longer waits. One repair a round. Nothing during a crisis. Never a reminder, an update, a key, a sign-in or an AI model. `./securax reflex off` leaves it watching. What is our own fault is listed for a tested change, never hidden.

**What the first look mended.** One cause sat under two of the faults: *a clock that each update sets back never rings.*
- **Backups.** Copies were to be kept for weeks and months, but the rule waited for a copy to become a week old and threw each away before. The oldest copy could never pass 7 days, and with twenty updates a day it was about 7 hours old. Now one of each day, each week and each month stays. Copies already gone do not return; the depth grows from here.
- **Disk.** A replaced program left only two days after the newer one arrived, and each update dated it again. 8.6 GB stayed for good. Our own note of the first day is used now.
- **Alarms that were not faults.** An older version without its data copy, your own front door, and one bad morning of a news feed no longer count as failures.
- **Silence.** A message sent while no phone had alerts on was lost. The newest three now wait for the first phone.

## 3. What it will not do

- **It changes no data, keys or code.** It drafts, measures, drills and tells you.
- **A fix is a command you run.** Autobuild then proposes the change, and the forge gate and the tests decide whether it can land.
- **It never sends your data anywhere.** Alerts carry routine names, counts and dates, and go through your own notify channel.
- **Everything it keeps is bounded:**
  - 5,000 readings;
  - 2,000 drill results;
  - one record per routine;
  - postmortem drafts in your vault, which you close.

## 4. Proof

- **`test_autopilot.py`:**
  - a new failure gets one draft and one alert;
  - a repeat failure is escalated with a fix command;
  - a recovery is announced;
  - reports, reminders and the autopilot itself are ignored;
  - drills that never ran or failed come first;
  - a much slower recovery is flagged, and noise is not;
  - one wild reading does not move the trend;
  - a disk filling up is warned days ahead;
  - a warning is sent once a day at most;
  - readings are bounded;
  - the nightly drill records each result and alerts on a failure.
- **Fitness `continuity-declared`:** the autopilot declares how it behaves with a machine off. Each machine runs its own.
- **The workflow parse test:** the nightly-red issue job is valid YAML.

## 5. Next, with dates

| By | Step |
|---|---|
| ~~2026-11-15~~ done 2026-10-22 | Careful mode for important questions (doc 89) |
| 2026-11-30 | Routing each question to the model that has proved best for that kind of task, learned from the honesty, benchmark and failure records the autopilot keeps |
| ~~2026-12-15~~ done 2026-10-22 | Per-caller baselines in the gateway audit, so a stolen key is spotted by how it behaves: a burst, a never-used model or an odd hour is written to the audit chain once and lights "Unusual AI key use" in the cockpit; detection only, nothing is blocked |
