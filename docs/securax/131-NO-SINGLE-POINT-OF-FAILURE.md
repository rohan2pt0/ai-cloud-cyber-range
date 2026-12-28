# 131 · No single point of failure — the front door, the machines, and what is still one

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The Command Center no longer needs a machine to open: a hosted door (command/, published with the site) keeps your list of machines on the device, asks each one are-you-up through one path each node answers itself (/_door.json, readable from any site, one fixed sentence, never cached), and opens the best one: the fastest of several primaries (active-active), a standby only when no primary answers (active-passive). Proved in a real browser against simulated machines including the two false-green traps (a dead tunnel page, a missing permission header), hostile and tampered setup links, offline reload and phone width, and by a real nginx -t and a real cross-origin request; test_command_door.py holds it. The single-point-of-failure register is honest about what is still one (the static host, Chat history, the password vault, the code home, the operator). Not yet run against your own machines; machines behind Cloudflare Access need their private-network address until a bypass for the one path is added (queued). Tests: test_command_door.py, test_pwa_publish.py. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The question.** The Command Center only opened if one of your machines was running. That made it the single point of failure
for everything behind it. The answer has two layers, and they are fixed in two different ways:

1. **The front door (the page)** needs no machine. It is hosted with the product site, and every device keeps its own copy.
2. **The services behind it** (Chat, the AI gateway, the other apps) need at least one machine up. So there must be **two or
   more**, and the door must find whichever one is up.

## 1. The door: `command/` on your site

Open `<site address>command/` (`./securax site` prints the address; add `command/`) and install it like the Life OS. It is a
small page that:

- keeps your list of machines **on this device** (nothing is sent anywhere but to the machines you list);
- asks each one "are you up?" every 15 seconds while you look at it;
- shows one calm card: **which machine is up, and the one button that opens its Command Center**;
- if none answers, says so plainly and gives the fixes in order, and still opens the Life OS and Vantage, which need no machine;
- opens from this device's own copy with the site host down, and says so when you are offline.

**It tells the truth about a machine.** Each node's web server answers one path, `/_door.json`, with one fixed sentence, readable from
any site. A "something answered" check would be fooled: a dead Cloudflare tunnel still serves an error page. The door believes a
machine only when it says the exact sentence. It carries no cookie and no data, and it is never cached.

**Roles give you both patterns.**

| Pattern | How you set it | What the door does |
|---|---|---|
| **Active-active** | Two or more machines set to **Primary** | Opens the one that answered fastest; if one dies, the other is already the choice |
| **Active-passive** | One or more **Primary**, plus a **Standby** | Uses the standby only when no primary answers, and says "this is your standby" |

**Set it up once** (about 5 minutes):

1. On each machine, get the new status path in: `./securax update`, then `./securax down` and `./securax up`.
2. Open your server's setup link once on a device and tap **Add**. That is the only step: from then on a machine that is up
   names your other servers (`/_machines.json`, refreshed every 10 minutes), so a new one appears on the door by itself, and Chat
   and Health switch themselves on. Only a person on your private network, on this site's own page, can read that list.
   No link? **Add one by hand** still works: give the address where you open the Command Center on it.
3. **Copy a setup link for another device** and open it there. It shows what it wants to add and waits for your yes. It carries
   addresses only, never keys.

**Two limits, stated plainly.**

- A machine behind a **Cloudflare Access** sign-in looks "not answering" to the door, because the check sends no cookies on
  purpose. List its private-network address instead. Letting the single path `/_door.json` through Access is queued.
- A machine reachable only over **Tailscale** looks down from a device that is not on your tailnet. That is correct: you could
  not use it from there either.

## 1b. The whole picture: people, accounts, machines, software (measured 2026-12-25)

Found by asking what really happened this week, not what was designed. Worst first: what is lost × how likely.

