# 138 · Architecture map: what SecuRAX is made of, where it runs, how data moves

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** The architecture map (2026-12-03): high and low level design, data flows, network, tech stack, trust boundaries computed from the threat models, deployment by scenario and where personal data lives. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

One page to see the whole estate: the high-level picture, the parts inside each layer, how data flows, the network,
and the tech stack. Drawn from the code as it is on 2026-12-03 (`local/compose/docker-compose.yml`,
`local/compose/guiding-map.conf`, `tools/pwa_publish.py`, `governance/identity.json`, `governance/threat-models.json`).
The diagrams are Mermaid, so GitHub and the docs site draw them; they are text, so a change is reviewed like code.

**Read this first: three tiers, by what each needs to run.**

| Tier | Runs on | Works when every machine is off? | What lives here |
|---|---|---|---|
| **1. Static** | GitHub Pages (and a second static host), cached on each device | **Yes** | Life OS, Vantage, the Command Center door, the product site and docs |
| **2. Light estate** | Any small machine (laptop, a mini PC, a small VPS) | No | Command Center hub, AI gateway, model router, estate sync, logs |
| **3. Heavy estate** | A machine with real RAM and CPU (8 GB+), or cloud model keys | No | Local models (Ollama), Chat (Open WebUI), private documents (AnythingLLM), automation (n8n), Studio |

The rule (`amoeba`, no single point of failure): everything a person needs every day sits in tier 1 and keeps working with
no machine at all; tiers 2 and 3 add power when a machine is up, and say plainly when it is not.

## 1. High-level diagram

