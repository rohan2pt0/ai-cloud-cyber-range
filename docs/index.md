---
hide: [navigation, toc]
---

<div class="sx-docs-hero" markdown>
# Your own AI estate, on your own machine

It brings chat, a digital twin, a life cockpit, private documents and automation behind one guarded gateway, keeping your data local.

[Get started](get-started/quickstart.md){ .md-button .md-button--primary }
</div>

<!-- features:start -->
## Everything SecuRAX can do

### New in the estate

The latest additions, newest first (the Command Center marks each one New for 30 days):

- **2026-12-30** · [Your heart: a true heart that beats with yours](specs/your-heart.md): Two calm minutes before a hard talk, after a run or before sleep, with your own heart as the proof. `./securax open`
- **2026-12-30** · [Hands that save: learn CPR in one minute, on a cushion](specs/your-heart.md): Everyone at home knows what to do with their two hands when a heart stops. `./securax open`
- **2026-12-30** · [The morning news on your TV: only what matters](specs/morning-news.md): You know what matters in two minutes, and then you are done. `./securax news`
- **2026-12-29** · [Scan papers: the camera finds the page and makes a clean PDF](specs/phone-systems.md): A paper is ready to send in seconds, without a scanning app that keeps a copy of it. `./securax open`
- **2026-12-29** · [More PDF tools: Word, compress, reading scans, on your own machine](securax/140-YOUR-OWN-FRONT-DOOR.md): No bank paper or ID goes to a free PDF website again, and there is no monthly fee. `./securax door pdf NAME`

Each line names what it does, in plain words, and the one command that opens it. The light is the guide's status (what the lights mean is below).