| If this is gone | What stops | Second way | Still one? |
|---|---|---|---|
| **Your main e-mail account and phone number** | Everything: GitHub, Microsoft, Cloudflare and the bank all reset through them | A second passkey or security key, printed recovery codes, a recovery contact | **Yes, the largest one. Only you can close it** |
| **You** (ill, travelling, or worse) | Decisions, payments, renewals; your family cannot find the policies | The emergency page in the Life OS, given to one trusted person | **Yes, until it is filled in and handed over** |
| **What is only on your phone** | The Life OS, if the phone was never joined to your machine | Join it: All apps on your own machine, then Connect this device. Every device then holds the same data, and so do the server and its backups | **Yes, until the phone is joined once** (2026-12-28) |
| **The server** | Chat, Theatre, sync between devices; the app itself keeps working on each device | An encrypted copy at a second provider, read back each time and restored as a test; parts that hang restart by themselves; a watchman outside tells your phone after ten minutes of silence | **Yes:** one machine (queue `second-machine`) |
| **The private network** (its company, or its app on a device) | New devices cannot join; devices already joined keep working | Your own front door (doc 140), proven on one machine | **Yes, until the front door is opened** with a name and your yes |
| **One part using up all the memory** | Everything on that machine | Every service has a limit and comes back by itself (`test_room_for_everyone.py`) | No |
| **Your laptop** | Heavy local models, and whatever is only in its `vault/` | The server carries the estate; the Life OS needs neither | **Yes** for the vault, until `./securax backup offsite` has run on it |
| **Your phone** | The Life OS on it | An encrypted copy in your OneDrive, opened as a test every month; moving by a code | No, once Backups says "Healthy" |
| **GitHub** (account locked, or down) | Code, builds, releases | `code-copy.yml`: every branch and tag, encrypted, on Cloudflare, restored as a test every day | No |
| **Cloudflare** | The live app's address, the copy above, two keys | Installed apps work offline; GitHub holds the code; a page there says what is down | Partly: a new visitor waits |
| **Claude** (limit, price, outage) | Most of the building: 92% of this month's commits (`./securax ai share`) | Open models on GitHub, green changes merge by themselves, outages retried by themselves | **Yes in practice:** GitHub holds keys for two providers and both are out; adding the free Gemini key closes it |
| **One AI provider** | A build | The next one on the ladder, which now also reads a key's own cap | No, with three or more keys |
| **A download server** (npm, PyPI, a schema host) | A check fails though the code is right | `retry-outage.yml` asks once more; pinned versions | No |
| **Internet at home** | Sign-in and sync | The Life OS works offline; the phone's own data | No |
| **Database, operating system, browser** | One node's chats and registers | The Life OS uses none of the estate's databases; it runs in any current browser | Chat history only (below) |

**Only you can do these, in this order, about 20 minutes, from a phone:**

1. **Your e-mail account:** add a second passkey or security key, and print the recovery codes. Do the same for GitHub, Microsoft and Cloudflare.
2. **A Gemini key for the builders:** GitHub, Settings, Secrets and variables, Actions, new secret `GEMINI_API_KEY`. It is free, and it lets building go on without Claude.
3. **The emergency page:** fill it in and give it to one person you trust.
4. **When the laptop is back:** `./securax backup offsite`, once.

**A lost machine comes back in one command.** On a new machine with SecuRAX installed: `./securax rebuild`. It asks for the off-site store's four
lines and two of your three emergency codes, then fetches the newest locked copy, opens it, restores and waits until the page and the sync answer.
Every change to the server part wipes a rehearsal machine and rebuilds it this way (`infra/server/rebuild-drill.sh`); more than ten minutes fails.
The first time, on 2026-12-28, the machine was back with its data in 48 seconds, after an install of about seven minutes.
It needs the three codes made once (`./securax keys breakglass`), kept in three places.

**A server's backups live with a second provider too** (`governance/offsite_r2.py`, Cloudflare R2). Each backup is locked first, sent, read
back and compared; the key that opens it never leaves. The store keeps every copy for 30 days whatever the server asks, so an intruder there
cannot delete them. Proven on 2026-12-27: the server's own key was refused both a delete and an overwrite, and with its data wiped and its
local backups hidden the estate came back from the provider's copy alone in 103 seconds, chat included. On a new machine: `./securax backup offsite-r2 setup`, then `./securax backup offsite-r2 fetch ~/back`, then
`./securax restore` with the newest file and your backup key.