**Risk colours in every diagram (section 10 has the detail):** red, thick edge = **critical** (a single point of failure, or a
gap that puts every person's data at risk); amber = **high**; blue, dashed = **medium**. A tag such as `⚠ R1` names the row in
section 10. Unmarked parts have no open finding above medium.

```mermaid
flowchart LR
  subgraph Person["The person's devices"]
    P1["Phone / iPad / laptop browser"]
  end

  subgraph T1["Tier 1 · static, works with every machine off"]
    GH["GitHub Pages + second static host<br/>⚠ R1 code integrity · R2 shared origin · R8 one host live"]
    LOS["Life OS PWA<br/>(guiding-map, offline-first)"]
    VAN["Vantage PWA<br/>(CISO edition of the kit)"]
    DOOR["Command Center door<br/>(finds a machine that is up)"]
    SITE["Product site + docs<br/>(MkDocs)"]
  end

  subgraph CLOUD["The person's own accounts"]
    OD["OneDrive (encrypted sync, Microsoft sign-in)<br/>⚠ R6 weakest boundary"]
    GD["Google Drive app folder<br/>(planned sync mailbox)"]
  end

  subgraph T2["Tier 2 · light estate (a laptop, mini PC or VPS)"]
    HUB["Command Center hub<br/>(nginx :8088)<br/>⚠ R5 one machine"]
    GW["AI gateway<br/>(FastAPI :8080, guardrails)<br/>⚠ R3 dependencies"]
    LLM["LiteLLM model router"]
    SYNC["Estate sync :8089"]
    PG[("Postgres<br/>(isolated, unused today)")]
    OBS["Loki + Grafana + Trivy"]
  end

  subgraph T3["Tier 3 · heavy (RAM/CPU or cloud keys)"]
    OLL["Ollama (local models)"]
    OWUI["Chat: Open WebUI"]
    ALLM["Private docs: AnythingLLM"]
    N8N["Automation: n8n"]
  end

  subgraph EXT["Outside services"]
    FREE["Free model providers<br/>(Gemini, Groq, OpenRouter, NVIDIA)"]
    CF["Cloudflare tunnel + Access"]
    TS["Tailscale private network"]
    GHA["GitHub Actions (CI, builds, snapshots)<br/>⚠ R1 no required check · R4 no builder"]
  end

  P1 --> GH --> LOS & VAN & DOOR & SITE
  LOS <-->|"sealed per-key changes"| OD
  LOS -. planned .-> GD
  DOOR -->|"probe /ping"| HUB
  P1 -->|"Tailscale or Cloudflare"| HUB
  HUB --> GW --> LLM --> OLL
  LLM --> FREE
  HUB --> SYNC --> LOS
  HUB --> OWUI & ALLM & N8N
  OWUI & ALLM & N8N --> GW
  GW -->|"hash-chained audit log"| OBS
  CF --> HUB
  TS --> HUB
  GHA --> GH
  classDef crit fill:#fde2e1,stroke:#c62828,stroke-width:3px,color:#000
  classDef high fill:#fff3cd,stroke:#b26a00,stroke-width:2px,color:#000
  classDef med fill:#e8f0fe,stroke:#1a5fb4,stroke-width:1px,stroke-dasharray:4 3,color:#000
  class GH,GHA crit
  class HUB,GW,OD high
  class SYNC,OBS med
```

## 2. Low-level diagram: the estate (tiers 2 and 3)

Every container below comes from `local/compose/docker-compose.yml`; profiles choose what starts (`core`, `security`,
`ai`, `passwords`, `online`, `studio`). Published ports bind to `127.0.0.1` by default, and to the machine's Tailscale
address only when the person opens the estate to their own devices (`BIND_HOST`, `SYNC_BIND`).

```mermaid
flowchart TB
  subgraph edge["network: edge (client-facing)"]
    HUB["guiding-map (nginx)<br/>host :8088 → 80<br/>serves Life OS, hub, portal;<br/>proxies /v1/, /sync, /studio/, /_up/*"]
    GW["gateway (llm-gateway, FastAPI)<br/>host :8080<br/>rails · identity · allowance · kill switch · audit chain"]
    SYNC["estate-sync<br/>host :8089"]
    GRAF["grafana<br/>host :3000"]
    LOKI["loki"]
    TRIVY["trivy"]
    VW["vaultwarden (passwords)<br/>host :8222 → 80"]
    CFD["cloudflared (online profile)"]
  end
  subgraph modelplane["network: modelplane (gateway ↔ router ↔ models; egress allowed, no model publishes a port)"]
    LLM["litellm (router)<br/>:4000 inside only"]
    OLL["ollama<br/>:11434 inside only"]
    OWUI["open-webui (Chat)<br/>host :3000 → 8080"]
    ALLM["anythingllm (Private docs)<br/>host :3001"]
    N8N["n8n (Automation)<br/>host :5678"]
    ST["studio (code-server)<br/>host :8300 → 8080"]
  end
  subgraph data["network: data (internal: true, no internet)"]
    PG[("postgres:18<br/>no service joins this network today")]
  end

  HUB -->|"/v1/"| GW
  HUB -->|"/sync"| SYNC
  HUB -->|"/studio/"| ST
  HUB -->|"/_up/chat · docs · flows · studio (health probes)"| OWUI & ALLM & N8N & ST
  GW --> LLM --> OLL
  OWUI & ALLM & N8N & ST --> LLM
  GW -. logs .-> LOKI --> GRAF
  CFD --> HUB
```

**Ports in one place** (host side; all loopback unless the person widens them):

| Port | Service | Tier | Notes |
|---|---|---|---|
| 8088 | Command Center hub (nginx) | 2 | the one front door on a machine; proxies the rest |
| 8080 | AI gateway | 2 | the only door to the models; output rails catch exfiltration |
| 8089 | Estate sync | 2 | bind to the Tailscale IP only, never 0.0.0.0 |
| 3000 | Chat (Open WebUI) / Grafana | 3 / 2 | one or the other, by profile |
| 3001 | Private docs (AnythingLLM) | 3 | |
| 5678 | Automation (n8n) | 3 | |
| 8222 | Password vault (Vaultwarden) | 2 | `passwords` profile |
| 8300 | Studio (code-server) | 3 | `studio` profile |

## 3. Data flow diagrams

### 3a. Life OS: a person's own data (tier 1, no machine needed)

```mermaid
flowchart LR
  U(["Person"]) -->|"taps, one fact at a time"| APP["Life OS in the browser"]
  APP <-->|"read / write"| LS[("Device storage<br/>(localStorage, per key with a time)")]
  APP -->|"sealed backup file<br/>AES-256-GCM, PBKDF2 310k"| SHARE["Share sheet / download"]
  APP <-->|"per-key sealed changes<br/>(Microsoft sign-in, PKCE)"| OD[("OneDrive app folder")]
  APP -->|"Move: one sealed file + a one-time code<br/>(screen to camera, or typed)"| NEW["New phone or laptop"]
  APP -. "planned: sealed changes" .-> GD[("Google Drive appdata<br/>(threat model sync-mailbox)")]
  classDef store fill:#eef,stroke:#88a
  class LS,OD,GD store
```

Trust boundaries crossed: the device, the share path, the person's cloud account, the air between two screens.
Each has a threat model in `governance/threat-models.json` (`move-phone`, `sync-join`, `sync-mailbox`, `lifeos-backup`, `life-os-onedrive-backup`, `life-os-todo-sync`, `life-os-onenote`, `lifeos-lock`, `lifeos-vault`, `hosted-apps`, `command-door`).

### 3b. An AI question (tier 2 and 3)

```mermaid
sequenceDiagram
  participant P as Person (Chat, Life OS Ask, or an app)
  participant H as Hub (nginx :8088)
  participant G as AI gateway (:8080)
  participant R as LiteLLM router
  participant M as Model (Ollama local, or a free cloud provider)
  participant A as Audit (hash-chained log file + Loki)
  P->>H: question
  H->>G: /v1/chat/completions
  G->>G: identity, allowance, kill switch, input rails (PII, injection, secrets)
  G->>R: allowed request
  R->>M: route by cost and policy (sensitive data stays local)
  M-->>R: answer
  R-->>G: answer
  G->>G: output rails (exfiltration, canaries, PII)
  G->>A: hash-chained audit record
  G-->>P: answer, or a plain refusal with the reason
```

Code decides and AI only proposes (`trust-is-the-product`): nothing a model says reaches the person's data without the
rejection pipeline (schema, types, policy, idempotency, audit).

### 3c. Build, publish and health (GitHub)

```mermaid
flowchart LR
  DEV["Commit / PR<br/>(owner, Claude)"] --> CI["GitHub Actions<br/>tests, SAST, secrets, SBOM, Trivy,<br/>Life OS suite, sandbox journeys"]
  DISP["Dispatcher, hourly (doc 140)<br/>code decides"] -->|"one build"| AB["autobuild: open models<br/>no write token, gates decide<br/>⚠ R4 no provider · R7 AI-written code"]
  AB -->|"patch, gates passed"| BPR["Build PR"] --> CI
  CI -->|"green: advice only,<br/>GitHub does not enforce it ⚠ R1"| MAIN["main<br/>⚠ R1 direct push allowed,<br/>no required check"]
  DEV -.->|"direct push is possible ⚠ R1"| MAIN
  DISP -.->|"merges green build PRs by rules in code"| MAIN
  MAIN --> BUILD["website/build.sh<br/>(MkDocs + pwa_publish)"]
  BUILD --> PAGES["GitHub Pages + second static host<br/>⚠ R2 shared origin · R8"]
  PAGES --> DEV2["Every device: Life OS, Vantage,<br/>door, site, docs (service worker caches them)"]
  MAIN --> MIR["Encrypted copy of the code on Cloudflare"]
  classDef crit fill:#fde2e1,stroke:#c62828,stroke-width:3px,color:#000
  classDef high fill:#fff3cd,stroke:#b26a00,stroke-width:2px,color:#000
  classDef med fill:#e8f0fe,stroke:#1a5fb4,stroke-width:1px,stroke-dasharray:4 3,color:#000
  class MAIN,PAGES crit
  class AB,DISP high
  class MIR med
```

What this picture shows: **whoever can write to `main` decides the code that runs on every person's device**, because the
service worker installs what Pages serves. Today GitHub enforces only two rules on `main` (no deletion, no force push), so
the green CI arrow is advice, not a gate (R1).

## 4. Network and access

```mermaid
flowchart LR
  PH["Phone / iPad"] -->|"https, any network"| PAGES["Static host (tier 1)"]
  PH -->|"Tailscale (private, WireGuard)"| HUB["Hub on a machine (tier 2)"]
  PH -->|"Cloudflare tunnel + Access (OIDC sign-in)"| HUB
  HUB --> LOOP["Everything else on loopback or<br/>Docker networks (edge, modelplane, data)"]
```

- **One door, no passwords** (`governance/identity.json`): Microsoft or Google sign-in for the apps' sync, Cloudflare
  Access in front of the online hub, Tailscale between the person's own machines. The command door asks for nothing.
- **Zero trust by default:** every port is loopback-bound; Postgres is on an internal network with no internet;
  no model container publishes a port.
- **Strict pages:** the command door runs under a Content-Security-Policy with no inline code and no third-party script.

## 5. Tech stack

| Layer | Technology |
|---|---|
| Apps people use (tier 1) | Plain HTML, CSS and JavaScript PWAs (no framework), service workers, Web Crypto (AES-256-GCM, PBKDF2), Web Share, a built-in QR encoder |
| Shared look | `guiding-map/shared/lux.css` and shared engines (sky, materials, touch), built into every app by `guiding-map/build.js` and `governance/oskit.py` |
| Site and docs | MkDocs Material, Mermaid; GitHub Pages and a second static host |
| AI gateway | Python, FastAPI; guardrails for India-BFSI PII, injection, exfiltration, secrets; kill switch; audit chain |
| Model routing | LiteLLM; local models on Ollama; free cloud providers (Gemini, Groq, OpenRouter, NVIDIA) |
| Apps on a machine (tier 3) | Open WebUI, AnythingLLM, n8n, code-server |
| Data | Device storage per key; estate sync (SQLite on the machine); OneDrive app folder; the gateway's hash-chained audit log; Vaultwarden for passwords; Postgres 18 (isolated on its own network, no service uses it today) |
| Observability | Loki, Grafana; the cockpit snapshot (`governance/cockpit.py`) |
| Security and supply chain | Trivy, gitleaks, SAST, SBOM, pinned image digests, OPA policies, Kyverno and Falco on the Kubernetes range |
| Operations | One CLI (`./securax`, bash), standard-library Python governance modules, Docker Compose profiles, Terraform for AWS / GCP / Azure |
| Delivery | GitHub Actions: tests, the Life OS suite, sandbox journeys, release, the open-model builders (autobuild) |

## 6. What needs a machine, and what to do when none is up

| Capability | No machine | Light machine (tier 2) | Heavy machine or cloud keys (tier 3) |
|---|---|---|---|
| Life OS, Vantage (everything a person does daily) | ✅ | ✅ | ✅ |
| Backup, move to a new phone or laptop | ✅ | ✅ | ✅ |
| Sync between devices | ✅ OneDrive · planned Drive mailbox | ✅ + estate sync | ✅ |
| Command Center | ✅ door; hub on the phone (queue `phone-first`) | ✅ full hub | ✅ |
| Health at a glance | ✅ CI snapshot (queue `phone-first`) | ✅ live | ✅ |
| AI answers through the gateway | ❌ | ✅ with free cloud providers | ✅ local models too |
| Chat, private documents, automation | ❌ | ❌ | ✅ |

Where this is held: the threat models (`governance/threat-models.json`), the identity register
(`governance/identity.json`), the growth paths (`governance/evolution.json`), and the single-point-of-failure register
(doc 131).

## 7. Data flow with trust boundaries (the threat-model view)

Each dashed box is a **trust boundary**: data crossing it is checked or sealed. The number on each boundary is how many threats
the threat models in `governance/threat-models.json` record against it (all six STRIDE ways), and how they stand today.

```mermaid
flowchart LR
  subgraph B1["Boundary 1 · the person's device (browser storage)"]
    APP["Life OS / Vantage"]
    LS[("Device storage<br/>⚠ R2 R10")]
    APP <--> LS
  end
  subgraph B2["Boundary 2 · the share path<br/>(share sheet, chat, e-mail, drive)"]
    FILE["Sealed file<br/>AES-256-GCM"]
  end
  subgraph B3["Boundary 3 · the person's cloud account"]
    OD[("OneDrive app folder<br/>⚠ R6")]
    GD[("Drive appdata, planned")]
  end
  subgraph B4["Boundary 4 · the air between two screens"]
    CODE["One-time code<br/>(80 bits, QR or typed)"]
  end
  subgraph B5["Boundary 5 · the private network (Tailscale)"]
    SYNC["Estate sync"]
    PUSH["Web push"]
  end
  subgraph B6["Boundary 6 · the model's output (untrusted text)"]
    GW["AI gateway<br/>rails + rejection pipeline"]
    MOD["Models (local or cloud)"]
  end
  subgraph B8["Boundary 8 · the build pipeline (CI token, AI-written code)"]
    REPO["main branch<br/>⚠ R1"]
    BUILDER["Open-model builds<br/>⚠ R7"]
  end
  subgraph B7["Boundary 7 · the static host and the public internet"]
    HOST["GitHub Pages + second host<br/>⚠ R1 R2"]
    NEWS["Feeds, weather, public sites"]
  end
  APP -->|"backup / move"| FILE --> APP
  APP <-->|"sealed per-key changes"| OD
  APP -.->|"planned"| GD
  APP <-->|"pairing"| CODE
  APP <-->|"per-key sync"| SYNC
  SYNC --> PUSH --> APP
  APP -->|"Ask"| GW <--> MOD
  HOST -->|"the app itself"| APP
  NEWS -->|"checked, no script"| APP
  BUILDER -->|"PR, merged by rules"| REPO -->|"publish"| HOST
  classDef crit fill:#fde2e1,stroke:#c62828,stroke-width:3px,color:#000
  classDef high fill:#fff3cd,stroke:#b26a00,stroke-width:2px,color:#000
  classDef med fill:#e8f0fe,stroke:#1a5fb4,stroke-width:1px,stroke-dasharray:4 3,color:#000
  class HOST,REPO crit
  class OD,BUILDER,LS high
```

| Boundary | Threat models (each counted once, on its main boundary) | Threats | Mitigated with proof | Accepted with a date | Ruled out |
|---|---|---|---|---|---|
| 1 · device storage | lifeos-lock, lifeos-vault, kit-lock, lifeos-share-in, hosted-apps | 50 | 38 | 11 | 1 |
| 2 · share path | lifeos-backup, move-phone | 20 | 17 | 3 | 0 |
| 3 · cloud account | life-os-bank-mail, sync-mailbox, life-os-todo-sync, life-os-onenote, sync-join, identity-registry | 52 | 32 | 20 | 0 |
| 4 · between screens | (the pairing code: move-phone, sync-mailbox, sync-join, counted in rows 2 and 3) | | | | |
| 5 · private network | estate-sms-inbox, estate-web-push, govern-on-device | 24 | 21 | 3 | 0 |
| 6 · model output | deterministic-backbone | 9 | 9 | 0 | 0 |
| 7 · static host, public internet | command-door, threat-news, scheme-watch, wind-flag, find-work, best-odds, ci-mirror-and-second-host | 55 | 44 | 8 | 3 |
| 8 · the build pipeline (CI token, AI-written code) | dispatcher | 8 | 7 | 1 | 0 |

Totals: **50 threat models, 455 threats**: 343 mitigated with proof, 108 accepted with a review date, 4 ruled out with a reason (`governance/tests/test_architecture_risks.py` holds these numbers to the register).
The six `sync-mailbox` threats are accepted for the design stage only, with the mitigation each build must ship, review 2026-12-20.

## 8. Deployment by scenario: what is on in each

```mermaid
flowchart TB
  subgraph S0["Scenario A · no machine at all (today's worst case)"]
    A1["✅ Life OS, Vantage, backup, move, OneDrive sync"]
    A2["✅ Command Center door, site, docs"]
    A3["✅ Command Center hub and health snapshot (queue phone-first)"]
    A4["❌ AI answers, Chat, private docs, automation"]
  end
  subgraph S1["Scenario B · a small VPS (2 vCPU, 4 GB) or any always-on mini PC"]
    B1["✅ everything in A"]
    B2["✅ hub live, estate sync, web push, live health"]
    B3["✅ AI gateway with free cloud models (rails redact PII first)"]
    B4["⚠️ Chat and automation: light use only; no local models"]
  end
  subgraph S2["Scenario C · the laptop or a large VPS (8 GB+ RAM)"]
    C1["✅ everything in B"]
    C2["✅ local models (Ollama): sensitive data never leaves"]
    C3["✅ Chat, private docs, automation, Studio"]
  end
  S0 --> S1 --> S2
```

The order to grow (`amoeba`): A is alive today; B removes the laptop as a single point of failure for sync, push and AI at
low cost; C adds local models, which is the only part that truly needs RAM and CPU. Running B and C together (a VPS plus the
laptop) is active-passive for the estate: the door already sends the person to whichever machine is up.

## 9. Where personal data lives (DPDP view)

```mermaid
flowchart LR
  subgraph DEV["On the person's devices"]
    LS[("Device storage<br/>plain on the device, behind the app lock")]
    BK[("Backup and move files<br/>AES-256-GCM, PBKDF2 310k")]
  end
  subgraph ACC["In the person's own accounts"]
    OD[("OneDrive app folder<br/>sealed, key only on devices")]
    GD[("Drive appdata, planned<br/>sealed, key only on devices")]
  end
  subgraph EST["On the person's machine (laptop or VPS)"]
    SY[("Estate sync, SQLite<br/>not app-encrypted: host disk encryption")]
    AU[("Gateway audit log<br/>hash-chained, tamper-evident")]
    LG[("Loki logs<br/>after the rails")]
    VW[("Vaultwarden<br/>its own end-to-end encryption")]
  end
  subgraph OUT["Leaves the person's control"]
    CL["Free cloud models<br/>(prompts, after PII redaction)"]
  end
  LS --> BK
  LS <--> OD
  LS -.-> GD
  LS <--> SY
  SY --> AU
  AU --> LG
  LS -->|"Ask, via the gateway"| CL
```

| Store | What is in it | Encrypted how | Who holds the key | Can leave India? |
|---|---|---|---|---|
| Device storage | the whole Life OS | not by the app; the device lock and the app's own lock guard it | the device | no |
| Backup and move files | everything except device-only keys | AES-256-GCM, key from PBKDF2-SHA256 × 310,000 | the person (passphrase or one-time code) | only where the person sends the file |
| OneDrive app folder | sealed per-key changes | AES-256-GCM | the person's devices only | the person's Microsoft data region |
| Drive mailbox (planned) | sealed per-key changes | AES-256-GCM | the person's devices only | the person's Google data region |
| Estate sync | per-key values | **not by the app**; relies on the host's disk encryption | the machine's owner | wherever the machine is (a VPS: its region) |
| Gateway audit log | events, hash-chained | tamper-evident, not secret | the machine's owner | wherever the machine is |
| Cloud model calls | prompt text | TLS in transit; India PII (Aadhaar, PAN, cards…) redacted first | the provider sees the redacted text | **yes**, unless residency is set to `enforce` |

Two settings matter most for DPDP: the gateway's residency mode **watches by default** since 29 December 2026 (`RESIDENCY_MODE=monitor` logs, and
`enforce` reroutes or blocks a class of data that may not leave the country), and estate sync is not app-encrypted (choose
an Indian VPS region with disk encryption, or keep sync on the laptop). Both are queued (`residency-default-monitor`, `estate-sync-at-rest`) rather than changed silently.

