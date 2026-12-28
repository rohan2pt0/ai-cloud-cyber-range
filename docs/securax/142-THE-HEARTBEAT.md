# 142 · The heartbeat: every connection checked, and put right, every minute

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built 2026-12-27 and tried on the real server: 11 connections checked in 0.3 seconds. Every minute each part asks the next, a part that hangs is restarted at most three times in six hours, and what that does not cure is told once with the likely reason. A watchman outside tells your phone when the whole machine goes silent. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

> **Status: 🟢 Built.** status placeholder

**What you get.** You stop being the one who finds out. Every minute each part of the estate asks the next one "are you there?", the way your phone
asks. A part that hangs is restarted. What that does not cure is told to you once, in plain words, with what you lose and the likely reason.

**Where you see it.** On the health page, *Connections between the parts*. In a terminal: `./securax heartbeat`.

## Why a running container is not enough

On 2026-12-27 every container on the server was up, and still:

- the Theatre and the vault door stayed shut after a restart, because nothing started them again;
- one job had asked for sync at a laptop's address for hours, so a healthy server looked dead to its own tools;
- a drill failed because it looked for a password manager that this machine does not use.

Each was noticed by one tool and repaired by none.

## What is checked

| Connection | You lose, when it is cut | The repair |
|---|---|---|
| Front door | the Command Center and the Life OS on this machine | restart it |
| Private names and encryption | every page your phone opens from this machine | restart it |
| Sync between your devices | your devices staying in step | restart it, unless it only waits for the front door |
| AI safety gateway, model router, models, Chat | AI answers | restart the one that hangs |
| Vault door, Theatre | the vault, your films and music | end a hung one; the next minute starts it |
| Private network | this machine on your phone when you are out | none: it tells you |
| Private addresses of the doors | the Theatre or the vault on your phone | put our own address back |
| Your other machines | a second copy of your data in step | none: it tells you |

Only what is set up on a machine is checked, and what you stopped on purpose is left alone.

## How it decides

1. **Two missed beats, not one.** A blip is forgiven.
2. **The cause, not the symptom.** If the front door is down, sync only waits for it.
3. **Three tries in six hours,** at once, after 10 minutes, after 30. A repair that keeps failing is not a repair.
4. **Never during an update, a backup or a restore.**
5. **Then one message,** not one a minute, with the likely reason (`governance/why.py` reads the last lines; the lines are not kept).

`./securax heartbeat off` makes it only watch; `on` lets it repair again.

## When the machine itself stops: the watchman outside

Nothing on a machine can say that the machine is gone. So a small program lives somewhere else (Cloudflare's free plan, `infra/watchman/`):

- About every two minutes the server sends it one beat, and with it the message *Your server went silent*, already sealed for each of your phones.
- After ten minutes without a beat it posts that message, once. A restart takes less, so it does not cry wolf.
- A machine that runs but whose page or sync does not answer counts as silent too: its own alert would have left through the part that is down.
- It cannot read or change the message, holds no key to the server and knows no name.

`./securax watchman` says whether it is watching; `./securax watchman test` sends a real message from outside; `off` stops it. To set one up:
`python3 infra/watchman/deploy.py KEYFILE`, then `./securax watchman setup < KEYFILE` on the server. Your phone must have allowed alerts once.

## What it may never do

It never touches data, never starts what you stopped, never opens anything to the internet, and asks no AI. It restarts only this estate's own
containers and ends only its own programs. The threats and the tests that hold each promise are in `governance/threat-models.json` (`heartbeat`, `watchman`).

## If the heart itself stops

The health page turns red when the last beat is more than five minutes old. When the whole machine is off, nothing on it can speak: the watchman
outside does (above).

## One address, asked in one place

`governance/addr.py` says how the estate's own programs reach the estate: `own_url("/sync")`. Six programs had written `127.0.0.1:8088` down. A test
(`test_no_program_writes_the_front_doors_address_down_again`) fails a new one.
