# 138 · Architecture map: what SecuRAX is made of, where it runs, how data moves

One page to see the whole estate: the high-level picture, the parts inside each layer, how data flows, the network,
and the tech stack. Drawn from the code as it is on 2026-12-03 (`local/compose/docker-compose.yml`,
`local/compose/guiding-map.conf`, `tools/pwa_publish.py`, `governance/identity.json`, `governance/threat-models.json`).
The diagrams are Mermaid, so GitHub and the docs site draw them; they are text, so a change is reviewed like code.

**Read this first: three tiers, by what each needs to run.**

| Tier | Runs on | Works when every machine is off? | What lives here |
|---|---|---|---|
| **1. Static** | GitHub Pages (and a second static host), cached on each device | **Yes** | Life OS, Vantage, the Command Center door, the product site and docs |
| **2. Light estate** | Any small machine (laptop, a mini PC, a small VPS) | No | Command Center hub, AI gateway, model router, estate sync, Postgres, logs |
| **3. Heavy estate** | A machine with real RAM and CPU (8 GB+), or cloud model keys | No | Local models (Ollama), Chat (Open WebUI), private documents (AnythingLLM), automation (n8n), Studio |

The rule (`amoeba`, no single point of failure): everything a person needs every day sits in tier 1 and keeps working with
no machine at all; tiers 2 and 3 add power when a machine is up, and say plainly when it is not.

## 1. High-level diagram

```mermaid
flowchart LR
  subgraph Person["The person's devices"]
    P1["Phone / iPad / laptop browser"]
  end

  subgraph T1["Tier 1 · static, works with every machine off"]
    GH["GitHub Pages + second static host"]
    LOS["Life OS PWA<br/>(guiding-map, offline-first)"]
    VAN["Vantage PWA<br/>(CISO edition of the kit)"]
    DOOR["Command Center door<br/>(finds a machine that is up)"]
    SITE["Product site + docs<br/>(MkDocs)"]
  end

  subgraph CLOUD["The person's own accounts"]
    OD["OneDrive (encrypted sync, Microsoft sign-in)"]
    GD["Google Drive app folder<br/>(planned sync mailbox)"]
  end

  subgraph T2["Tier 2 · light estate (a laptop, mini PC or VPS)"]
    HUB["Command Center hub<br/>(nginx :8088)"]
    GW["AI gateway<br/>(FastAPI :8080, guardrails)"]
    LLM["LiteLLM model router"]
    SYNC["Estate sync :8089"]
    PG[("Postgres")]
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
    GHA["GitHub Actions (CI, builds, snapshots)"]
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
  GW --> PG
  GW --> OBS
  CF --> HUB
  TS --> HUB
  GHA --> GH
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
    PG[("postgres:18")]
  end

  HUB -->|"/v1/"| GW
  HUB -->|"/sync"| SYNC
  HUB -->|"/studio/"| ST
  HUB -->|"/_up/chat · docs · flows · studio (health probes)"| OWUI & ALLM & N8N & ST
  GW --> LLM --> OLL
  OWUI & ALLM & N8N & ST --> LLM
  GW --> PG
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
Each has a threat model in `governance/threat-models.json` (`move-phone`, `sync-mailbox`, `lifeos-backup`, `lifeos-lock`, `hosted-apps`, `command-door`).

### 3b. An AI question (tier 2 and 3)

```mermaid
sequenceDiagram
  participant P as Person (Chat, Life OS Ask, or an app)
  participant H as Hub (nginx :8088)
  participant G as AI gateway (:8080)
  participant R as LiteLLM router
  participant M as Model (Ollama local, or a free cloud provider)
  participant A as Audit (Postgres + Loki)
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
  DEV["Commit / PR"] --> CI["GitHub Actions<br/>tests, SAST, secrets, SBOM, Trivy,<br/>Life OS suite, sandbox journeys"]
  CI -->|"green"| MAIN["main"]
  MAIN --> BUILD["website/build.sh<br/>(MkDocs + pwa_publish)"]
  BUILD --> PAGES["GitHub Pages + second static host"]
  PAGES --> DEV2["Every device: Life OS, Vantage,<br/>door, site, docs (service worker caches them)"]
```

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
| Data | Device storage per key; Postgres 18 on the estate; OneDrive app folder; Vaultwarden for passwords |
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