## 10. Risk overlay: single points of failure, threats and vulnerabilities, worst first

Reviewed 2026-12-03 against the diagrams above, the threat register (`governance/threat-models.json`), the single-point-of-failure
register (doc 131, `./securax resilience`) and what GitHub reported that day. Each row is tagged on the diagrams. **Critical**: one
failure or one stolen credential reaches every person's data or stops a critical function. **High**: real exposure with a partial
control. **Medium**: contained, or already dated with a fix.

| ID | Level | Where (diagram) | What could go wrong | Evidence today | The fix, and where it is tracked |
|---|---|---|---|---|---|
| R1 | **Critical** · security SPOF | 1 (GitHub Actions, Pages), 3c (main), 7 (boundary 8) | One GitHub account and one branch are the only anchor of code integrity. `main` takes a direct push and has no required check, so a stolen owner token or any workflow token with write access puts code on Pages, and the service worker installs it on every device that holds a person's data | Repository rules on `main` read 2026-12-03: deletion and non-fast-forward only; status-check enforcement off. Threats `cd-t2` and `dp-e2` accepted | Ruleset: require a pull request and one all-green check on `main`; passkey on the owner account; signed release of the published site. Queue `dispatch-required-check` (owner) |
| R2 | **Critical** · confidentiality | 1 (Pages), 7 (boundaries 1 and 7) | Every Pages site on the account shares one browser origin and gets no security headers, so another page on that origin can read the apps' stored data and sign-in tokens | Doc 131 register row "Where the apps live in the browser"; threats `ha-i2`, `cd-i2` accepted to 2026-12-20; page CSP now stamped (PR #522) reduces script injection (`ha-e1`) but not the shared storage | An origin of its own on a host that sends the headers. Queue `own-origin-hosting` (overdue since 2026-11-29) |
| R3 | **High** · known vulnerabilities | 1 (tier 2 and 3 containers, CI) | Known-vulnerable dependencies on `main` | GitHub reported 13 open alerts on push, 2026-12-03 (1 critical, 3 high, 7 moderate, 2 low); their detail was not readable from the session that wrote this | Triage the critical and high ones first, then patch or record a dated exception. Queue `dependabot-round` (due 2026-12-03) |
| R4 | **High** · delivery SPOF | 1 (GitHub Actions), 3c (autobuild) | No open-model builder works from GitHub, so the build loop stops and work falls back to paid sessions | First dispatcher run 2026-12-03 (run 47105194484): OpenCode Go out of balance, Gemini overloaded, the OpenRouter secret most likely not set | The owner adds `OPENROUTER_API_KEY` and `GEMINI_API_KEY` as repository secrets, or tops up OpenCode Go. Queue `builder-actions-secrets` (overdue), `dispatch-live-watch` |
| R5 | **High** · availability SPOF | 1 (tier 2 hub) | In the reference estate (A), one machine carries the hub, the AI gateway, sync, push, the audit log and the password vault: if it is lost, so are they, and so is any backup kept only on it | `./securax resilience` flags backup, ransomware recovery and online access as critical when no second node or off-site backup is set; run it on your own machines for your real picture | A second node (a small VPS) and `./securax backup offsite`; doc 131, scenario B in section 8 |
| R6 | **High** · weakest trust boundary | 1 (OneDrive), 7 (boundary 3) | The person's cloud account holds the most accepted threats: a stolen device token reads the whole mailbox (`bm-i2`); the planned Drive mailbox has six design-stage threats | Boundary 3: 11 of 29 threats accepted (table in section 7) | Narrowest scopes and short-lived tokens; build the six `sync-mailbox` mitigations before that path ships (review 2026-12-20) |
| R7 | **High** · AI-written code | 3c (autobuild), 7 (boundary 8) | A model's patch reaches `main` through the dispatcher's automatic merge | Mitigated in code: the build job holds no write token; a PR touching workflows, gates, the queue or a strong-tier path never merges itself; four checks or more, all green (threat model `dispatcher`). Its last line of defence is the GitHub rule that R1 lacks | R1's ruleset fix closes the remaining gap |
| R8 | Medium · availability | 1 (Pages) | One static host is live; if GitHub Pages is down, a person who never opened the apps cannot get them (people who did keep a cached copy) | Queue `pages-second-host` open | A second host built from the GitLab mirror (due 2026-12-17) |
| R9 | Medium · people SPOF | all | One operator holds the secrets, the ruleset, billing and the recovery escrow (`bk-i3` accepted) | Doc 131 register: "the operator" | A named second person with sealed break-glass steps (doc 84) |
| R10 | Medium · device | 7 (boundary 1) | On a browser without PRF, the app lock is only a screen gate, and developer tools on an unlocked device can skip it (`kl-i3`, `lk-t1`) | Accepted with review dates 2027-01-31 and 2027-02-15 | Encrypt at rest wherever PRF exists; say plainly in the app when it does not |

**Correction made by this review:** section 7's totals were written by hand and had fallen behind (16 models and 132 threats,
against 17 and 144 in the register), and the build pipeline was missing as a trust boundary. Boundary 8 is now drawn and
counted, and a test holds the totals to the register.