## 2. The register: every layer, what it was, what it is, what is still one

| Layer | Was | Now | Still one? | Next |
|---|---|---|---|---|
| **Command Center page** | Served by one machine | Hosted on GitHub Pages and Cloudflare Pages; each device keeps a copy; the door finds a live machine | No | — |
| **Life OS and Vantage** | One laptop | Hosted, on-device copy, your encrypted OneDrive copy, and node-to-node sync | No | — |
| **Gateway (the AI front)** | One machine | Stateless: any node answers (active-active) | No, once you have two nodes | — |
| **Chat history** | One node's database | Per node | **Yes**: a conversation lives on the node it started on | A shared database with a standby (doc 86) |
| **The builders (who writes the code)** | One open-model plan (OpenCode Go) | A ladder on separate accounts and budgets: OpenCode Go, OpenRouter paid, Google AI Studio free (Gemini), OpenRouter free, a Sonnet then Haiku subagent, GitHub Actions, the laptop's local models; `autobuild_ci.py allowance` asks each with a real-sized request and the next one takes over by itself | Path A (GitHub Actions) has only the Go key until the OpenRouter and Gemini secrets are added | Repository secrets, dated in the queue (`builder-actions-secrets`) |
| **Who decides what to build next** | A Claude session every 3 hours | GitHub runs the dispatcher (doc 140) every hour and when a build ends: code picks the item and the rung; if Actions is down, `./securax dispatch` on the laptop shows the same plan and `./securax autobuild` builds it | Briefs and strong-tier review still need Claude | Briefs, dated in the queue (`dispatch-briefs`) |
| **AI models** | One provider | A ladder of free and local providers; the local model is the floor | No | — |
| **The way in** | One tunnel | Cloudflare tunnel **and** Tailscale, independent of each other | No | — |
| **Passwords** | One vault | One vault on the always-on machine; the apps keep an offline copy | **Yes, accepted** (review 2027-01-31) | A standby |
| **Backups** | The laptop | Each node, your OneDrive, and the dormant cloud seed banks | The cloud banks are not applied yet (doc 29) | First live apply, dated in the queue |
| **The code and releases** | GitHub | GitHub, and an encrypted copy of every branch and tag on Cloudflare, made and restored as a test every day (`code-copy.yml`). To open it: `python3 code_copy.py restore ADDRESS FOLDER` with `CODE_COPY_KEY` from your Cloudflare project settings | No | — |
| **The domain** | github.io | github.io today; your own domain not live | Adding a domain adds a DNS dependency; keep both | — |
| **Where the apps live in the browser** | One shared origin, with no security headers | Their own origin on Cloudflare Pages, with headers | No | — |
| **You, and the assistant** | You, and one paid assistant | A runbook, `./securax why`, `./securax next`, `./securax ask` on free keys | **Yes** for decisions only you can make | The emergency sheet in the Life OS |

**Be careful with one claim.** The reference estate (a laptop, a server, a cloud instance) has no unaccepted critical single
point of failure, and the fitness gate holds that on every change. **Your** estate is only as good as the machines you have
actually added. With one machine, `./securax resilience` correctly says everything depends on it. The step that makes it true
for you is the second node: `./securax nodes invite` on one, and paste the line it prints on the other.

## 3. A topology that fits what you have

- **Server (always on):** the primary. Runs the gateway, Chat, sync and the tunnel.
- **Laptop (HP 240 G9):** a second node on `./securax up --safe`, or just the door and the hosted apps.
- **Optional third:** a small always-free cloud instance, as a standby.
- **Door:** lists all of them. The server and the laptop are **Primary** (active-active); the cloud instance is **Standby**.

Then the checks:

```bash
./securax nodes
./securax resilience
```

`nodes` should show every machine "in step". `resilience` should name no critical machine that everything depends on.

## 4. What this does not do