**Practise and defend**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Incident playbooks](securax/123-INCIDENT-PLAYBOOKS.md) | Run an incident-response playbook as a live, ticked checklist. Pick a scenario (ransomware, data exfiltration, an exploited zero-day), start a run, and work the ordered steps through the NIST phases — triage, contain, eradicate, recover, report, learn — each step pointing at the estate's own command that does the work (the forensic kit, the regulator clock, the fix-by register, restore). It records who did what and when, will not let you close while a critical step is open, and ends by writing a blameless postmortem seeded with the run's timeline. A starting library for a BFSI SOC; add your own scenarios as data. | `./securax playbook list` |
| 🟢 [Crisis coordination](securax/125-CRISIS-COORDINATION.md) | Coordinate a multi-agency cyber crisis and hit every agency deadline. When a regulator, a sectoral CERT or the police send a requisition — each with a short deadline and each item needing a specific record from a specific team — open it from a ready template, and every item is already assigned to its owning team. Track what is done, pending and overdue against the clock, generate the response pack (a register plus a filled cover letter) to hand over, and keep the ready documents for the moments that stall a real response: a forensic-tool policy-exception form, a chain-of-custody form, a forensic-collection SOP and a duty roster. The templates are generic data — add your own agencies, items and documents. It takes the tedious coordination off you: one command stands the whole crisis up, another names the single most urgent action, the estate auto-prepares every item it can source itself and chases the owning teams for the rest from one node (no duplicate nudges, no single point of failure), and ready crisis-communication drafts keep every channel on the same message. AI drafts; anything that leaves the building stays behind a human approval. Pairs with the regulator clock (incident) and the response checklist (playbook). | `./securax crisis templates` |
| 🟢 [Crisis wargame](securax/126-CRISIS-WARGAME.md) | Rehearse the coordination of a cyber crisis as a timed tabletop, and score it. The hard part of a real crisis is not the attack but the coordination — the right action reaching the right team in time while deadlines collide, a key person is on leave and a second hit lands mid-response — and you cannot practise that from a document. A scenario is a timeline of injects (a thing that happens, owned by a team, with an expected action and an SLA); the clock starts, each inject fires on time, you respond in free text, and the estate scores whether the right action reached the right owner in time. It then writes an after-action report: the per-inject scores, the coordination gaps (what went unanswered, what was late, what was incomplete), and a specific, owned improvement action for each — which you can turn into standing lessons in one line. Worst-cases are built in by design: colliding agency deadlines, the one person who knows the system unreachable, a node that holds the clock going down. Scoring is deterministic (a keyword rubric against each inject's expected action plus timeliness against its SLA), so it runs the same offline and in CI; when a gateway is configured it also asks a model to grade the free text and to play the inject's sender under pressure, inheriting the gateway's rails and audit trail. The scenarios are generic data — add your own. Pairs with the real coordination (crisis) and the technical tabletop (continuity). | `./securax wargame list` |
| 🟢 [Threat hunting & post-crisis DFIR](securax/127-THREAT-HUNTING-DFIR.md) | After a cyber crisis the question is where the foothold is, how far it spread, and what was left to get back in. This drives Velociraptor — the Apache-2.0 endpoint engine — to collect and hunt, in two modes from the same packs: a single self-contained OFFLINE COLLECTOR with no server, the minimal mode that fits a DevSecOps pipeline or one suspect host; and a fleet of server + clients at mass scale for many teams. It ships NO proprietary forensic binary: the manifest declares each tool (Velociraptor, System Informer, and — gated behind a recorded EULA acceptance — KAPE, FTK Imager, Autoruns, Resource Hacker) with its licence, whether it may be redistributed, its official source and a pinned hash, and fetches it on use or from your internal mirror; KAPE-style triage uses Velociraptor's open Windows.KapeFiles.Targets, so there is no Kroll licensing exposure. A hunt pack (data, one per scenario — ransomware aftermath, payment-fraud persistence, lateral-movement / data-breach sweep, service outage, insider misuse, supply-chain compromise, quick triage) names the artifacts to collect, deterministic rules that score the collected output into prioritised findings, and turns those findings into an ordered, approve-gated remediation plan (only the actions whose findings fired, most-supported first; an AI agent drafts the narrative order through the gateway when one is up), which hunt report captures to feed the crisis pack and the lessons. The estate auto-prepares the matching hunt when a crisis is open (from one node, no duplicate nudges, no single point of failure), an AI agent drafts a second-opinion triage through the governed gateway when one is up, and every action that TOUCHES an endpoint — isolate a host, capture memory, rotate credentials, remove persistence — stays behind ./securax approve: a single-use, time-boxed, audited human yes. Pairs with crisis (coordination), incident (the clock) and respond (the evidence kit). | `./securax hunt packs` |
| 🟡 [Help after a cyber fraud](securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Free public pages for a person in trouble: money stolen online, or a bank account frozen because of someone else's fraud. Each shows the official steps with real dates, writes ready letters to the bank, the police and the Reserve Bank ombudsman, and says what not to do. English, Hindi and Marathi. Nothing a person types leaves the page. | `./securax site` |
| 🟡 [Cyber range](securax/79-EXERCISE-RANGE.md) | Practise defending real-looking systems against a live red team, with scoring, judging and MITRE ATT&CK, D3FEND and ATLAS learning paths. | `./securax exercise` |
| 🟡 [Crisis response kit](securax/78-CRISIS-RESPONSE-KIT.md) | Step into an incident: collect evidence properly, find what is wrong, and draft the reports. | `./securax respond` |
| 🟢 [Purple-team loop](securax/30-PURPLE-TEAM-LOOP.md) | Attack your own AI channel, check that the attack was detected, and keep the evidence. | `./securax purple` |
| 🟢 [Adversary ledger](securax/30-PURPLE-TEAM-LOOP.md) | Turn every bounty or red-team finding into a purple probe, a lesson and a drill, and prove it stayed closed. | `./securax adversary` |
| 🟢 [Check software before you trust it](securax/43-INSPECT-THIRD-PARTY-SOFTWARE.md) | Look inside a third-party package or file, in a sandbox, and see what a new version can do that the old one could not. | `./securax inspect` |
| 🟢 [Threats in the news, rehearsed](securax/13-GLOBAL-INTELLIGENCE.md) | Open-source intelligence for your own life: security newsrooms and news searches are read daily, matched to a curated library of threats that target people (honeytrap, digital arrest, a cloned voice, SIM swap, fake investment groups and more), and ranked by how often each is in the news and how much harm it does. The top one sits in the Life OS with its signs and drills; news can rank a threat but never write a drill. | `./securax intel threats` |

**Comply and govern**

| | What it does | How to open it |
|---|---|---|
| 🟡 [Readiness for any regulation](securax/106-WHO-SECURAX-IS-FOR.md) | Where your organisation stands on any regulation SecuRAX maps (RBI NBFC directions 2026, SEBI CSCRF, UK CAF, NIST AI 600-1 and more): only your chapter's or category's requirements, each marked with evidence, owner and date; the vital few gaps; VA, PT, IS audit and CISO-to-Board dates; a board pack and an auditor's sheet, kept on your machine. | `./securax readiness demo` |
| 🟢 [BFSI control matrix](securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md) | Every Indian BFSI cyber obligation as one matrix: what applies to you, what is proven, and what to close next. Works with no file from you. | `./securax go` |
| 🟢 [Regulator incident clock](securax/36-IDENTITY-INCIDENT-RESIDENCY.md) | Every applicable regulator's reporting deadline for an incident, counting down, with the drafts ready. | `./securax incident` |
| 🟡 [Regulatory gap maps](securax/35-REGULATORY-GAP-ASSESSMENT.md) | Requirement-by-requirement maps (RBI, SEBI CSCRF, NIST AI 600-1, post-quantum and more) with the evidence for each, checked on every change. | `./securax comply` |
| 🟡 [Risk register](securax/67-RISK-REGISTER-NSCS-CII.md) | Your risks with owners and dates, linked to the controls that treat them, with an overdue lamp. | `./securax risks` |
| 🟢 [Cockpit](securax/37-COCKPIT-STORAGE-PATCHING.md) | One page: what is at risk, what to do next, and the trends. Lamps light only when something needs you. | `./securax cockpit` |
| 🟡 [Govern (for decision makers)](securax/94-GOVERN.md) | Where the organisation stands on governance, people, process and technology; the minimum basic and the highest possible; for each gap the 5W1H and an indicative budget; the team you need; a one-page Board report; and a pack of ready policies, SOPs, registers and an executive deck. | `./securax govern` |
| 🟡 [Vantage (the CISO's operating system)](securax/95-OS-KIT-VANTAGE.md) | A phone-first app for a CISO or security executive: what needs you today, leadership rituals, the review rhythm, top risks, decisions, exceptions, tools and their value, stakeholders, team, KPIs and KRIs, playbooks and visible progress. Built from the same kit as the Life OS; a new app for any role is one file. | `./securax os` |

**Use AI safely**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Human-in-command tool approvals](securax/124-TOOL-APPROVALS.md) | When an AI agent asks to take a consequential action — move money, send a wire, email out — the gateway does not just block it: it holds the exact call for a human. `./securax approvals` or the Command Center lists what is waiting, one call at a time, with `Approve once` and `Refuse`; `./securax approve <id>` grants a single-use, ten-minute approval scoped to that exact tool and arguments, and only then does the agent's next identical call go through. `./securax refuse <id>` or `Refuse` removes the call so it can never run. A different argument, a second attempt, or an expired grant is blocked again, and three blocked calls in a row stop the agent and ask for a person. Grants, refusals and expiries are written to the tamper-evident audit chain. The dangerous tools (shell, delete, drop) stay denied outright. | `./securax approvals` |
| 🟢 [Saved prompts](securax/122-CATCHUP-AND-PROMPTS.md) | Reusable, parametrised prompts you can call by name — a daily stand-up, a decision aid, a board-ready threat brief, a plain-English rewrite — with {date}, {owner} and the words you type filled in automatically. Ask any advisor with one: `./securax ask <agent> --prompt NAME`. Kept generic and private (no personal or employer data in the repository); add your own. | `./securax ask productivity --prompt standup` |
| 🟢 [AI security gateway](securax/36-IDENTITY-INCIDENT-RESIDENCY.md) | Every AI call is checked: personal data masked, prompt injection blocked, data kept in India when it must be, and every call logged. | `./securax doctor` |
| 🟢 [Private chat](securax/53-THE-TWIN.md) | A ChatGPT-style assistant that runs through the gateway, with a private local model when the data must not leave. | `./securax open` |
| 🟡 [Accurate answers without prompt engineering](securax/89-ACCURATE-ANSWERS-WITHOUT-PROMPT-ENGINEERING.md) | Every question reaches the AI with today's date and the rules a careful expert would write: never make things up, say "I don't know", flag what may have changed, show the working. A weak model says so, and a weekly check catches an AI that starts to guess. | `./securax ai honesty` |
| 🟡 [Build with open models](securax/83-BUILD-WITH-OPEN-MODELS.md) | Write and fix code with strong open models through the gateway, so your ability to change the estate need not rest on a single AI subscription. Turn it on by adding its CI key; ./securax ai share shows whether it is carrying real work yet. | `./securax opencode` |
| 🟡 [Ship without Claude Code](securax/98-SHIP-AND-STORE-APPS.md) | The pull-request loop, run by SecuRAX itself: open the PR from the repository's template, watch CI, and when it goes red, gather the failing logs into a brief and let autobuild fix it, one push a round. When everything is green and mergeable, merge and reset the branch. A routine runs it unattended on the always-on machine. | `./securax ship check` |

**Keep it running**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Growth map](securax/128-GROWTH-MAP-AMOEBA.md) | The estate is built to start as an amoeba — the simplest living thing that helps today, one person, no server, offline — and carry the DNA to become an enterprise organism, with the dormant rail already built into each capability so it can grow when conditions call for it. This is where you see and steer that growth. It reads the estate's own conditions locally (how many nodes are live, whether a model gateway, a fleet server, an internal tool mirror or more than one team is present, and stress signals like load or a lost node) and, for each capability, shows the stage it is in, whether conditions now favour the next stage, and the exact rail to pull — ransomware hunting that is an offline collector today and a governed fleet when there are endpoints and teams; a crisis that is one responder today and per-team owners with SLA timers when there are teams and nodes; a gateway that is a local model today and a metered multi-tenant service when the organisation scales. The safe, in-box steps the estate can grow by itself; anything that provisions infrastructure, costs money or touches endpoints is proposed for your approval, never done silently. Nature is the architect: the organism grows only as conditions warrant, and falls back to the amoeba form under stress so no scaled-up part is ever a single point of failure. The growth map is data (governance/evolution.json); fitness evolution-declared makes every enterprise-capable feature ship its rail. | `./securax evolve` |
| 🟡 [The one next step](securax/93-PROGRESS-YOU-CAN-SEE.md) | Lost or unsure? One command reads where you are and tells you the single next thing to do, in plain words — no list, no jargon. | `./securax next` |
| 🟢 [Prove every command works](securax/117-SELFTEST.md) | One command checks the whole command surface with no side effects: every command is wired (never 'unknown command'), the code behind each one loads (a syntax error, bad import or missing file is caught), and the read-only ones actually run without throwing. It runs on every change in CI, so a command that stops working fails the build before it ever reaches you. | `./securax selftest` |
| 🟡 [Build it from a browser, on your own models](securax/119-STUDIO.md) | VS Code with the Cline AI coding agent, in your browser, pointed at your own gateway - so you can build on the estate from a GUI (edit files, run commands, git, MCP connectors) without a terminal and without a paid Claude subscription. One opt-in command; it is never part of the core start, so it can never affect your running estate. Reached by name at the Command Center's /studio/ path. | `./securax studio` |
| 🟡 [Venture (is it paying its way?)](securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Break-even, payback and unit economics for the business built on the estate, counting your time as a cost: log hours, spend and revenue, set your plan, and get a structured prompt that makes an AI stress-test it. | `./securax venture` |
| 🟡 [Payment hub](securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Every way money comes in and goes out, at home and abroad, on one private page: what you keep of a price on each payment route after its fees, monthly budgets, bills and renewals with their dates, and one next step. It shares one ledger with Venture, and it moves no money and holds no card or key. | `./securax pay` |
| 🟡 [Translation engine](securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) | Any public text (an article, a post, a page, subtitles) into many languages in one command: written natively, checked by code so no number, link or name is lost, checked again by a second model for meaning, and read back in English. A doubtful one is marked, never hidden. Text with a phone number, an e-mail address or an identity number is never sent. | `./securax translate languages` |
| 🟢 [The estate map](securax/113-THE-ESTATE-MAP.md) | An interactive picture of the whole AI estate, generated from its own declarations: every component is a node coloured by what it is for, every shared platform service is a hub, and an edge joins a component to each service it is built on. Hover, click for detail, filter or search. One self-contained HTML file, online or off. | `./securax map` |
| 🟡 [The suite (built for one, ready for many)](securax/97-BUILT-FOR-ONE-READY-FOR-MANY.md) | Every component is declared with the edition it starts in and the shared platform services it uses, so one person's tool can later serve an organisation of any size. Shows how ready each edition is to sell, what blocks it, and writes an honest datasheet per edition. | `./securax suite` |
| 🟡 [Names, not ports, and links that never break](securax/99-NAMES-NOT-PORTS-AND-LINKS-THAT-NEVER-BREAK.md) | Every part of the estate at a name over HTTPS (hub, chat, docs, flows ...), asked once with a one-click move of the Life OS data; the site and docs on GitHub Pages until your own domain is proven live, then on it with one command; every build fails on a broken link. | `./securax site` |
| 🟢 [Go back to a working version](securax/82-GO-BACK-TO-A-WORKING-VERSION.md) | Something broke? One command takes you back to the last version that worked; your edits and data are kept. | `./securax rollback` |
| 🟡 [Encrypted backups](securax/72-SYNC-AND-BACKUP-WITHOUT-THE-LAPTOP.md) | Backups that are encrypted, copied off the laptop, and proved to restore every quarter. | `./securax protect` |
| 🟡 [Storage that runs itself](securax/80-STORAGE-THAT-GROWS-WITH-YOU.md) | Every source of growth has a limit; clean-ups run every six hours, and your phone hears only when space is still short. | `./securax storage` |
| 🟢 [What broke, and why](securax/27-INCIDENT-RUNBOOK.md) | Names the service that stopped and the reason, in plain words, with the fix. | `./securax why` |
| 🟡 [Crown jewels and risk](securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | What SecuRAX cannot lose, how exposed each one is today, and the one thing to do next, worst first. It re-scores itself every run. | `./securax jewels` |
| 🟢 [Set it once, then forget it](securax/112-SET-AND-FORGET.md) | Instead of telling you what to do, SecuRAX changes the setting once so the good path is the default and the harmful one takes effort: phone grey and quiet at night, autopay on every bill, pay-yourself-first on salary day, the costliest debt attacked first, a daily walk and a keystone habit anchored and alarmed. Twelve struggles mapped to the Wheel of Life, each one obvious change with its one-time steps, an if-then plan and a start-small floor — the elite-sport levers made structural. | `./securax environment` |
| 🟡 [Crisis and continuity plan](securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Every crisis written down before it happens: how long it may stop you, how much it may lose, the steps, and safe drills that prove it. | `./securax continuity` |
| 🟢 [Ransomware-proof backups and recovery drills](securax/88-RANSOMWARE-AND-DISASTER-RECOVERY-PROVEN.md) | Every backup first checks that your data is still readable. If ransomware got there first, the copy is quarantined, nothing clean is deleted and you are alerted. `restore latest` picks the newest clean copy, a restore twin proves it opens, and tabletop exercises test the plan. | `./securax continuity tabletop ransomware` |
| 🟡 [Many machines, one SecuRAX](securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) | Run it on the laptop, a VPS, a Mac mini or any cloud at once: every machine holds the same data, and any one of them can stop. Each machine is an extra, never a dependency: with every other one off, this one carries on by itself (doc 90). | `./securax nodes` |
| 🟡 [The estate finds its own weak points](securax/91-ANY-MACHINE-CAN-CARRY-THE-ESTATE.md) | Every combination of your machines being off is checked: what still works, what slows down, what stops, and the fix for each single point of failure. A new weak point is pushed to your phone. | `./securax resilience` |
| 🟢 [The heartbeat](securax/142-THE-HEARTBEAT.md) | Every minute each part of the estate checks that the next one answers, the way your phone asks. A part that hangs is restarted; what that does not cure is told to you once, with the likely reason. | `./securax heartbeat` |
| 🟢 [The watchman outside](securax/142-THE-HEARTBEAT.md) | A small program that lives away from your server hears from it every two minutes. After ten minutes of silence it sends your phone one message. It cannot read your data, change the message or reach your server. | `./securax watchman` |
| 🟡 [A lost machine comes back](securax/131-NO-SINGLE-POINT-OF-FAILURE.md) | One command on a new machine brings your data back from the locked copy kept elsewhere, with two of your three emergency codes. A machine is wiped and rebuilt this way as a rehearsal, and timed. | `./securax rebuild` |
| 🟡 [The autopilot](securax/92-THE-AUTOPILOT.md) | The estate learns from its own failures (a postmortem draft and an alert, escalated when one keeps coming back), drills itself every night where it most needs it, and warns days before disk space, backups or the AI allowance run out. | `./securax autopilot` |
| 🟡 [Stable and beta versions](securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) | Keep the version you rely on (stable) while a new one is tried (beta), on its own address; switching is safe and never goes back. | `./securax channel` |

**Your own tools**

| | What it does | How to open it |
|---|---|---|
| 🟢 [Catch me up](securax/122-CATCHUP-AND-PROMPTS.md) | One short brief of what needs YOU right now, from your own estate: the things to act on today (an overdue finding, an overdue risk treatment, a failing routine, a red cockpit reading), your one next step, and your Life OS rhythm. A model summarises it through the gateway when one is up (so it inherits the rails, the allowance and the audit trail); with no gateway it shows the same facts plainly. The 'act today' list is the ground truth and is always shown, so a summary can never hide a real overdue item. | `./securax catchup` |
| 🟡 [Your progress](securax/93-PROGRESS-YOU-CAN-SEE.md) | Is SecuRAX making you better off? Your Life OS rhythm, what made the estate stronger this month, and the one next step, on your phone every Sunday — and a 'had your back' card on the Life OS home that shows, up front, what the estate quietly did for you this week (a safe encrypted copy, a healthy estate, failures turned into fixes), real events only. | `./securax progress` |
| 🟡 [Apps for Android and iOS](securax/98-SHIP-AND-STORE-APPS.md) | Turn any app built from the kit, or the Life OS, into an Android and iOS project in one command: a Capacitor project that works offline from the app's own files, a Trusted Web Activity manifest for the quick Android path, and a store-readiness check. | `./securax os mobile-check vantage` |
| 🟢 [One lever a week](securax/112-SET-AND-FORGET.md) | One calm nudge a week, aimed at the Wheel-of-Life area you rated lowest: the single set-and-forget change that moves it most, with its one-time steps and if-then plan, drawn from the environment catalogue and the behavioural and elite-sport research. One signal a week, where it helps you most; the opposite of a feed. It reads only the wheel you already scored, on your machine, and nothing leaves your box. | `./securax improve` |
| 🟢 [One idea a week](securax/115-ONE-IDEA-A-WEEK.md) | One durable idea a week, aimed at a goal you actually set. Not news and not a feed: a bounded, curated, on-device library of high-leverage ideas (decision-making and leadership, security and AI-risk craft, mental models, money and financial independence), each paraphrased in plain words with its source named and one concrete action. It aims by your OKRs first (the lowest-progress goal whose theme it can match), then your weakest Wheel area, and never repeats an idea until its theme is exhausted. It reads only what is on your machine; nothing leaves your box. | `./securax insight` |
| 🟢 [SecuRAX app](securax/14-GUIDING-MAP.md) | Your daily cockpit for life and work: goals, check-ins and plans. Works offline, no AI needed. It is also published with the product site, so it opens and installs on every device even with all your own machines off (doc 130). A hosted Command Center door finds whichever of your machines is up and opens it, so the front door needs no machine either (doc 131). | `./securax open` |
| 🟡 [Life OS Inbox](securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Capture one line; then each note becomes an action with a next step and a date, or stays a note. Reviews turn findings into actions; Google Keep notes come in too. | `./securax open` |
| 🟡 [Life papers, read for you](securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Your life workbooks and private documents (policies, statements, ID scans) are read on your own machine: every open issue becomes a dated Life OS action, the vital fifth first, with calendar alarms; a missing nominee, a lapsing policy or a password left in a sheet is found for you. | `./securax lifeos import workbook` |
| 🟡 [Scan a document with your phone](securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Photograph a policy, bill or letter in the Life OS Inbox; the text is read on your own phone, with no upload and offline after the first scan, and dropped into the capture box to become a dated action or a note. | `./securax open` |
| 🟡 [Understands what it sees, and spots scams](securax/104-LIFE-PAPERS-READ-FOR-YOU.md) | Whatever you scan or type is understood on your own device: it is classed (a bill, a policy, an ID, an appointment), its amount and due date are pulled out so the item arrives already dated, and anything that smells like a scam — an OTP request, a 'KYC blocked' message, a UPI collect-request — is flagged in plain words with the reasons. It learns from your taps, on the phone, and nothing you teach it ever leaves it. | `./securax open` |
| 🟢 [Your AI history](securax/51-YOUR-AI-HISTORY.md) | Years of chats from Claude, ChatGPT, DeepSeek or Gemini as one private library you can search. | `./securax knowledge` |
| 🟡 [Password manager](securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | Your own password vault (Vaultwarden) for the Bitwarden apps on laptop and phone, encrypted on your device before it is stored. | `./securax start passwords` |
| 🟡 [Sign in to AWS, Google Cloud, Azure](securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) | One command per cloud, nothing to install: open the link on any device, sign in, and start building. | `./securax cloud login aws` |
| 🟡 [SecuRAX on every device](securax/85-USE-SECURAX-ANYWHERE.md) | Your own address on any phone, tablet or computer: sign in with Google and everything is there, synced, with the laptop off. One command sets it up. | `./securax online setup` |
| 🟢 [Life systems, running for you](securax/14-GUIDING-MAP.md) | Your written recipes for money, family, health, work, learning, fun and one big decision run themselves: facts are asked once (with a Local/Global switch), each system shows its cue, floor, rhythm and one-time steps, and the best next step sits in one open action. | `./securax open` |
| 🟡 [Calls journal](specs/calls-journal.md) | Write a call in one line ("I expect a new client by 31 March") at 60, 70, 80 or 90% confidence. When its date comes, one tap says whether it happened, and the Plan tab shows how often you were right at each confidence. The idea comes from the predictions in the TELOS personal context file. It stays on your device. | `./securax open` |
| 🟢 [Money health, with a path for each finding](securax/14-GUIDING-MAP.md) | One card on the Life OS Money tab reviews your policies, cash, debt, fund costs and asset mix in one look. Pure code on your own numbers finds thin life or health cover, policies that buy little cover for a large premium (such as a post-office endowment), overlapping health covers, idle cash, costly debt and regular-plan funds, and shows each finding's fixes, riskiest first, with the rupees a year freed and the cover gained. It never suggests surrendering a policy before new term cover is in force. Your mix is checked against a transparent glide path once a quarter, inside a 5/25 band, at most twice a year. Education, not advice; nothing leaves the device and no AI is called. | `./securax open` |
| 🟢 [Two-way Microsoft To Do](securax/14-GUIDING-MAP.md) | Signed in to Microsoft, your open To Do items sit at the top of Today. Tick one here and it is done in To Do too; one finished in To Do leaves here on the next refresh. Any Inbox step can go to a To Do list called Life OS with one tap, so it shows in the To Do and Outlook you already open; the Life OS then keeps only its id, never a second copy. Changes wait on the device when offline and go when the network is back, never twice. Microsoft limits a browser app's sign-in to 24 hours, so it syncs while the app is open and asks you to sign in again in one calm line. | `./securax open` |
| 🟢 [OneNote notes in the Life OS](securax/14-GUIDING-MAP.md) | Signed in to Microsoft, tap My OneNote notes in the Microsoft 365 card and pick one section once: its page titles and dates show with Open in OneNote, and a search box finds a title on the device. Read-only, and only titles, dates and links are read, never a page. Microsoft asks for the permission only the first time you open it. Some personal accounts are refused by OneNote: then one plain line says so and points to To Do. Offline, the last list shows with its age. Sticky Notes has no way in for any app, so keep quick notes in To Do. | `./securax open` |
| 🟢 [What to do first, and where your time went](securax/14-GUIDING-MAP.md) | The Life OS sorts every open step it already holds (your Inbox, your foundations, goal and career dates, what is coming up, the vital IDs) into Do now, Schedule, Delegate and Drop or defer, by two written rules, so you sort nothing by hand. One tap acts: Done, Add to calendar, Ask someone (a ready message in the share sheet) or Defer, each with Undo; one tap moves a step to another box and it stays there. Time and energy shows how the last 7 days' recorded minutes split by area, deep work counted from your finished focus blocks, and your best hours for deep work once you have three energy check-ins. A new person sees a labelled example and one action. | `./securax open` |
| 🟢 [Life OS overview on a big screen](securax/14-GUIDING-MAP.md) | On a laptop, a desktop or an iPad held sideways, the Life OS opens on one calm page of your whole life: a greeting over a dusk sky, your eight areas with their change since last month, today's next step and the daily three, your life score with a bar per area, the week, what is coming, net worth with its change since the year began, the way to financial independence, your goals and one row to capture a note, task, goal, spend or idea. Every figure comes from the screen that already owns it. The tabs move to a sidebar; a phone stays exactly as it was. | `./securax open` |
| 🟢 [Family Office and Legacy & Impact in the Life OS](securax/14-GUIDING-MAP.md) | Wealth, tax and estate in one calm section on the Money tab: net worth and the way to financial independence from the same engines as the overview, this year's tax regime and the next tax date (India), and an estate checklist (a will, a guardian for the children, nominees, the home, one e-insurance account, a list of digital accounts) whose weakest item is the one thing to do, each with two or three fixes and their sources. On the Life map, Legacy & Impact records giving (with the 80G line in India), an optional giving plan, hours of help, a few planet habits and a private letter to the family that never leaves the phone; an Impact score comes from these alone. On a big screen, both are glass tiles on the overview. | `./securax open` |
| 🟢 [What's on your mind, in the Life OS](securax/14-GUIDING-MAP.md) | Choose up to three things on your mind (first job or career, money safety, a home, your children, ageing parents, your health) and Today runs one of your own systems for it: the next step (ticked in the system itself), its daily habit or next review, and a weekly progress line; unless something is overdue or due. There is a weekly question, and a heavy-day view that shows just one step and a way to get help. More keeps your six most useful screens in front, from your choices and your own use, with pin, hide and why; all on your device, with no AI. | `./securax open` |
| 🟢 [Find work, in the Life OS](securax/49-CAREER-COMPASS.md) | From a resume to a signed offer: your resume read once and checked, open jobs from employers' own public lists matched on your phone with the reasons shown, official government job pages one tap away, answers and the right photo size ready for any form, every application tracked, preparation for the next round, and an offer weighed for where you are now. You press Submit; nothing about you is sent. | `./securax open` |
| 🟢 [Beat the odds, in the Life OS](securax/49-CAREER-COMPASS.md) | Two taps and one clear plan for a goal with heavy competition: engineering (IIT, NIT and state together), medicine, civil services (central and state), a tuition-free master's abroad, or work first. Each plan has a safety net, one step for this week and the lawful moves most people miss, from official figures; the newest official notices arrive daily. For a child, which sport to try now and next. All worked out on your device. | `./securax open` |
| 🟡 [Rest and sounds, in the Life OS](specs/body-and-immersive-engine.md) | Rain, sea, a fan or a low hum to sleep or focus, with a timer, and a spoken body scan or a two-minute way to calm down. Made on your device: no other app, no video site, no network, no advert. | `./securax open` |
| 🟡 [Your own front door: one address, a passkey, nothing to install](securax/140-YOUR-OWN-FRONT-DOOR.md) | A second way into your own machine beside the private network: your own web address, opened with your face, finger or device code. A lost device is shut out with one tap. It runs on your machine only until you choose to open it. | `./securax door try` |
| 🟢 [The Theatre: your own films, music, photos and books](securax/139-THE-THEATRE.md) | Your own streaming app on your own machine: films with subtitles, chapters and your place kept, music without losses, photos full screen, and podcasts, audiobooks and books on a shelf, on every device of yours. No account, no advert, nobody counting. | `./securax media` |
| 🟢 [Scan papers: the camera finds the page and makes a clean PDF](specs/phone-systems.md) | Point the camera at a page: it finds the edges, waits for a still hand, straightens the page, clears the shadows and goes on to the next. One PDF, to the size a form asks for. Nothing leaves the device. | `./securax open` |
| 🟡 [More PDF tools: Word, compress, reading scans, on your own machine](securax/140-YOUR-OWN-FRONT-DOOR.md) | Over a hundred PDF tools at an address of your own: Word to PDF and back, make smaller to a set size, read a scan in English, Hindi and Marathi, repair, page numbers. Each one runs in your browser; no paper is sent, not even to your own machine. | `./securax door pdf NAME` |
| 🟢 [My emergency page: every code you must keep, and does it work](specs/phone-systems.md) | One page that knows which recovery codes exist, where you keep each, and when you last proved it by typing it back from your copy. It prints for your papers and never holds a code. | `./securax open` |
| 🟢 [Presence: how you look, speak, write and carry yourself](specs/presence.md) | What officers and leaders are taught and most people never are: care, clothes, the first minute, voice, listening, diplomatic replies, posture, letters, speaking to a room and table manners. One skill at a time, two minutes a day, in the order of evidence, with each study named. It opens once nothing vital is missing in your foundations, or for a big day that is near. | `./securax open` |
| 🟢 [Face the room: a hard meeting before the real one](specs/presence.md) | Three real-looking people sit round a table, look at you and ask, in voices of their own, what a board asks the morning after a breach. Who they are, where they sit and which room it is change every time, and you choose the cast: a boardroom or a design studio. You answer aloud; they nod, lose patience and break in. After each answer you get one thing to change and what a strong answer holds. On an Android phone they can sit at your own table. Your voice is only measured, on the device: nothing is recorded or sent. | `./securax open` |
| 🟢 [Your council, the hard talk, and you at eighty](specs/presence.md) | Real-looking people who hear you and answer aloud. Your council: a sceptic, the numbers and someone on your side argue about your real decision, with sums done by code and only the money lines you switch on, and leave you a lean, the best case against it, one fact to find out and a step you can undo. The hard talk: say it here first, to a boss, a relative or a doctor who softens or hardens with how you say it. You, at eighty: ten quiet minutes with an older you. They think on your own machine's AI and speak with its own voice; without it the same meetings run in written words with voices that ship with the app. | `./securax open` |
| 🟢 [The atelier: dress someone in your own colours and cloth](specs/presence.md) | A real-looking person walks into a lit studio, and what they wear changes under your finger: ten palettes from nature and craft or any colour, seven cloths from linen to metal thread, nine patterns, or a photograph of your own fabric. Surprise me puts a whole look together by a stylist's rules, they walk it for you to music made on the device, and the picture is kept with its colours by number. The photograph never leaves the device. | `./securax open` |
| 🟡 [Your heart: a true heart that beats with yours](specs/your-heart.md) | Rest a fingertip on the phone's camera and an anatomically true heart takes up your own beat, the music takes its pace, and two minutes of slow breath follow, six breaths a minute. Then you meet your heart again and see what changed, said honestly. The picture becomes one colour on the device and is forgotten. No camera? Tap along with your pulse. | `./securax open` |
| 🟡 [Hands that save: learn CPR in one minute, on a cushion](specs/your-heart.md) | Lay the phone on a firm cushion under a towel and push to the music. It feels each push, says faster, slower or exactly this, and a see-through body on the phone or the TV shows your pushes carry the blood to the brain, and what a pause does. In a real emergency: the number to call first, the five steps, and the beat. The pace is the 2025 guidelines'. | `./securax open` |
| 🟡 [The living globe: the earth this minute, on your TV](specs/living-globe.md) | The real earth as it is now: day and night, yesterday's clouds from NASA, the lights of 64,000 towns, today's earthquakes and the space station where it truly is. Fly to any of 162,000 towns and villages, down to the hills and fields, and learn when the station next crosses that sky. On a TV, scan the code and your phone becomes the wand. Ask for the day in a minute, and someone stands before the turning earth and tells it aloud, with music: the hour, where the sun is rising, who is asleep, whether the ground moved, the station and the moon. In English, or in Hindi or Marathi with an Indian teller. | `./securax open` |
| 🟡 [The morning news on your TV: only what matters](specs/morning-news.md) | At most five stories, told aloud by a person before the turning earth, which flies to each place. A story counts when the teachers of India's civil service exams picked it, or two newsrooms report it: Vajiram & Ravi, ForumIAS, Insights, The Hindu, The Indian Express and the BBC. Your own machine chooses by counting who agrees, and writes each one anew in two sentences: what happened, and why it matters. Any telling with a number or a name nobody reported is thrown away. The sources stand on the screen, the full stories on your phone. Keep the TV once, and it greets you with the news each morning without a code. | `./securax news` |
| 🟡 [Share safely: a paper by a link that ends](securax/140-YOUR-OWN-FRONT-DOOR.md) | Write across the copy who it is for, lock it on your device, and send a link that ends by date or by number of openings, with a code if you like. You see when it was opened and can take it back. Your own machine keeps only a locked file it cannot open. | `./securax door try` |
<!-- features:end -->

<div class="grid cards" markdown>

-   :material-rocket-launch: **Get started**

    ---

    Install, start, and get a real chat answer in about 30 minutes on Windows (WSL), macOS or Linux.

    [:octicons-arrow-right-24: Quickstart](get-started/quickstart.md)

-   :material-cellphone-link: **Phones and tablets**

    ---

    One private address for the app, Ask, sync and Chat over Tailscale, plus a secure shell from your phone.

    [:octicons-arrow-right-24: Phones and remote shell](securax/58-PHONES-AND-REMOTE-SHELL.md)

-   :material-robot-happy: **The Twin**

    ---

    A Claude-like assistant that remembers you, searches the web and reads your handbooks, with a private mode
    that stays local.

    [:octicons-arrow-right-24: The Twin](securax/53-THE-TWIN.md)

-   :material-map-marker-path: **Where it is going**

    ---

    The enterprise end state, with a light on every box and the build order from easy to hard.

    [:octicons-arrow-right-24: End-state map](securax/59-END-STATE-ARCHITECTURE.md)

-   :material-shield-lock: **Security and compliance**

    ---

    Guardrails, data residency (India), encryption, supply-chain vetting, and maps to RBI, SEBI CSCRF and NIST AI 600-1.

    [:octicons-arrow-right-24: Capability catalog](securax/03-CAPABILITY-CATALOG.md)

-   :material-console: **Command reference**

    ---

    Every `./securax` command, generated from the CLI itself, so it never drifts.

    [:octicons-arrow-right-24: Commands](reference/cli.md)

-   :material-lifebuoy: **Troubleshooting**

    ---

    Symptom, cause, fix. Built from real installs.

    [:octicons-arrow-right-24: Troubleshooting](troubleshooting.md)

</div>

## The status lights

Every page starts with a light, so you always know whether you are reading about something real:

| Light | Means | Proof |
|---|---|---|
| 🟢 **Built** | works today | an automated test or a sandbox journey that runs the real estate in CI |
| 🟡 **Partly built** | some of it works, or it works but is not yet proven end to end | the page says which part |
| 🔴 **Not built yet** | a design, a plan, or a deliberate non-goal | – |

The lights come from one file, `docs/status.yml`, and CI fails if a page and that file disagree. The
[end-state map](securax/59-END-STATE-ARCHITECTURE.md) gives a light to every box of the enterprise architecture SecuRAX
is heading for, with the order to build them in, from easy to hard.

## How the docs are organised

| Section | Use it when you want to… |
|---|---|
| **Get started** | install and use SecuRAX day to day |
| **How-to guides** | do one task: add a provider, import your AI history, set up alerts |
| **Apps** | learn the SecuRAX app, financial planner, career compass and cockpit |
| **Concepts** | understand why it is built this way: architecture, cost, resilience, the engineering standard |
| **Security and compliance** | review controls, evidence and regulatory mappings |
| **Reference** | look up commands, the technical gist, status, roadmap and changelog |

!!! note "What SecuRAX does not claim"
    No high availability, no multi-region, no independent audit or certification yet. See the
    [engineering standard](securax/55-ENGINEERING-STANDARD.md#4-what-securax-does-not-claim).
