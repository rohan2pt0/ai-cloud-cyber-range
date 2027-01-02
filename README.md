# SecuRAX — Robust · Adaptive · eXcellence-driven

[![License: FSL-1.1-MIT](https://img.shields.io/badge/License-FSL--1.1--MIT-blue.svg)](LICENSING.md)
[![CI](https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/workflows/devsecops.yml/badge.svg)](https://github.com/rohan2pt0/ai-cloud-cyber-range/actions/workflows/devsecops.yml)
<!-- readme:badge:start -->
[![Version](https://img.shields.io/badge/version-0.5.0-blue)](CHANGELOG.md)
<!-- readme:badge:end -->
![AI red-team defence](https://img.shields.io/badge/red--team%20defence-100%25%2F0%20FP-blue)
![Cost to start](https://img.shields.io/badge/cost%20to%20start-%E2%82%B90-success)
![Frameworks](https://img.shields.io/badge/mapped%20to-NIST%20%7C%20ISO%20%7C%20RBI%20FREE--AI%20%7C%20DPDP-informational)

**Practise defending AI and cloud systems, on your own machine, at no cost.** Attack an AI system, watch the attack get caught, run the
incident to its end, and keep the evidence a regulator would ask for.

## Pick one door

There are three things here. Each works without the other two, so take one and ignore the rest.

| You want to | Start with | What you need |
|---|---|---|
| **Practise an incident** | [Incident playbooks](docs/securax/123-INCIDENT-PLAYBOOKS.md), [crisis coordination](docs/securax/125-CRISIS-COORDINATION.md), [crisis wargame](docs/securax/126-CRISIS-WARGAME.md) | Nothing to install: read them here. Docker to run the live [cyber range](docs/securax/79-EXERCISE-RANGE.md) |
| **Show a regulator where you stand** | [Control matrix](docs/securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md), [gap maps](docs/securax/35-REGULATORY-GAP-ASSESSMENT.md) for RBI, SEBI, NIST and more | Python 3 |
| **Run your own life from one app** | [The Life OS](docs/securax/14-GUIDING-MAP.md): money, health, goals, family | A browser. Your data stays on your device |

**Why a health book sits beside a cyber range:** the Life OS is the real, private data the security side has to protect. It shares the
same gateway, sign-in and tests. It lives in its own folder (`guiding-map/`), and the range never needs it.

## Run it

```bash
./securax go --plan      # what it would set up; changes nothing
./securax go --minimal   # only start it, on this machine; nothing runs in the background
./securax go             # the same, and asks once before schedules, updates and phone access
```

You need Docker. On Windows, double-click **`START-HERE-Windows.bat`**. Step by step: [`GETTING-STARTED.md`](GETTING-STARTED.md).

**Before you trust it:**

- Nothing is set to run in the background until you say yes. Undo the schedules: `./securax routines uninstall`. Stop everything: `./securax down`.
- It answers on this machine only. Your phone reaches it only through your own Tailscale network, if you have one and said yes.
- Each release is signed. Install with `bash install.sh --stable` and the signature is checked before anything runs.
- Something wrong? `./securax why` says what broke and the one fix. Stop all AI at once: `./securax ai stop all --reason "..."`

<!-- features:start -->
## What is in it

- **Practise and defend** (11, 8 of them finished): [Incident playbooks](docs/securax/123-INCIDENT-PLAYBOOKS.md), [Crisis coordination](docs/securax/125-CRISIS-COORDINATION.md), [Crisis wargame](docs/securax/126-CRISIS-WARGAME.md)
- **Comply and govern** (9, 4 of them finished): [BFSI control matrix](docs/securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md), [Regulator incident clock](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md), [Cockpit](docs/securax/37-COCKPIT-STORAGE-PATCHING.md)
- **Use AI safely** (7, 4 of them finished): [Human-in-command tool approvals](docs/securax/124-TOOL-APPROVALS.md), [Saved prompts](docs/securax/122-CATCHUP-AND-PROMPTS.md), [AI security gateway](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md)
- **Keep it running** (25, 9 of them finished): [Growth map](docs/securax/128-GROWTH-MAP-AMOEBA.md), [Prove every command works](docs/securax/117-SELFTEST.md), [The estate map](docs/securax/113-THE-ESTATE-MAP.md)
- **Your own tools** (44, 26 of them finished): [Catch me up](docs/securax/122-CATCHUP-AND-PROMPTS.md), [One lever a week](docs/securax/112-SET-AND-FORGET.md), [One idea a week](docs/securax/115-ONE-IDEA-A-WEEK.md)

**New in the estate:** [My health book](docs/securax/14-GUIDING-MAP.md), [Lessons of the 100 largest companies, in the order a life is built](docs/securax/108-HOW-GIANTS-ROSE-AND-FELL.md), [The trainer watches, counts and corrects](docs/securax/14-GUIDING-MAP.md).

Every feature, with the command that opens it: [the full list](docs/index.md) (made from [`features.json`](features.json)).
<!-- features:end -->

## What it does not claim

SecuRAX is young, and kept by one maintainer. It is for one person or a small team on one machine. It is not highly available, not
load-tested beyond its measured budgets, and **not independently audited**. What it does claim has a proof that runs on every change:
[`governance/claims.json`](governance/claims.json).

<!-- readme:proofs:start -->
> **Proof, not claims:** 52 end-to-end journeys run the real estate (real containers, a real browser) on every merge and every night; pull requests run the ones their change can affect ([doc 68](docs/securax/68-CI-AT-AGENT-SCALE.md)).
<!-- readme:proofs:end -->

<!-- readme:whats-new:start -->
## What's new

**On main, in the next release:**

- Life OS Follow along: one tap changes the trainer between the man and the woman during a workout, and the count goes on from the same second
- Govern marks now match on both your phone and your machine
- A second device asks for your data first, not your life story

**Release 0.5.0 - 2026-12-27:**

- The estate repairs its own connections
- Your server appears on your phone by itself
- The Theatre

Everything, with details: [`CHANGELOG.md`](CHANGELOG.md).
<!-- readme:whats-new:end -->

## Find your way around

<!-- readme:site:start -->
> 🌐 **Product site:** [securax.pages.dev](https://securax.pages.dev/) · 📱 **Try the Life OS, nothing to install:** [securax.pages.dev/app](https://securax.pages.dev/app/) · 📘 **Documentation:** [securax.pages.dev/docs](https://securax.pages.dev/docs/) (source in `docs/`, built by `mkdocs.yml`). Every page is listed at the end.
<!-- readme:site:end -->

<details>
<summary>How the parts fit together</summary>

Everything a person uses daily works with every machine off; the rest adds power when a machine is up. Full map:
[doc 138](docs/securax/138-ARCHITECTURE-MAP.md).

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

</details>

<details>
<summary>What each folder holds</summary>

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

</details>

<!-- readme:docs:start -->
<details>
<summary>Every page, by name</summary>

[SecuRAX — Overview](docs/securax/00-OVERVIEW.md) 🟢 · [SecuRAX — Design Principles](docs/securax/01-PRINCIPLES.md) 🟢 · [SecuRAX — Unified Architecture](docs/securax/02-ARCHITECTURE.md) 🟢 · [SecuRAX — Capability Catalog](docs/securax/03-CAPABILITY-CATALOG.md) 🟡 · [SecuRAX — Compliance & Standards Map](docs/securax/04-COMPLIANCE-MAP.md) 🟡 · [SecuRAX — Roadmap](docs/securax/05-ROADMAP.md) 🟡 · [Extending SecuRAX — how to plug in any future project](docs/securax/06-EXTENDING.md) 🟢 · [SecuRAX — Integrations & Connectivity](docs/securax/07-INTEGRATIONS.md) 🟡 · [SecuRAX — Operating Model](docs/securax/08-OPERATING-MODEL.md) 🟡 · [SecuRAX — Open-Core Model & Tiers](docs/securax/09-OPEN-CORE-TIERS.md) 🔴 · [SecuRAX — Full-Scale Mode (opt-in, turn-off-able)](docs/securax/10-FULL-STACK.md) 🟡 · [SecuRAX — Kaizen & Antifragility (the UPSC lens)](docs/securax/11-KAIZEN.md) 🟡 · [SecuRAX — Intelligent UX (the operator's lens: simple on top, disciplined underneath)](docs/securax/12-INTELLIGENT-UX.md) 🟡 · [SecuRAX — Global Intelligence (decide the community-proven way, before it commoditises)](docs/securax/13-GLOBAL-INTELLIGENCE.md) 🟢 · [The SecuRAX app (the life-OS cockpit)](docs/securax/14-GUIDING-MAP.md) 🟢 · [SecuRAX — Cost, models & never hitting a limit (the FinOps playbook)](docs/securax/15-COST-AND-MODELS.md) 🟢 · [SecuRAX — The agents army (stealth specialist advisors)](docs/securax/16-AGENTS.md) 🟡 · [SecuRAX — Enterprise Architecture alignment (the end-state blueprint)](docs/securax/17-ENTERPRISE-ARCHITECTURE.md) 🟡 · [SecuRAX — Future Financial Planner (sovereign, offline)](docs/securax/18-FINANCIAL-PLANNER.md) 🟢 · [Autonomous web research (the sovereign Manus / Clawbot)](docs/securax/19-AUTONOMOUS-RESEARCH.md) 🟡 · [Claude-subscription parity (the sovereign equivalents)](docs/securax/20-CLAUDE-PARITY.md) 🟡 · [Versioning & release policy](docs/securax/21-VERSIONING-AND-RELEASES.md) 🟡 · [Plugins & AI Providers](docs/securax/22-PLUGINS-AND-PROVIDERS.md) 🟢 · [Build SecuRAX without depending on Claude](docs/securax/23-BUILD-WITHOUT-CLAUDE.md) 🟡 · [Resilience & low-resource operation](docs/securax/24-RESILIENCE-AND-LOW-RESOURCE.md) 🟢 · [Fallbacks & elasticity — what happens when a piece is missing](docs/securax/25-FALLBACKS-AND-ELASTICITY.md) 🟢 · [Coverage check vs. the enterprise reference maps — and the 80/20 gaps](docs/securax/26-COVERAGE-AND-GAPS.md) 🟢 · [Incident runbook — what to do, in order](docs/securax/27-INCIDENT-RUNBOOK.md) 🟢 · [Status & traceability — every ask, what shipped, how it is proven, what is NOT done](docs/securax/28-STATUS-AND-TRACEABILITY.md) 🟢 · [Lifecycle — from a dormant seed to a multi-tenant forest (and back to sleep)](docs/securax/29-LIFECYCLE-SEED-TO-FOREST.md) 🟡 · [The purple-team loop — would anyone *know*?](docs/securax/30-PURPLE-TEAM-LOOP.md) 🟢 · [Supply-chain gate — `./securax vet`](docs/securax/31-SUPPLY-CHAIN-VET.md) 🟢 · [Powerful offline, sharp on a small machine — what we took from the most-starred repos, and what we measured](docs/securax/32-OFFLINE-AND-LOW-RESOURCE.md) 🟢 · [Fitness functions and game days — promises as numbers, resilience as rehearsal](docs/securax/33-FITNESS-AND-GAME-DAYS.md) 🟢 · [CCSP-aligned coverage (step 5)](docs/securax/34-CCSP-COVERAGE.md) 🟢 · [Regulatory gap assessment — RBI NBFC Directions 2026 and SEBI CSCRF](docs/securax/35-REGULATORY-GAP-ASSESSMENT.md) 🟡 · [Identity, incident clock, data residency](docs/securax/36-IDENTITY-INCIDENT-RESIDENCY.md) 🟢 · [Cockpit, storage growth, patching, impact](docs/securax/37-COCKPIT-STORAGE-PATCHING.md) 🟢 · [Engineering practices, research cues, and the friction audit](docs/securax/38-ENGINEERING-PRACTICES-AND-RESEARCH.md) 🟡 · [Growing from one person to many: live sync, team chat, and the scale ladder](docs/securax/39-PEOPLE-SCALE-LIVE-SYNC-CHATOPS.md) 🟡 · [Encryption in transit: HTTPS everywhere, by name, from the browser to the edge](docs/securax/40-ENCRYPTION-IN-TRANSIT.md) 🟢 · [Quantum readiness: what is protected, what is not, and what to do first](docs/securax/41-QUANTUM-READINESS.md) 🟡 · [OpenCode Go and the OpenCode terminal agent](docs/securax/42-OPENCODE-GO-AND-THE-TERMINAL-AGENT.md) 🟢 · [Look inside third-party software before you trust it (REA, sandboxed)](docs/securax/43-INSPECT-THIRD-PARTY-SOFTWARE.md) 🟢 · [The admission gate (`forge`) and the self-healing sandbox](docs/securax/44-ADMISSION-GATE-AND-SELF-HEALING-SANDBOX.md) 🟢 · [`./securax autobench`: measure each build model before you trust it](docs/securax/45-AUTOBENCH-MEASURE-YOUR-BUILD-MODELS.md) 🟢 · [Certification path: the hardest offensive and AI certifications, on 30 hours a week and ₹5 lakh a year](docs/securax/46-CERTIFICATION-PATH.md) 🔴 · [Calm mode: less input, more insight (the SecuRAX app, reviewed as a user)](docs/securax/47-CALM-MODE-LESS-INPUT-MORE-INSIGHT.md) 🟢 · [The SecuRAX app, freeze-ready: a quarterly system you will actually run](docs/securax/48-GUIDING-MAP-FREEZE-READY.md) 🟢 · [Career compass: your next step, without betting the house](docs/securax/49-CAREER-COMPASS.md) 🟢 · [Reasoning budget: think less where it does not pay](docs/securax/50-REASONING-BUDGET.md) 🟡 · [Your AI history: years of chats as one library you own](docs/securax/51-YOUR-AI-HISTORY.md) 🟢 · [Automation that works on day one, and the SuperApp plan](docs/securax/52-AUTOMATION-PACK-AND-SUPERAPP-PLAN.md) 🟡 · [The Twin: a Claude-like assistant you own](docs/securax/53-THE-TWIN.md) 🟢 · [SecuRAX technical gist (for another engineer or AI assistant)](docs/securax/54-TECHNICAL-GIST.md) 🟢 · [The engineering standard: no claim without proof](docs/securax/55-ENGINEERING-STANDARD.md) 🟢 · [Pool your machines: what we took from RAMDeck, and what we did not](docs/securax/56-POOL-YOUR-MACHINES.md) 🟡 · [Compute, memory and storage: the smart way round the limits (global and Indian options)](docs/securax/57-COMPUTE-STRATEGY.md) 🟡 · [Phones over Tailscale, and a shell on the laptop from your phone](docs/securax/58-PHONES-AND-REMOTE-SHELL.md) 🟡 · [The end state, and how SecuRAX gets there](docs/securax/59-END-STATE-ARCHITECTURE.md) 🟡 · [Ship it on your-domain.example, and build SecuRAX with SecuRAX](docs/securax/60-SHIP-IT-AND-BUILD-WITH-SECURAX.md) 🟡 · [Run SecuRAX as a business, with a low profile](docs/securax/61-RUN-IT-AS-A-BUSINESS.md) 🟡 · [Strategy: what Cyera and the AI unicorns teach, and where SecuRAX can win](docs/securax/62-STRATEGY-LESSONS-FROM-CYERA-AND-AI-UNICORNS.md) 🟡 · [Engineering resilience audit: the backend fundamentals, checked against SecuRAX](docs/securax/63-ENGINEERING-RESILIENCE-AUDIT.md) 🟢 · [Success mantras: what the best organisations do, and where SecuRAX does it too](docs/securax/64-SUCCESS-MANTRAS.md) 🟢 · [Configuration, not code: nothing specific is hardwired](docs/securax/65-CONFIGURATION-NOT-CODE.md) 🟢 · [The BFSI control library, the navigator, and a dark cockpit](docs/securax/66-BFSI-CONTROL-LIBRARY-AND-NAVIGATOR.md) 🟢 · [Risk register, the NSCS audit baseline and national CII guidance, all linked](docs/securax/67-RISK-REGISTER-NSCS-CII.md) 🟡 · [CI at agent scale: prove what changed, not everything, every time](docs/securax/68-CI-AT-AGENT-SCALE.md) 🟡 · [Human-in-command for AI, and what the October 2026 fintech signals mean for SecuRAX](docs/securax/69-HUMAN-IN-COMMAND-AND-FINTECH-SIGNALS.md) 🟢 · [What national strategies teach a personal estate (80/20)](docs/securax/70-LESSONS-FROM-NATIONAL-STRATEGIES.md) 🟢 · [What 26 national strategies agree on, and what SecuRAX does about it](docs/securax/71-WHAT-26-NATIONAL-STRATEGIES-AGREE-ON.md) 🟡 · [Sync and backup without the laptop](docs/securax/72-SYNC-AND-BACKUP-WITHOUT-THE-LAPTOP.md) 🟡 · [Finish setting up, and publish the site](docs/securax/73-FINISH-SETTING-UP-AND-PUBLISH-THE-SITE.md) 🟡 · [Pattern interrupt: in a heavy week, the Life OS subtracts](docs/securax/74-PATTERN-INTERRUPT.md) 🟢 · [Distribute, install, feedback: how SecuRAX reaches people and gets better](docs/securax/75-DISTRIBUTE-INSTALL-FEEDBACK.md) 🟡 · [Findings, repairs, restore, shortcuts: the best of four mature tools](docs/securax/76-FINDINGS-REPAIRS-RESTORE-SHORTCUTS.md) 🟢 · [OWASP and other global projects: what SecuRAX uses, what it adds now, what waits](docs/securax/77-OWASP-AND-GLOBAL-PROJECTS.md) 🟢 · [Crisis response kit: step in, collect properly, find what is wrong, report](docs/securax/78-CRISIS-RESPONSE-KIT.md) 🟡 · [Exercise range: live-fire cyber defence exercises](docs/securax/79-EXERCISE-RANGE.md) 🟡 · [Storage that grows with you: bounded by design, tiered, and run by itself](docs/securax/80-STORAGE-THAT-GROWS-WITH-YOU.md) 🟡 · [The range against the market, and how it teaches: MITRE frameworks, learning paths, players and badges](docs/securax/81-RANGE-VS-THE-MARKET-AND-LEARNING.md) 🟡 · [Go back to a working version, at any time: first restore, then diagnose](docs/securax/82-GO-BACK-TO-A-WORKING-VERSION.md) 🟢 · [Build with open models: leave the Claude Code subscription without losing the rigour](docs/securax/83-BUILD-WITH-OPEN-MODELS.md) 🟡 · [Crown jewels, the crisis plan, and the foundation for scale](docs/securax/84-CROWN-JEWELS-CONTINUITY-AND-FOUNDATION.md) 🟡 · [Use SecuRAX from any device, like a SaaS app](docs/securax/85-USE-SECURAX-ANYWHERE.md) 🟡 · [Many machines, one SecuRAX, and the road to a lakh users](docs/securax/86-MANY-NODES-AND-THE-ROAD-TO-SCALE.md) 🟡 · [Security review before the freeze](docs/securax/87-SECURITY-REVIEW-BEFORE-FREEZE.md) 🟡 · [Ransomware and disaster recovery, proven before shipping](docs/securax/88-RANSOMWARE-AND-DISASTER-RECOVERY-PROVEN.md) 🟢 · [Accurate answers without prompt engineering](docs/securax/89-ACCURATE-ANSWERS-WITHOUT-PROMPT-ENGINEERING.md) 🟡 · [It works on whatever machine is on](docs/securax/90-WORKS-ON-WHATEVER-IS-ON.md) 🟢 · [Any machine can carry the estate, and the estate finds its own weak points](docs/securax/91-ANY-MACHINE-CAN-CARRY-THE-ESTATE.md) 🟡 · [The autopilot: the estate learns, drills and looks ahead by itself](docs/securax/92-THE-AUTOPILOT.md) 🟡 · [Progress you can see: the point of all of it](docs/securax/93-PROGRESS-YOU-CAN-SEE.md) 🟡 · [Govern: for decision makers](docs/securax/94-GOVERN.md) 🟡 · [One kit, many apps: Vantage, the CISO's operating system](docs/securax/95-OS-KIT-VANTAGE.md) 🟡 · [One platform, many products: how the estate pays its way](docs/securax/96-ONE-PLATFORM-MANY-PRODUCTS.md) 🟡 · [Built for one, ready for many: the suite](docs/securax/97-BUILT-FOR-ONE-READY-FOR-MANY.md) 🟡 · [Leave Claude Code for good, and put the apps in the stores](docs/securax/98-SHIP-AND-STORE-APPS.md) 🟡 · [Names, not ports, and links that never break](docs/securax/99-NAMES-NOT-PORTS-AND-LINKS-THAT-NEVER-BREAK.md) 🟡

🟢 built · 🟡 partly built · 🔴 not built yet ([what the lights mean](docs/index.md#the-status-lights))

</details>
<!-- readme:docs:end -->

Security report: [`SECURITY.md`](SECURITY.md) · Contribute: [`CONTRIBUTING.md`](CONTRIBUTING.md) · Licence: [`LICENSING.md`](LICENSING.md)