- It does not make Chat history shared. That needs a replicated database, which is a real piece of work and is dated, not hidden.
- It does not put a chat client in the browser that calls a model with your own key. That would bypass the gateway's rails: the
  allowance, the audit chain and the data-class check. A hosted page is for finding the machine, not for skipping the controls.
- It does not stand up cloud machines while nobody is watching.

## The two second homes, and the four steps only you can do

Both are built and sleep until you add their secrets; without them each run logs one line and succeeds.

- **The site** also goes to **Cloudflare Pages** (project `securax`, made by the workflow on its first run) from the same built folder as GitHub Pages (`.github/workflows/docs.yml`).
- **The site, a second time, with no secret:** the GitLab mirror builds it again on **GitLab Pages** (`.gitlab-ci.yml`, job `pages`: the same `bash website/build.sh`, the same files as GitHub Pages). Its address is `https://<namespace>.gitlab.io/<project>/`; put it in `brand.env` as `SECOND_HOST_URL`, and the Command Center door and the Life OS Menu offer it. **One owner step:** the GitLab project is private, so set Settings > General > Visibility > Pages to **Everyone**, or the second address asks for a GitLab login.
- **Drill, GitHub unreachable:** open the second address; the installed apps keep working from their cache.
- **The code** goes to Cloudflare, encrypted, once a day (`code-copy.yml`); nothing to set up. A server with an off-site store also sends its own sealed copy
  each day the code changed, made with the backup key and without GitHub: `./securax backup offsite-r2 code DIR` brings the newest back.
- **An empty server comes back with GitHub gone.** Fetch one file from the website ({{SITE_URL}}comeback.sh; the backup folder holds a copy too) and run
  `sudo bash comeback.sh`. It asks for the off-site store's four lines and two of your three emergency codes, opens your own sealed code, installs from it
  and restores your data. The model router's image has a second home as well (the same fingerprint). Rehearsed on an erased machine with GitHub's names
  leading nowhere (`infra/server/rebuild-drill.sh`). The older **GitLab** mirror (`.github/workflows/mirror.yml`) runs only by hand since its token expired on 2026-12-25: a second home that needs a person every year is not a second home. The laptop mirror (`./securax continuity mirror setup`, doc 84) is the fallback.

Your four steps, about ten minutes:

1. **Cloudflare:** make an API token with the one permission Account > Cloudflare Pages > Edit, and copy your account ID.
2. **GitLab:** make a blank **private** project, and a personal access token with only `write_repository`, expiring in 1 year.
3. **GitHub** (Settings > Secrets and variables > Actions): add the secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `GITLAB_MIRROR_TOKEN` and `GITLAB_MIRROR_PATH` (for example `yourname/securax`).
4. **Run** the `mirror` workflow once (Actions > mirror > Run workflow) and read its last line.

The queue holds a reminder (`gitlab-token-renewal`, due 2027-10-24) so the token never expires unnoticed. Threat model: `ci-mirror-and-second-host`.

## The vault, and what happens when the machine is gone

Every key and secret lives in one vault on your own server (the Vault row of the Command Center, or `./securax keys add NAME`). It is locked the way a cloud
key service does it: one random data key locks the secrets, and that data key is locked once for each way in.

| Way in | Where it is | If you lose it |
|---|---|---|
| This machine's key file | on the server | the codes below still open the vault |
| Emergency codes, any 2 of 3 | password manager, paper at home, a person you trust | one lost code loses nothing; one stolen code opens nothing |

- **Everything comes back:** the key of your encrypted backups is in the vault too. On a new machine: `./securax keys recover FILE` with the
  locked copy (beside every backup, and on your phone from the vault page), then `./securax restore latest`.
- **Proven, not hoped:** try two codes every 90 days (`./securax keys breakglass-test`, or the vault page). The cockpit is red with no codes.
- **Why not a separate key server** (OpenBao, a cloud KMS): on one machine it becomes one more thing that must be up before anything else
  can start. When there are three machines, a cluster of them earns its place.
- **Strength:** AES-256-GCM, HKDF-SHA256 and Shamir's scheme. No public-key step, so nothing here waits for a quantum computer.
