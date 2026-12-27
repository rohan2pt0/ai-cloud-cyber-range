# 141 · Ready for many people at once

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Updates in turn, the way back and small downloads are built and tested on simulated devices; the host at a very large size is not proven. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The question.** If a very large number of people used the Life OS from the first day, what would break, and what would cost their trust?

## Why there is little to fall over

The Life OS runs on each person's own device, with their data there. There is no central account system, no central database and no central AI. People use
the web host for one thing: to fetch the app. So a million more people is a million more downloads, not a million more rows in one database.

A person who wants chat, sync or their own AI runs a machine of their own. One that fails stops nobody else.

## What could really hurt, worst first

| Danger | What it would look like | What holds it now |
|---|---|---|
| **A bad update reaches everybody at once** | The app will not start, everywhere, in the same hour | A new version goes to one device in a hundred, then faster and faster. One switch holds it (`governance/rollout.json`) |
| **A device is stuck on a version that will not start** | An error card; people leave | When something really broke, the device goes back to the last version that worked, within seconds and by itself, and takes the repaired one when it is out |
| **Every update is a big download** | People's data plans, and a very large bill | A file that did not change is never fetched again |
| **An outside service refuses us** | The sky or a job list goes blank for everybody | Each one is listed with its limit (`governance/at_scale.json`), stays quiet when refused, and the one with a small shared limit has an off switch |
| **The web host is down** | New people cannot get in | The app opens from the device; a second host carries the public pages |
| **Private data leaks** | The end of the product | There is no central store to leak from |

## The numbers, measured on 28 December 2026

| | Before | Now |
|---|---|---|
| First visit, everything for offline use | 7.2 MB | 7.2 MB (1.5 MB before the app is ready) |
| An update that changes the program | 7.2 MB | about 1 MB |
| The same update for 1 billion devices | 7,200 TB | about 1,000 TB |

These are the bytes sent after compression. The last line is arithmetic, not a test: nobody has served a billion people from here.

## On launch day

1. Set `hours` to 24 in `governance/rollout.json`. It is 0 today, so the owner sees each change at once.
2. Then publish at most once a day. A second version inside the same day starts the count again.
3. Buy a weather plan, or put `weather` in `off`.
4. If something is wrong: set `hold` to true and publish. Devices that have not taken the version keep the one they have. Then publish the repair.

## What is not proven

- **The host at that size.** Its free plan does not count requests for plain files, but a very large service needs a written agreement. Ask before a million people a day.
- **Knowing that a version is bad.** The app sends no reports, on purpose. We learn from our own test devices and from people who write to us. An
  opt-in, nameless "it did not start" count would tell us sooner; that is the owner's decision.
- **Help for people.** One person cannot answer a million letters. The help pages must answer the first twenty questions before launch.
- **Chat, the AI models and the Theatre** run on a person's own machine and were not tried under load here.

## How it is proven

`guiding-map/tests/test_ready_for_many.js` runs the real offline worker against a made-up host: 1,500 devices take their turn, a release is held, a broken
version gives way, and the bytes are counted. The same story was run by hand in a real browser. `governance/tests/test_at_scale.py` holds the list of outside services.
