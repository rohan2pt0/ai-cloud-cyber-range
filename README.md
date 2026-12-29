# SecuRAX — Robust · Adaptive · eXcellence-driven

[![License: FSL-1.1-MIT](https://img.shields.io/badge/License-FSL--1.1--MIT-blue.svg)](LICENSING.md)
[![CI](https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/workflows/devsecops.yml/badge.svg)](https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/workflows/devsecops.yml)
<!-- readme:badge:start -->
[![Version](https://img.shields.io/badge/version-0.5.0-blue)](CHANGELOG.md)
<!-- readme:badge:end -->
![AI red-team defence](https://img.shields.io/badge/red--team%20defence-100%25%2F0%20FP-blue)
![Cost to start](https://img.shields.io/badge/cost%20to%20start-%E2%82%B90-success)
![Frameworks](https://img.shields.io/badge/mapped%20to-NIST%20%7C%20ISO%20%7C%20RBI%20FREE--AI%20%7C%20DPDP-informational)


## ▶ Start here (one step)

```bash
./securax go        # gets everything working and keeps it working; safe to run any time
```

`go` checks Docker, takes the latest code safely (backup first, automatic rollback), starts the estate, installs the schedules
(nightly safe update, backups, alerts, regulator watch), sets up phones over Tailscale when it is on, and ends with one screen:
what works, and the one fix if something does not. On Windows, double-click **`START-HERE-Windows.bat`**.

Your **SecuRAX app** (http://localhost:8088, or https://hub.securax.localhost with `./securax tls on`) is the home screen:
tasks, your private AI, money, goals, and one-tap launch of the rest. Install it (Add to Home Screen) to use it like an app,
even offline. Your data stays on your device.

> Something not right: `./securax doctor` · `./securax why` · Which build am I on: `./securax version` · Stop AI at once:
> `./securax ai stop all --reason "..."` · AI allowance: `./securax ai budget` · Stop and free RAM: `./securax down`

<!-- features:start -->
## What you can do

### New in the estate

The latest additions, newest first (the Command Center marks each one New for 30 days):

- **2026-12-29** · [Scan papers: the camera finds the page and makes a clean PDF](docs/specs/phone-systems.md): A paper is ready to send in seconds, without a scanning app that keeps a copy of it. `./securax open`
- **2026-12-29** · [Share safely: a paper by a link that ends](docs/securax/140-YOUR-OWN-FRONT-DOOR.md): A copy of an ID or a deed given for one purpose is hard to use for another, and does not lie in somebody's chat for ever. `./securax door try`
- **2026-12-28** · [The watchman outside](docs/securax/142-THE-HEARTBEAT.md): You hear that your server stopped within minutes, not when you next need it. `./securax watchman`
- **2026-12-28** · [A lost machine comes back](docs/securax/131-NO-SINGLE-POINT-OF-FAILURE.md): Losing the server costs you minutes, not your data. `./securax rebuild`
- **2026-12-28** · [Your own front door: one address, a passkey, nothing to install](docs/securax/140-YOUR-OWN-FRONT-DOOR.md): A new device opens your SecuRAX in one touch, and no single company's network stands between you and your data. `./securax door try`

**Practise and defend**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Incident playbooks](docs/securax/123-INCIDENT-PLAYBOOKS.md) | Run an incident-response playbook as a live, ticked checklist. Pick a scenario (ransomware, data exfiltration, an exploited zero-day), start a run, and work the ordered steps through the NIST phases — triage, contain, eradicate, recover, report, learn — each step pointing at the estate's own command that does the work (the forensic kit, the regulator clock, the fix-by register, restore). It records who did what and when, will not let you close while a critical step is open, and ends by writing a blameless postmortem seeded with the run's timeline. A starting library for a BFSI SOC; add your own scenarios as data. | `./securax playbook list` |
| 🟢 [Crisis coordination](docs/securax/125-CRISIS-COORDINATION.md) | Coordinate a multi-agency cyber crisis and hit every agency deadline. When a regulator, a sectoral CERT or the police send a requisition — each with a short deadline and each item needing a specific record from a specific team — open it from a ready template, and every item is already assigned to its owning team. Track what is done, pending and overdue against the clock, generate the response pack (a register plus a filled cover letter) to hand over, and keep the ready documents for the moments that stall a real response: a forensic-tool policy-exception form, a chain-of-custody form, a forensic-collection SOP and a duty roster. The templates are generic data — add your own agencies, items and documents. It takes the tedious coordination off you: one command stands the whole crisis up, another names the single most urgent action, the estate auto-prepares every item it can source itself and chases the owning teams for the rest from one node (no duplicate nudges, no single point of failure), and ready crisis-communication drafts keep every channel on the same message. AI drafts; anything that leaves the building stays behind a human approval. Pairs with the regulator clock (incident) and the response checklist (playbook). | `./securax crisis templates` |
| 🟢 [Crisis wargame](docs/securax/126-CRISIS-WARGAME.md) | Rehearse the coordination of a cyber crisis as a timed tabletop, and score it. The hard part of a real crisis is not the attack but the coordination — the right action reaching the right team in time while deadlines collide, a key person is on leave and a second hit lands mid-response — and you cannot practise that from a document. A scenario is a timeline of injects (a thing that happens, owned by a team, with an expected action and an SLA); the clock starts, each inject fires on time, you respond in free text, and the estate scores whether the right action reached the right owner in time. It then writes an after-action report: the per-inject scores, the coordination gaps (what went unanswered, what was late, what was incomplete), and a specific, owned improvement action for each — which you can turn into standing lessons in one line. Worst-cases are built in by design: colliding agency deadlines, the one person who knows the system unreachable, a node that holds the clock going down. Scoring is deterministic (a keyword rubric against each inject's expected action plus timeliness against its SLA), so it runs the same offline and in CI; when a gateway is configured it also asks a model to grade the free text and to play the inject's sender under pressure, inheriting the gateway's rails and audit trail. The scenarios are generic data — add your own. Pairs with the real coordination (crisis) and the technical tabletop (continuity). | `./securax wargame list` |
| 🟢 [Threat hunting & post-crisis DFIR](docs/securax/127-THREAT-HUNTING-DFIR.md) | After a cyber crisis the question is where the foothold is, how far it spread, and what was left to get back in. This drives Velociraptor — the Apache-2.0 endpoint engine — to collect and hunt, in two modes from the same packs: a single self-contained OFFLINE COLLECTOR with no server, the minimal mode that fits a DevSecOps pipeline or one suspect host; and a fleet of server + clients at mass scale for many teams. It ships NO proprietary forensic binary: the manifest declares each tool (Velociraptor, System Informer, and — gated behind a recorded EULA acceptance — KAPE, FTK Imager, Autoruns, Resource Hacker) with its licence, whether it may be redistributed, its official source and a pinned hash, and fetches it on use or from your internal mirror; KAPE-style triage uses Velociraptor's open Windows.KapeFiles.Targets, so there is no Kroll licensing exposure. A hunt pack (data, one per scenario — ransomware aftermath, payment-fraud persistence, lateral-movement / data-breach sweep, service outage, insider misuse, supply-chain compromise, quick triage) names the artifacts to collect, deterministic rules that score the collected output into prioritised findings, and turns those findings into an ordered, approve-gated remediation plan (only the actions whose findings fired, most-supported first; an AI agent drafts the narrative order through the gateway when one is up), which hunt report captures to feed the crisis pack and the lessons. The estate auto-prepares the matching hunt when a crisis is open (from one node, no duplicate nudges, no single point of failure), an AI agent drafts a second-opinion triage through the governed gateway when one is up, and every action that TOUCHES an endpoint — isolate a host, capture memory, rotate credentials, remove persistence — stays behind ./securax approve: a single-use, time-boxed, audited human yes. Pairs with crisis (coordination), incident (the clock) and respond (the evidence kit). | `./securax hunt packs` |
| 🟡 [Help after a cyber fraud](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Free public pages for a person in trouble: money stolen online, or a bank account frozen because of someone else's fraud. Each shows the official steps with real dates, writes ready letters to the bank, the police and the Reserve Bank ombudsman, and says what not to do. English, Hindi and Marathi. Nothing a person types leaves the page. | `./securax site` |
| 🟡 [Cyber range](docs/securax/79-EXERCISE-RANGE.md) | Practise defending real-looking systems against a live red team, with scoring, judging and MITRE ATT&CK, D3FEND and ATLAS learning paths. | `./securax exercise` |
| 🟡 [Crisis response kit](docs/securax/78-CRISIS-RESPONSE-KIT.md) | Step into an incident: collect evidence properly, find what is wrong, and draft the reports. | `./securax respond` |
| 🟢 [Purple-team loop](docs/securax/30-PURPLE-TEAM-LOOP.md) | Attack your own AI channel, check that the attack was detected, and keep the evidence. | `./securax purple` |
| 🟢 [Adversary ledger](docs/securax/30-PURPLE-TEAM-LOOP.md) | Turn every bounty or red-team finding into a purple probe, a lesson and a drill, and prove it stayed closed. | `./securax adversary` |
| 🟢 [Check software before you trust it](docs/securax/43-INSPECT-THIRD-PARTY-SOFTWARE.md) | Look inside a third-party package or file, in a sandbox, and see what a new version can do that the old one could not. | `./securax inspect` |
| 🟢 [Threats in the news, rehearsed](docs/securax/13-GLOBAL-INTELLIGENCE.md) | Open-source intelligence for your own life: security newsrooms and news searches are read daily, matched to a curated library of threats that target people (honeytrap, digital arrest, a cloned voice, SIM swap, fake investment groups and more), and ranked by how often each is in the news and how much harm it does. The top one sits in the Life OS with its signs and drills; news can rank a threat but never write a drill. | `./securax intel threats` |

**Comply and govern**

| | What it does | How to open it |
|---|---|---|
| 🟡 [Readiness for any regulation](docs/securax/106-WHO-SECURAX-IS-FOR.md) | Where your organisation stands on any regulation SecuRAX maps (RBI NBFC directions 2026, SEBI CSCRF, UK CAF, NIST AI 600-1 and more): only your chapter's or category's requirements, each marked with evidence, owner and date; the vital few gaps; VA, PT, IS audit and CISO-to-Board dates; a board pack and an auditor's sheet, kept on your machine. | `./securax readiness demo` |
| 🟢 [BFSI control matrix](docs/securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md) | Every Indian BFSI cyber obligation as one matrix: what applies to you, what is proven, and what to close next. Works with no file from you. | `./securax go` |
| 🟢 [Regulator incident clock](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md) | Every applicable regulator's reporting deadline for an incident, counting down, with the drafts ready. | `./securax incident` |
| 🟡 [Regulatory gap maps](docs/securax/35-REGULATORY-GAP-ASSESSMENT.md) | Requirement-by-requirement maps (RBI, SEBI CSCRF, NIST AI 600-1, post-quantum and more) with the evidence for each, checked on every change. | `./securax comply` |
| 🟡 [Risk register](docs/securax/67-RISK-REGISTER-NSCS-CII.md) | Your risks with owners and dates, linked to the controls that treat them, with an overdue lamp. | `./securax risks` |
| 🟢 [Cockpit](docs/securax/37-COCKPIT-STORAGE-PATCHING.md) | One page: what is at risk, what to do next, and the trends. Lamps light only when something needs you. | `./securax cockpit` |
| 🟡 [Govern (for decision makers)](docs/securax/94-GOVERN.md) | Where the organisation stands on governance, people, process and technology; the minimum basic and the highest possible; for each gap the 5W1H and an indicative budget; the team you need; a one-page Board report; and a pack of ready policies, SOPs, registers and an executive deck. | `./securax govern` |
| 🟡 [Vantage (the CISO's operating system)](docs/securax/95-OS-KIT-VANTAGE.md) | A phone-first app for a CISO or security executive: what needs you today, leadership rituals, the review rhythm, top risks, decisions, exceptions, tools and their value, stakeholders, team, KPIs and KRIs, playbooks and visible progress. Built from the same kit as the Life OS; a new app for any role is one file. | `./securax os` |

**Use AI safely**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Human-in-command tool approvals](docs/securax/124-TOOL-APPROVALS.md) | When an AI agent asks to take a consequential action — move money, send a wire, email out — the gateway does not just block it: it holds the exact call for a human. `./securax approvals` or the Command Center lists what is waiting, one call at a time, with `Approve once` and `Refuse`; `./securax approve <id>` grants a single-use, ten-minute approval scoped to that exact tool and arguments, and only then does the agent's next identical call go through. `./securax refuse <id>` or `Refuse` removes the call so it can never run. A different argument, a second attempt, or an expired grant is blocked again, and three blocked calls in a row stop the agent and ask for a person. Grants, refusals and expiries are written to the tamper-evident audit chain. The dangerous tools (shell, delete, drop) stay denied outright. | `./securax approvals` |
| 🟢 [Saved prompts](docs/securax/122-CATCHUP-AND-PROMPTS.md) | Reusable, parametrised prompts you can call by name — a daily stand-up, a decision aid, a board-ready threat brief, a plain-English rewrite — with {date}, {owner} and the words you type filled in automatically. Ask any advisor with one: `./securax ask <agent> --prompt NAME`. Kept generic and private (no personal or employer data in the repository); add your own. | `./securax ask productivity --prompt standup` |
| 🟢 [AI security gateway](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md) | Every AI call is checked: personal data masked, prompt injection blocked, data kept in India when it must be, and every call logged. | `./securax doctor` |
| 🟢 [Private chat](docs/securax/53-THE-TWIN.md) | A ChatGPT-style assistant that runs through the gateway, with a private local model when the data must not leave. | `./securax open` |
| 🟡 [Accurate answers without prompt engineering](docs/securax/89-ACCURATE-ANSWERS-WITHOUT-PROMPT-ENGINEERING.md) | Every question reaches the AI with today's date and the rules a careful expert would write: never make things up, say "I don't know", flag what may have changed, show the working. A weak model says so, and a weekly check catches an AI that starts to guess. | `./securax ai honesty` |
| 🟡 [Build with open models](docs/securax/83-BUILD-WITH-OPEN-MODELS.md) | Write and fix code with strong open models through the gateway, so your ability to change the estate need not rest on a single AI subscription. Turn it on by adding its CI key; ./securax ai share shows whether it is carrying real work yet. | `./securax opencode` |
| 🟡 [Ship without Claude Code](docs/securax/98-SHIP-AND-STORE-APPS.md) | The pull-request loop, run by SecuRAX itself: open the PR from the repository's template, watch CI, and when it goes red, gather the failing logs into a brief and let autobuild fix it, one push a round. When everything is green and mergeable, merge and reset the branch. A routine runs it unattended on the always-on machine. | `./securax ship check` |

**Keep it running**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Growth map](docs/securax/128-GROWTH-MAP-AMOEBA.md) | The estate is built to start as an amoeba — the simplest living thing that helps today, one person, no server, offline — and carry the DNA to become an enterprise organism, with the dormant rail already built into each capability so it can grow when conditions call for it. This is where you see and steer that growth. It reads the estate's own conditions locally (how many nodes are live, whether a model gateway, a fleet server, an internal tool mirror or more than one team is present, and stress signals like load or a lost node) and, for each capability, shows the stage it is in, whether conditions now favour the next stage, and the exact rail to pull — ransomware hunting that is an offline collector today and a governed fleet when there are endpoints and teams; a crisis that is one responder today and per-team owners with SLA timers when there are teams and nodes; a gateway that is a local model today and a metered multi-tenant service when the organisation scales. The safe, in-box steps the estate can grow by itself; anything that provisions infrastructure, costs money or touches endpoints is proposed for your approval, never done silently. Nature is the architect: the organism grows only as conditions warrant, and falls back to the amoeba form under stress so no scaled-up part is ever a single point of failure. The growth map is data (governance/evolution.json); fitness evolution-declared makes every enterprise-capable feature ship its rail. | `./securax evolve` |
| 🟡 [The one next step](docs/securax/93-PROGRESS-YOU-CAN-SEE.md) | Lost or unsure? One command reads where you are and tells you the single next thing to do, in plain words — no list, no jargon. | `./securax next` |
| 🟢 [Prove every command works](docs/securax/117-SELFTEST.md) | One command checks the whole command surface with no side effects: every command is wired (never 'unknown command'), the code behind each one loads (a syntax error, bad import or missing file is caught), and the read-only ones actually run without throwing. It runs on every change in CI, so a command that stops working fails the build before it ever reaches you. | `./securax selftest` |
| 🟡 [Build it from a browser, on your own models](docs/securax/119-STUDIO.md) | VS Code with the Cline AI coding agent, in your browser, pointed at your own gateway - so you can build on the estate from a GUI (edit files, run commands, git, MCP connectors) without a terminal and without a paid Claude subscription. One opt-in command; it is never part of the core start, so it can never affect your running estate. Reached by name at the Command Center's /studio/ path. | `./securax studio` |
| 🟡 [Venture (is it paying its way?)](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Break-even, payback and unit economics for the business built on the estate, counting your time as a cost: log hours, spend and revenue, set your plan, and get a structured prompt that makes an AI stress-test it. | `./securax venture` |
| 🟡 [Payment hub](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Every way money comes in and goes out, at home and abroad, on one private page: what you keep of a price on each payment route after its fees, monthly budgets, bills and renewals with their dates, and one next step. It shares one ledger with Venture, and it moves no money and holds no card or key. | `./securax pay` |
| 🟡 [Translation engine](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Any public text (an article, a post, a page, subtitles) into many languages in one command: written natively, checked by code so no number, link or name is lost, checked again by a second model for meaning, and read back in English. A doubtful one is marked, never hidden. Text with a phone number, an e-mail address or an identity number is never sent. | `./securax translate languages` |
| 🟢 [The estate map](docs/securax/113-THE-ESTATE-MAP.md) | An interactive picture of the whole AI estate, generated from its own declarations: every component is a node coloured by what it is for, every shared platform service is a hub, and an edge joins a component to each service it is built on. Hover, click for detail, filter or search. One self-contained HTML file, online or off. | `./securax map` |
| 🟡 [The suite (built for one, ready for many)](docs/securax/97-BUILT-FOR-ONE-READY-FOR-MANY.md) | Every component is declared with the edition it starts in and the shared platform services it uses, so one person's tool can later serve an organisation of any size. Shows how ready each edition is to sell, what blocks it, and writes an honest datasheet per edition. | `./securax suite` |
| 🟡 [Names, not ports, and links that never break](docs/securax/99-NAMES-NOT-PORTS-AND-LINKS-THAT-NEVER-BREAK.md) | Every part of the estate at a name over HTTPS (hub, chat, docs, flows ...), asked once with a one-click move of the Life OS data; the site and docs on GitHub Pages until your own domain is proven live, then on it with one command; every build fails on a broken link. | `./securax site` |
| 🟢 [Go back to a working version](docs/securax/82-GO-BACK-TO-A-WORKING-VERSION.md) | Something broke? One command takes you back to the last version that worked; your edits and data are kept. | `./securax rollback` |
| 🟡 [Encrypted backups](docs/securax/72-SYNC-AND-BACKUP-WITHOUT-THE-LAPTOP.md) | Backups that are encrypted, copied off the laptop, and proved to restore every quarter. | `./securax protect` |
| 🟡 [Storage that runs itself](docs/securax/80-STORAGE-THAT-GROWS-WITH-YOU.md) | Every source of growth has a limit; clean-ups run every six hours, and your phone hears only when space is still short. | `./securax storage` |
| 🟢 [What broke, and why](docs/securax/27-INCIDENT-RUNBOOK.md) | Names the service that stopped and the reason, in plain words, with the fix. | `./securax why` |
| 🟡 [Crown jewels and risk](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | What SecuRAX cannot lose, how exposed each one is today, and the one thing to do next, worst first. It re-scores itself every run. | `./securax jewels` |
| 🟢 [Set it once, then forget it](docs/securax/112-SET-AND-FORGET.md) | Instead of telling you what to do, SecuRAX changes the setting once so the good path is the default and the harmful one takes effort: phone grey and quiet at night, autopay on every bill, pay-yourself-first on salary day, the costliest debt attacked first, a daily walk and a keystone habit anchored and alarmed. Twelve struggles mapped to the Wheel of Life, each one obvious change with its one-time steps, an if-then plan and a start-small floor — the elite-sport levers made structural. | `./securax environment` |
| 🟡 [Crisis and continuity plan](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Every crisis written down before it happens: how long it may stop you, how much it may lose, the steps, and safe drills that prove it. | `./securax continuity` |
| 🟢 [Ransomware-proof backups and recovery drills](docs/securax/88-RANSOMWARE-AND-DISASTER-RECOVERY-PROVEN.md) | Every backup first checks that your data is still readable. If ransomware got there first, the copy is quarantined, nothing clean is deleted and you are alerted. `restore latest` picks the newest clean copy, a restore twin proves it opens, and tabletop exercises test the plan. | `./securax continuity tabletop ransomware` |
| 🟡 [Many machines, one SecuRAX](docs/securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) | Run it on the laptop, a VPS, a Mac mini or any cloud at once: every machine holds the same data, and any one of them can stop. Each machine is an extra, never a dependency: with every other one off, this one carries on by itself (doc 90). | `./securax nodes` |
| 🟡 [The estate finds its own weak points](docs/securax/91-ANY-MACHINE-CAN-CARRY-THE-ESTATE.md) | Every combination of your machines being off is checked: what still works, what slows down, what stops, and the fix for each single point of failure. A new weak point is pushed to your phone. | `./securax resilience` |
| 🟢 [The heartbeat](docs/securax/142-THE-HEARTBEAT.md) | Every minute each part of the estate checks that the next one answers, the way your phone asks. A part that hangs is restarted; what that does not cure is told to you once, with the likely reason. | `./securax heartbeat` |
| 🟢 [The watchman outside](docs/securax/142-THE-HEARTBEAT.md) | A small program that lives away from your server hears from it every two minutes. After ten minutes of silence it sends your phone one message. It cannot read your data, change the message or reach your server. | `./securax watchman` |
| 🟡 [A lost machine comes back](docs/securax/131-NO-SINGLE-POINT-OF-FAILURE.md) | One command on a new machine brings your data back from the locked copy kept elsewhere, with two of your three emergency codes. A machine is wiped and rebuilt this way as a rehearsal, and timed. | `./securax rebuild` |
| 🟡 [The autopilot](docs/securax/92-THE-AUTOPILOT.md) | The estate learns from its own failures (a postmortem draft and an alert, escalated when one keeps coming back), drills itself every night where it most needs it, and warns days before disk space, backups or the AI allowance run out. | `./securax autopilot` |
| 🟡 [Stable and beta versions](docs/securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) | Keep the version you rely on (stable) while a new one is tried (beta), on its own address; switching is safe and never goes back. | `./securax channel` |

**Your own tools**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Catch me up](docs/securax/122-CATCHUP-AND-PROMPTS.md) | One short brief of what needs YOU right now, from your own estate: the things to act on today (an overdue finding, an overdue risk treatment, a failing routine, a red cockpit reading), your one next step, and your Life OS rhythm. A model summarises it through the gateway when one is up (so it inherits the rails, the allowance and the audit trail); with no gateway it shows the same facts plainly. The 'act today' list is the ground truth and is always shown, so a summary can never hide a real overdue item. | `./securax catchup` |
| 🟡 [Your progress](docs/securax/93-PROGRESS-YOU-CAN-SEE.md) | Is SecuRAX making you better off? Your Life OS rhythm, what made the estate stronger this month, and the one next step, on your phone every Sunday — and a 'had your back' card on the Life OS home that shows, up front, what the estate quietly did for you this week (a safe encrypted copy, a healthy estate, failures turned into fixes), real events only. | `./securax progress` |
| 🟡 [Apps for Android and iOS](docs/securax/98-SHIP-AND-STORE-APPS.md) | Turn any app built from the kit, or the Life OS, into an Android and iOS project in one command: a Capacitor project that works offline from the app's own files, a Trusted Web Activity manifest for the quick Android path, and a store-readiness check. | `./securax os mobile-check vantage` |
| 🟢 [One lever a week](docs/securax/112-SET-AND-FORGET.md) | One calm nudge a week, aimed at the Wheel-of-Life area you rated lowest: the single set-and-forget change that moves it most, with its one-time steps and if-then plan, drawn from the environment catalogue and the behavioural and elite-sport research. One signal a week, where it helps you most; the opposite of a feed. It reads only the wheel you already scored, on your machine, and nothing leaves your box. | `./securax improve` |
| 🟢 [One idea a week](docs/securax/115-ONE-IDEA-A-WEEK.md) | One durable idea a week, aimed at a goal you actually set. Not news and not a feed: a bounded, curated, on-device library of high-leverage ideas (decision-making and leadership, security and AI-risk craft, mental models, money and financial independence), each paraphrased in plain words with its source named and one concrete action. It aims by your OKRs first (the lowest-progress goal whose theme it can match), then your weakest Wheel area, and never repeats an idea until its theme is exhausted. It reads only what is on your machine; nothing leaves your box. | `./securax insight` |
| 🟢 [SecuRAX app](docs/securax/14-GUIDING-MAP.md) | Your daily cockpit for life and work: goals, check-ins and plans. Works offline, no AI needed. It is also published with the product site, so it opens and installs on every device even with all your own machines off (doc 130). A hosted Command Center door finds whichever of your machines is up and opens it, so the front door needs no machine either (doc 131). | `./securax open` |
| 🟡 [Life OS Inbox](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Capture one line; then each note becomes an action with a next step and a date, or stays a note. Reviews turn findings into actions; Google Keep notes come in too. | `./securax open` |
| 🟡 [Life papers, read for you](docs/securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Your life workbooks and private documents (policies, statements, ID scans) are read on your own machine: every open issue becomes a dated Life OS action, the vital fifth first, with calendar alarms; a missing nominee, a lapsing policy or a password left in a sheet is found for you. | `./securax lifeos import workbook` |
| 🟡 [Scan a document with your phone](docs/securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Photograph a policy, bill or letter in the Life OS Inbox; the text is read on your own phone, with no upload and offline after the first scan, and dropped into the capture box to become a dated action or a note. | `./securax open` |
| 🟡 [Understands what it sees, and spots scams](docs/securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Whatever you scan or type is understood on your own device: it is classed (a bill, a policy, an ID, an appointment), its amount and due date are pulled out so the item arrives already dated, and anything that smells like a scam — an OTP request, a 'KYC blocked' message, a UPI collect-request — is flagged in plain words with the reasons. It learns from your taps, on the phone, and nothing you teach it ever leaves it. | `./securax open` |
| 🟢 [Your AI history](docs/securax/51-YOUR-AI-HISTORY.md) | Years of chats from Claude, ChatGPT, DeepSeek or Gemini as one private library you can search. | `./securax knowledge` |
| 🟡 [Password manager](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Your own password vault (Vaultwarden) for the Bitwarden apps on laptop and phone, encrypted on your device before it is stored. | `./securax start passwords` |
| 🟡 [Sign in to AWS, Google Cloud, Azure](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | One command per cloud, nothing to install: open the link on any device, sign in, and start building. | `./securax cloud login aws` |
| 🟡 [SecuRAX on every device](docs/securax/85-USE-SECURAX-ANYWHERE.md) | Your own address on any phone, tablet or computer: sign in with Google and everything is there, synced, with the laptop off. One command sets it up. | `./securax online setup` |
| 🟢 [Life systems, running for you](docs/securax/14-GUIDING-MAP.md) | Your written recipes for money, family, health, work, learning, fun and one big decision run themselves: facts are asked once (with a Local/Global switch), each system shows its cue, floor, rhythm and one-time steps, and the best next step sits in one open action. | `./securax open` |
| 🟡 [Calls journal](docs/specs/calls-journal.md) | Write a call in one line ("I expect a new client by 31 March") at 60, 70, 80 or 90% confidence. When its date comes, one tap says whether it happened, and the Plan tab shows how often you were right at each confidence. The idea comes from the predictions in the TELOS personal context file. It stays on your device. | `./securax open` |
| 🟢 [Money health, with a path for each finding](docs/securax/14-GUIDING-MAP.md) | One card on the Life OS Money tab reviews your policies, cash, debt, fund costs and asset mix in one look. Pure code on your own numbers finds thin life or health cover, policies that buy little cover for a large premium (such as a post-office endowment), overlapping health covers, idle cash, costly debt and regular-plan funds, and shows each finding's fixes, riskiest first, with the rupees a year freed and the cover gained. It never suggests surrendering a policy before new term cover is in force. Your mix is checked against a transparent glide path once a quarter, inside a 5/25 band, at most twice a year. Education, not advice; nothing leaves the device and no AI is called. | `./securax open` |
| 🟢 [Two-way Microsoft To Do](docs/securax/14-GUIDING-MAP.md) | Signed in to Microsoft, your open To Do items sit at the top of Today. Tick one here and it is done in To Do too; one finished in To Do leaves here on the next refresh. Any Inbox step can go to a To Do list called Life OS with one tap, so it shows in the To Do and Outlook you already open; the Life OS then keeps only its id, never a second copy. Changes wait on the device when offline and go when the network is back, never twice. Microsoft limits a browser app's sign-in to 24 hours, so it syncs while the app is open and asks you to sign in again in one calm line. | `./securax open` |
| 🟢 [OneNote notes in the Life OS](docs/securax/14-GUIDING-MAP.md) | Signed in to Microsoft, tap My OneNote notes in the Microsoft 365 card and pick one section once: its page titles and dates show with Open in OneNote, and a search box finds a title on the device. Read-only, and only titles, dates and links are read, never a page. Microsoft asks for the permission only the first time you open it. Some personal accounts are refused by OneNote: then one plain line says so and points to To Do. Offline, the last list shows with its age. Sticky Notes has no way in for any app, so keep quick notes in To Do. | `./securax open` |
| 🟢 [What to do first, and where your time went](docs/securax/14-GUIDING-MAP.md) | The Life OS sorts every open step it already holds (your Inbox, your foundations, goal and career dates, what is coming up, the vital IDs) into Do now, Schedule, Delegate and Drop or defer, by two written rules, so you sort nothing by hand. One tap acts: Done, Add to calendar, Ask someone (a ready message in the share sheet) or Defer, each with Undo; one tap moves a step to another box and it stays there. Time and energy shows how the last 7 days' recorded minutes split by area, deep work counted from your finished focus blocks, and your best hours for deep work once you have three energy check-ins. A new person sees a labelled example and one action. | `./securax open` |
| 🟢 [Life OS overview on a big screen](docs/securax/14-GUIDING-MAP.md) | On a laptop, a desktop or an iPad held sideways, the Life OS opens on one calm page of your whole life: a greeting over a dusk sky, your eight areas with their change since last month, today's next step and the daily three, your life score with a bar per area, the week, what is coming, net worth with its change since the year began, the way to financial independence, your goals and one row to capture a note, task, goal, spend or idea. Every figure comes from the screen that already owns it. The tabs move to a sidebar; a phone stays exactly as it was. | `./securax open` |
| 🟢 [Family Office and Legacy & Impact in the Life OS](docs/securax/14-GUIDING-MAP.md) | Wealth, tax and estate in one calm section on the Money tab: net worth and the way to financial independence from the same engines as the overview, this year's tax regime and the next tax date (India), and an estate checklist (a will, a guardian for the children, nominees, the home, one e-insurance account, a list of digital accounts) whose weakest item is the one thing to do, each with two or three fixes and their sources. On the Life map, Legacy & Impact records giving (with the 80G line in India), an optional giving plan, hours of help, a few planet habits and a private letter to the family that never leaves the phone; an Impact score comes from these alone. On a big screen, both are glass tiles on the overview. | `./securax open` |
| 🟢 [What's on your mind, in the Life OS](docs/securax/14-GUIDING-MAP.md) | Choose up to three things on your mind (first job or career, money safety, a home, your children, ageing parents, your health) and Today runs one of your own systems for it: the next step (ticked in the system itself), its daily habit or next review, and a weekly progress line; unless something is overdue or due. There is a weekly question, and a heavy-day view that shows just one step and a way to get help. More keeps your six most useful screens in front, from your choices and your own use, with pin, hide and why; all on your device, with no AI. | `./securax open` |
| 🟢 [Find work, in the Life OS](docs/securax/49-CAREER-COMPASS.md) | From a resume to a signed offer: your resume read once and checked, open jobs from employers' own public lists matched on your phone with the reasons shown, official government job pages one tap away, answers and the right photo size ready for any form, every application tracked, preparation for the next round, and an offer weighed for where you are now. You press Submit; nothing about you is sent. | `./securax open` |
| 🟢 [Beat the odds, in the Life OS](docs/securax/49-CAREER-COMPASS.md) | Two taps and one clear plan for a goal with heavy competition: engineering (IIT, NIT and state together), medicine, civil services (central and state), a tuition-free master's abroad, or work first. Each plan has a safety net, one step for this week and the lawful moves most people miss, from official figures; the newest official notices arrive daily. For a child, which sport to try now and next. All worked out on your device. | `./securax open` |
| 🟡 [Rest and sounds, in the Life OS](docs/specs/body-and-immersive-engine.md) | Rain, sea, a fan or a low hum to sleep or focus, with a timer, and a spoken body scan or a two-minute way to calm down. Made on your device: no other app, no video site, no network, no advert. | `./securax open` |
| 🟡 [Your own front door: one address, a passkey, nothing to install](docs/securax/140-YOUR-OWN-FRONT-DOOR.md) | A second way into your own machine beside the private network: your own web address, opened with your face, finger or device code. A lost device is shut out with one tap. It runs on your machine only until you choose to open it. | `./securax door try` |
| 🟢 [The Theatre: your own films, music, photos and books](docs/securax/139-THE-THEATRE.md) | Your own streaming app on your own machine: films with subtitles, chapters and your place kept, music without losses, photos full screen, and podcasts, audiobooks and books on a shelf, on every device of yours. No account, no advert, nobody counting. | `./securax media` |
| 🟢 [Scan papers: the camera finds the page and makes a clean PDF](docs/specs/phone-systems.md) | Point the camera at a page: it finds the edges, waits for a still hand, straightens the page, clears the shadows and goes on to the next. One PDF, to the size a form asks for. Nothing leaves the device. | `./securax open` |
| 🟡 [Share safely: a paper by a link that ends](docs/securax/140-YOUR-OWN-FRONT-DOOR.md) | Write across the copy who it is for, lock it on your device, and send a link that ends by date or by number of openings, with a code if you like. You see when it was opened and can take it back. Your own machine keeps only a locked file it cannot open. | `./securax door try` |

This list is generated from [`features.json`](features.json); the Command Center, the website and the docs home page show the same one.
<!-- features:end -->

<!-- readme:whats-new:start -->
## What's new

**On main, in the next release:**

- Govern marks now match on both your phone and your machine
- A second device asks for your data first, not your life story
- "This device isn't connected yet"
- A new device takes in a short life too
- All apps no longer crashes a phone
- A machine you added never looks gone
- Ask connects by itself
- A new tablet or phone gets your data with one tap

**Release 0.5.0 - 2026-12-27:**

- The estate repairs its own connections
- Your server appears on your phone by itself
- The Theatre
- Help after a cyber fraud
- Keys sealed at rest,
- A Life OS made calmer
- Your machines stay on your list
- What is folded away is now as finished as what you see first
- Nothing is guessed about you
- Works when things run short, uses what it is given

Everything, with details: [`CHANGELOG.md`](CHANGELOG.md).
<!-- readme:whats-new:end -->

---

> **SecuRAX** is the umbrella: one lifelong, **zero-investment-to-start**, vendor-agnostic,
> antifragile foundation that unifies AI security, AI-for-security (SecOps), a hybrid-AI brain,
> a life-OS, and governance/compliance — starting on one laptop and scaling to an MSSP, never
> rebuilt from scratch. This repository is **Pillar 1 (the AI Security Range)** and the home of
> the shared foundation.
>
> **Start here:** open [`portal/index.html`](portal/index.html) (the self-documenting command
> center — no install, just open it) and read the foundation in [`docs/securax/`](docs/securax/):
> [Overview](docs/securax/00-OVERVIEW.md) · [Principles](docs/securax/01-PRINCIPLES.md) ·
> [Architecture](docs/securax/02-ARCHITECTURE.md) ·
> [Capability Catalog](docs/securax/03-CAPABILITY-CATALOG.md) ·
<!-- readme:site:start -->
> 🌐 **Product site:** [securax.pages.dev](https://securax.pages.dev/) · 📘 **Documentation:** [securax.pages.dev/docs](https://securax.pages.dev/docs/) (source in `docs/`, built by `mkdocs.yml`). Every page is listed under [All documentation](#all-documentation) below.
<!-- readme:site:end -->
>
> **Deploy it in 3 steps:** [`DEPLOY.md`](DEPLOY.md) (install Docker → `git clone` → one command) · **Start using it:** [`GETTING-STARTED.md`](GETTING-STARTED.md) · **See it visually:** [the two-minute tour](https://rohan2pt0.github.io/ai-cloud-cyber-range/explainer/) (source `website/explainer/index.html`).

---

# SecuRAX Cyber Range (Pillar 1)

A multi-cloud, defence-in-depth **AI security cyber range** for hands-on mastery of secure-AI
engineering, **AI-for-security (Agentic SOC)**, adversarial ML / red teaming, AI-SPM
(CNAPP/CSPM/DSPM), guardrail/runtime security, and AI governance — built to show each of these
practices working end to end

Runs on a Powerful laptop by default (Ollama + Docker + kind), and bursts into
**AWS + GCP + Azure** free tiers under a hard **₹2,500/month** ceiling with automated
kill-switches. Everything is code, tested, and mapped to **NIST AI RMF, ISO/IEC 42001, CSA
AICM/MAESTRO, Google SAIF, OWASP LLM & Agentic Top 10, and MITRE ATLAS**.

## What it claims, and what it does not

Every capability SecuRAX claims has a written envelope (the conditions it holds under) and a proof: a test, or a journey that runs the
real estate in CI. `./securax fitness` fails if a proof goes missing ([`governance/claims.json`](governance/claims.json), [doc 55](docs/securax/55-ENGINEERING-STANDARD.md)).

It is a **single-host** estate for one person or a small team. It is not a Slack, not highly available, not multi-region, not
load-tested beyond its measured budgets, and not independently audited. The full "not claimed" list is in the same file.

## Quick start (laptop, zero cost)
```bash
./securax up        # one command: start the whole live estate + print URLs
./securax demo      # red-team scorecard + posture scan (no cloud needed)
# or step-by-step:
./local/scripts/bootstrap-laptop.sh          # gateway + router + db + smoke test
WITH_AI=1 ./local/scripts/bootstrap-laptop.sh # also pull local models + Llama Guard
./local/scripts/kind-up.sh                    # Kubernetes plane (Kyverno + NetPol + Falco)
python3 redteam/run_attacks.py --fail-under 0.9   # adversarial-ML scorecard
./local/scripts/teardown.sh                   # stop everything (costs nothing overnight)
```

## Architecture at a glance
Three tiers, by what each needs to run. Everything a person uses daily works with **every machine off**; the rest adds power
when a machine is up. Full map (low-level diagram, data flows, network, tech stack): [doc 138](docs/securax/138-ARCHITECTURE-MAP.md).

```mermaid
flowchart LR
  P["Phone / iPad / laptop"] --> T1
  subgraph T1["Tier 1 · static, works with every machine off"]
    LOS["Life OS"] & VAN["Vantage"] & DOOR["Command Center door"] & DOCS["Site + docs"]
  end
  LOS <-->|"sealed sync"| OD[("Your OneDrive")]
  DOOR -->|"finds a machine that is up"| T2
  subgraph T2["Tier 2 · light machine (laptop, mini PC, small VPS)"]
    HUB["Command Center hub"] --> GW["AI gateway (guardrails)"] --> LLM["Model router"]
    HUB --> SYNC["Estate sync"]
  end
  LLM --> T3
  LLM --> FREE["Free cloud models"]
  subgraph T3["Tier 3 · heavy (RAM/CPU)"]
    OLL["Local models"] & CHAT["Chat"] & PDOCS["Private docs"] & AUTO["Automation"]
  end
```

## What's inside
| Path | What it is | Why it matters |
|---|---|---|
| `apps/llm-gateway/` | OpenAI-compatible **guardrail gateway** (PEP): India-BFSI PII rails, injection/exfil/secret/canary detection, pluggable Llama Guard / Model Armor / Bedrock / Prompt Shields | secure-AI engineering, guardrails, privacy-by-design |
| `local/` | docker compose AI stack, kind cluster (audit on), **Kyverno + zero-trust NetPol + Falco/ATLAS**, bootstrap scripts | CKS, Kubernetes security, runtime detection |
| `infra/terraform/` | **AWS/GCP/Azure** modules, budget kill-switches, OIDC keyless CI, Model Armor / Content Safety | multi-cloud security architecture, FinOps-as-control |
| `policies/opa/` | conftest/OPA policies that **fail CI** on missing budgets, public buckets, disabled guardrails | policy-as-code, shift-left |
| `redteam/` | self-contained **attack suite**, promptfoo + garak configs, **AI-SPM scanner** (16 controls, CNAPP/CSPM/DSPM), **board-brief generator** | adversarial ML, AI-SPM, board-ready narratives |
| `ai-soc/` | **AI-SOC triage engine** (AI-for-security): correlate gateway+Falco+cloud telemetry → incidents, ATLAS+ATT&CK, guardrail-safe LLM summaries | agentic SecOps, autonomous detection, IR |
| `governance/` | **model registry**: inventory, risk tiers, approval gates, disallowed (shadow) models | model governance, ISO 42001, EU AI Act |
| `notebooks/` | Colab notebook: ASR with rails on/off, evasion, DPDP redaction | NIST AI 100-2, demos |
| `personal-rnd/` | **defensive** OPSEC / self-OSINT / LifeOS / FIRE tools (self-scoped) | privacy engineering, indirect-injection defence |
| `mcp/` | **MCP server** — let an AI assistant operate the estate (9 safe tools) | intelligent, hands-free control |
| `integrations/` | n8n workflows + Claude/Google/Microsoft connectivity | automation, API wiring |
| `docs/` | architecture, traceability, compliance crosswalk, cost controls, demo runbook | governance, the story you tell |
| `.github/workflows/` | DevSecOps: tests + red-team gate + SAST + secrets + SBOM + container/IaC scan | secure MLOps/LLMOps, CI/CD |

## Design principles
Secure-by-design · privacy-by-design · zero-trust · **fail-closed** · everything-as-code ·
**no single point of failure** (see `docs/architecture.md` §5).

## Documentation
- `docs/architecture.md` — reference architecture, control catalogue, resilience, threat model
- `docs/compliance-matrix.md` — NIST AI RMF / ISO 42001 / SAIF / CSA / OWASP / DPDP / RBI crosswalk
- `docs/cost-controls.md` — how it stays under ₹2,500/month
- `docs/demo-runbook.md` — a 15-minute guided walkthrough

<!-- readme:proofs:start -->
> **Proof, not claims:** 52 end-to-end journeys run the real estate (real containers, a real browser) on every merge and every night; pull requests run the ones their change can affect ([doc 68](docs/securax/68-CI-AT-AGENT-SCALE.md)).
<!-- readme:proofs:end -->

<!-- readme:docs:start -->
## All documentation

[SecuRAX — Overview](docs/securax/00-OVERVIEW.md) 🟢 · [SecuRAX — Design Principles](docs/securax/01-PRINCIPLES.md) 🟢 · [SecuRAX — Unified Architecture](docs/securax/02-ARCHITECTURE.md) 🟢 · [SecuRAX — Capability Catalog](docs/securax/03-CAPABILITY-CATALOG.md) 🟡 · [SecuRAX — Compliance & Standards Map](docs/securax/04-COMPLIANCE-MAP.md) 🟡 · [SecuRAX — Roadmap](docs/securax/05-ROADMAP.md) 🟡 · [Extending SecuRAX — how to plug in any future project](docs/securax/06-EXTENDING.md) 🟢 · [SecuRAX — Integrations & Connectivity](docs/securax/07-INTEGRATIONS.md) 🟡 · [SecuRAX — Operating Model](docs/securax/08-OPERATING-MODEL.md) 🟡 · [SecuRAX — Open-Core Model & Tiers](docs/securax/09-OPEN-CORE-TIERS.md) 🔴 · [SecuRAX — Full-Scale Mode (opt-in, turn-off-able)](docs/securax/10-FULL-STACK.md) 🟡 · [SecuRAX — Kaizen & Antifragility (the UPSC lens)](docs/securax/11-KAIZEN.md) 🟡 · [SecuRAX — Intelligent UX (the operator's lens: simple on top, disciplined underneath)](docs/securax/12-INTELLIGENT-UX.md) 🟡 · [SecuRAX — Global Intelligence (decide the community-proven way, before it commoditises)](docs/securax/13-GLOBAL-INTELLIGENCE.md) 🟢 · [The SecuRAX app (the life-OS cockpit)](docs/securax/14-GUIDING-MAP.md) 🟢 · [SecuRAX — Cost, models & never hitting a limit (the FinOps playbook)](docs/securax/15-COST-AND-MODELS.md) 🟢 · [SecuRAX — The agents army (stealth specialist advisors)](docs/securax/16-AGENTS.md) 🟡 · [SecuRAX — Enterprise Architecture alignment (the end-state blueprint)](docs/securax/17-ENTERPRISE-ARCHITECTURE.md) 🟡 · [SecuRAX — Future Financial Planner (sovereign, offline)](docs/securax/18-FINANCIAL-PLANNER.md) 🟢 · [Autonomous web research (the sovereign Manus / Clawbot)](docs/securax/19-AUTONOMOUS-RESEARCH.md) 🟡 · [Claude-subscription parity (the sovereign equivalents)](docs/securax/20-CLAUDE-PARITY.md) 🟡 · [Versioning & release policy](docs/securax/21-VERSIONING-AND-RELEASES.md) 🟡 · [Plugins & AI Providers](docs/securax/22-PLUGINS-AND-PROVIDERS.md) 🟢 · [Build SecuRAX without depending on Claude](docs/securax/23-BUILD-WITHOUT-CLAUDE.md) 🟡 · [Resilience & low-resource operation](docs/securax/24-RESILIENCE-AND-LOW-RESOURCE.md) 🟢 · [Fallbacks & elasticity — what happens when a piece is missing](docs/securax/25-FALLBACKS-AND-ELASTICITY.md) 🟢 · [Coverage check vs. the enterprise reference maps — and the 80/20 gaps](docs/securax/26-COVERAGE-AND-GAPS.md) 🟢 · [Incident runbook — what to do, in order](docs/securax/27-INCIDENT-RUNBOOK.md) 🟢 · [Status & traceability — every ask, what shipped, how it is proven, what is NOT done](docs/securax/28-STATUS-AND-TRACEABILITY.md) 🟢 · [Lifecycle — from a dormant seed to a multi-tenant forest (and back to sleep)](docs/securax/29-LIFECYCLE-SEED-TO-FOREST.md) 🟡 · [The purple-team loop — would anyone *know*?](docs/securax/30-PURPLE-TEAM-LOOP.md) 🟢 · [Supply-chain gate — `./securax vet`](docs/securax/31-SUPPLY-CHAIN-VET.md) 🟢 · [Powerful offline, sharp on a small machine — what we took from the most-starred repos, and what we measured](docs/securax/32-OFFLINE-AND-LOW-RESOURCE.md) 🟢 · [Fitness functions and game days — promises as numbers, resilience as rehearsal](docs/securax/33-FITNESS-AND-GAME-DAYS.md) 🟢 · [CCSP-aligned coverage (step 5)](docs/securax/34-CCSP-COVERAGE.md) 🟢 · [Regulatory gap assessment — RBI NBFC Directions 2026 and SEBI CSCRF](docs/securax/35-REGULATORY-GAP-ASSESSMENT.md) 🟡 · [Identity, incident clock, data residency](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md) 🟢 · [Cockpit, storage growth, patching, impact](docs/securax/37-COCKPIT-STORAGE-PATCHING.md) 🟢 · [Engineering practices, research cues, and the friction audit](docs/securax/38-ENGINEERING-PRACTICES-AND-RESEARCH.md) 🟡 · [Growing from one person to many: live sync, team chat, and the scale ladder](docs/securax/39-PEOPLE-SCALE-LIVE-SYNC-CHATOPS.md) 🟡 · [Encryption in transit: HTTPS everywhere, by name, from the browser to the edge](docs/securax/40-ENCRYPTION-IN-TRANSIT.md) 🟢 · [Quantum readiness: what is protected, what is not, and what to do first](docs/securax/41-QUANTUM-READINESS.md) 🟡 · [OpenCode Go and the OpenCode terminal agent](docs/securax/42-OPENCODE-GO-AND-THE-TERMINAL-AGENT.md) 🟢 · [Look inside third-party software before you trust it (REA, sandboxed)](docs/securax/43-INSPECT-THIRD-PARTY-SOFTWARE.md) 🟢 · [The admission gate (`forge`) and the self-healing sandbox](docs/securax/44-ADMISSION-GATE-AND-SELF-HEALING-SANDBOX.md) 🟢 · [`./securax autobench`: measure each build model before you trust it](docs/securax/45-AUTOBENCH-MEASURE-YOUR-BUILD-MODELS.md) 🟢 · [Certification path: the hardest offensive and AI certifications, on 30 hours a week and ₹5 lakh a year](docs/securax/46-CERTIFICATION-PATH.md) 🔴 · [Calm mode: less input, more insight (the SecuRAX app, reviewed as a user)](docs/securax/47-CALM-MODE-LESS-INPUT-MORE-INSIGHT.md) 🟢 · [The SecuRAX app, freeze-ready: a quarterly system you will actually run](docs/securax/48-GUIDING-MAP-FREEZE-READY.md) 🟢 · [Career compass: your next step, without betting the house](docs/securax/49-CAREER-COMPASS.md) 🟢 · [Reasoning budget: think less where it does not pay](docs/securax/50-REASONING-BUDGET.md) 🟡 · [Your AI history: years of chats as one library you own](docs/securax/51-YOUR-AI-HISTORY.md) 🟢 · [Automation that works on day one, and the SuperApp plan](docs/securax/52-AUTOMATION-PACK-AND-SUPERAPP-PLAN.md) 🟡 · [The Twin: a Claude-like assistant you own](docs/securax/53-THE-TWIN.md) 🟢 · [SecuRAX technical gist (for another engineer or AI assistant)](docs/securax/54-TECHNICAL-GIST.md) 🟢 · [The engineering standard: no claim without proof](docs/securax/55-ENGINEERING-STANDARD.md) 🟢 · [Pool your machines: what we took from RAMDeck, and what we did not](docs/securax/56-POOL-YOUR-MACHINES.md) 🟡 · [Compute, memory and storage: the smart way round the limits (global and Indian options)](docs/securax/57-COMPUTE-STRATEGY.md) 🟡 · [Phones over Tailscale, and a shell on the laptop from your phone](docs/securax/58-PHONES-AND-REMOTE-SHELL.md) 🟡 · [The end state, and how SecuRAX gets there](docs/securax/59-END-STATE-ARCHITECTURE.md) 🟡 · [Ship it on your-domain.example, and build SecuRAX with SecuRAX](docs/securax/60-SHIP-IT-AND-BUILD-WITH-SECURAX.md) 🟡 · [Run SecuRAX as a business, with a low profile](docs/securax/61-RUN-IT-AS-A-BUSINESS.md) 🟡 · [Strategy: what Cyera and the AI unicorns teach, and where SecuRAX can win](docs/securax/62-STRATEGY-LESSONS-FROM-CYERA-AND-AI-UNICORNS.md) 🟡 · [Engineering resilience audit: the backend fundamentals, checked against SecuRAX](docs/securax/63-ENGINEERING-RESILIENCE-AUDIT.md) 🟢 · [Success mantras: what the best organisations do, and where SecuRAX does it too](docs/securax/64-SUCCESS-MANTRAS.md) 🟢 · [Configuration, not code: nothing specific is hardwired](docs/securax/65-CONFIGURATION-NOT-CODE.md) 🟢 · [The BFSI control library, the navigator, and a dark cockpit](docs/securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md) 🟢 · [Risk register, the NSCS audit baseline and national CII guidance, all linked](docs/securax/67-RISK-REGISTER-NSCS-CII.md) 🟡 · [CI at agent scale: prove what changed, not everything, every time](docs/securax/68-CI-AT-AGENT-SCALE.md) 🟡 · [Human-in-command for AI, and what the October 2026 fintech signals mean for SecuRAX](docs/securax/69-HUMAN-IN-COMMAND-AND-FINTECH-SIGNALS.md) 🟢 · [What national strategies teach a personal estate (80/20)](docs/securax/70-LESSONS-FROM-NATIONAL-STRATEGIES.md) 🟢 · [What 26 national strategies agree on, and what SecuRAX does about it](docs/securax/71-WHAT-26-NATIONAL-STRATEGIES-AGREE-ON.md) 🟡 · [Sync and backup without the laptop](docs/securax/72-SYNC-AND-BACKUP-WITHOUT-THE-LAPTOP.md) 🟡 · [Finish setting up, and publish the site](docs/securax/73-FINISH-SETTING-UP-AND-PUBLISH-THE-SITE.md) 🟡 · [Pattern interrupt: in a heavy week, the Life OS subtracts](docs/securax/74-PATTERN-INTERRUPT.md) 🟢 · [Distribute, install, feedback: how SecuRAX reaches people and gets better](docs/securax/75-DISTRIBUTE-INSTALL-FEEDBACK.md) 🟡 · [Findings, repairs, restore, shortcuts: the best of four mature tools](docs/securax/76-FINDINGS-REPAIRS-RESTORE-SHORTCUTS.md) 🟢 · [OWASP and other global projects: what SecuRAX uses, what it adds now, what waits](docs/securax/77-OWASP-AND-GLOBAL-PROJECTS.md) 🟢 · [Crisis response kit: step in, collect properly, find what is wrong, report](docs/securax/78-CRISIS-RESPONSE-KIT.md) 🟡 · [Exercise range: live-fire cyber defence exercises](docs/securax/79-EXERCISE-RANGE.md) 🟡 · [Storage that grows with you: bounded by design, tiered, and run by itself](docs/securax/80-STORAGE-THAT-GROWS-WITH-YOU.md) 🟡 · [The range against the market, and how it teaches: MITRE frameworks, learning paths, players and badges](docs/securax/81-RANGE-VS-THE-MARKET-AND-LEARNING.md) 🟡 · [Go back to a working version, at any time: first restore, then diagnose](docs/securax/82-GO-BACK-TO-A-WORKING-VERSION.md) 🟢 · [Build with open models: leave the Claude Code subscription without losing the rigour](docs/securax/83-BUILD-WITH-OPEN-MODELS.md) 🟡 · [Crown jewels, the crisis plan, and the foundation for scale](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) 🟡 · [Use SecuRAX from any device, like a SaaS app](docs/securax/85-USE-SECURAX-ANYWHERE.md) 🟡 · [Many machines, one SecuRAX, and the road to a lakh users](docs/securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) 🟡 · [Security review before the freeze](docs/securax/87-SECURITY-REVIEW-BEFORE-FREEZE.md) 🟡 · [Ransomware and disaster recovery, proven before shipping](docs/securax/88-RANSOMWARE-AND-DISASTER-RECOVERY-PROVEN.md) 🟢 · [Accurate answers without prompt engineering](docs/securax/89-ACCURATE-ANSWERS-WITHOUT-PROMPT-ENGINEERING.md) 🟡 · [It works on whatever machine is on](docs/securax/90-WORKS-ON-WHATEVER-IS-ON.md) 🟢 · [Any machine can carry the estate, and the estate finds its own weak points](docs/securax/91-ANY-MACHINE-CAN-CARRY-THE-ESTATE.md) 🟡 · [The autopilot: the estate learns, drills and looks ahead by itself](docs/securax/92-THE-AUTOPILOT.md) 🟡 · [Progress you can see: the point of all of it](docs/securax/93-PROGRESS-YOU-CAN-SEE.md) 🟡 · [Govern: for decision makers](docs/securax/94-GOVERN.md) 🟡 · [One kit, many apps: Vantage, the CISO's operating system](docs/securax/95-OS-KIT-VANTAGE.md) 🟡 · [One platform, many products: how the estate pays its way](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) 🟡 · [Built for one, ready for many: the suite](docs/securax/97-BUILT-FOR-ONE-READY-FOR-MANY.md) 🟡 · [Leave Claude Code for good, and put the apps in the stores](docs/securax/98-SHIP-AND-STORE-APPS.md) 🟡 · [Names, not ports, and links that never break](docs/securax/99-NAMES-NOT-PORTS-AND-LINKS-THAT-NEVER-BREAK.md) 🟡

🟢 built · 🟡 partly built · 🔴 not built yet ([what the lights mean](docs/index.md#the-status-lights))
<!-- readme:docs:end -->
