# Agent tickets: what we take from Doot, and what we give back

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🔴 Not built yet.** Spec; the ticket engine is the first slice. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-22. Status: spec. Queue items `ticket-*`.

## Why

Two projects are meeting in the middle:

- **Doot** (SPARC Labs, IISc and MIT Media Lab; CC BY 4.0) starts from the agent. It defines how a citizen hands an AI
  agent bounded authority on India's public rails (Aadhaar, UPI, DigiLocker, ABHA). Its protocol is ACDP.
- **SecuRAX Life OS** starts from the person. It already holds their money, health, family, papers, calendar and the
  one next step, offline on their device.

Doot has the trust layer that agents need. We have the life the agent would act on. We take Doot's best ideas, shrink them to one person on one device (the amoeba), and keep the rail to grow into Doot's full form later.

Credit: the ideas below marked *(Doot)* come from the Doot architecture and ACDP/1.0 working draft, used under CC BY 4.0.
We copy no text; this page is our own summary.

## What we already have (no rebuild)

| Doot idea | SecuRAX today |
|---|---|
| AI output is untrusted; it can propose, never authorise | `trust-is-the-product`, the rejection pipeline, `deterministic-backbone` |
| A deterministic policy check before every tool call | the gateway's rails (`apps/llm-gateway/`) |
| A kill switch | `./securax ai stop all` (`governance/aicontrol.py`) |
| A tamper-evident audit log the person owns | `governance/auditchain.py`; memory is local-first |
| Tiered approval | `friction-by-consequence`; `agent-inbox` in `docs/specs/agentic-life-os.md` |
| One door, no credentials handed to the agent | `one-door`, `governance/identity.json` |

## What Doot adds (the vital five, 80/20)

1. **The ticket** *(Doot: the Agent Authorization Ticket)*. This is one small, signed JSON object. It says what the agent may do, for which purpose, and within which limits: amount, count, time window and expiry. It also names where to revoke it. Every action names the ticket's hash. Today our consent is spread over screens; the ticket makes it one object that code can check.
2. **Code shows the request, never the AI** *(Doot: the AGM app renders the request)*. The yes/no card is drawn by
   our code from the ticket's own fields, in the person's language. We keep a hash of exactly what was shown. An AI can
   draft a ticket but can never word the card the person agrees to. This stops a hijacked agent from dressing up a
   request.
3. **Five fixed tiers, with one that can never be delegated** *(Doot: T0–T4)*. Each action is placed in a tier by code, from its type, amount and how new the payee is:
   - T0 runs alone.
   - T1 runs, tells you and gives an undo.
   - T2 asks for a tap or the device unlock.
   - T3 asks for a fresh biometric.
   - T4 is never delegated: a will, a property transfer, a nomination change or a vote.

   The person can make a tier stricter, never looser. This sharpens our tiered approval into a table that a test holds.
4. **Show the fact, not the data** *(Doot: selective disclosure)*. To check whether someone qualifies for a scheme (SCSS, Vay Vandana, PMJJBY), share the yes/no ("age 60 or more"), never the birth date or an ID number. This fits our vital IDs card.
5. **Revoke in one tap, everywhere, fast** *(Doot: revocation within 60 seconds, offline channels too)*. One switch
   ends a ticket or every ticket. A revoked ticket fails closed: when in doubt, the answer is no.

## What we give back (bottom up)

Doot does not try to model the person's life, and it does not have to: that is our side.

- **The life model:** goals, money engines, the Stack and the calendar. These turn an intent ("I want to retire at 55") into a short plan of tickets.
- **Outcomes, not actions:** our north star asks what got better this week. A ticket that saves nothing is noise.
- **Continuity:** it works offline, with no server, and the person can take everything away. A ticket checks on the device.

## Out of the box: the same tickets govern our own build agents

The open models that build SecuRAX are agents too, and they need the same bounds. The dispatcher (`tools/dispatcher.py`,
`governance/budget.json`) becomes the ticket issuer:

| Ticket field | For a build agent |
|---|---|
| scope | the files and areas it may touch (from `./securax brief`) |
| money cap | the rupees it may spend across providers (Go, OpenRouter, DeepSeek, Gemini) |
| count | tries before it must stop and escalate |
| expiry | the build's time box |
| tier | local / opencode / strong, from `./securax route`; strong needs the owner or Claude review |
| revoke | `./securax ai stop all` |

CI is the service-side check that has the final say: a build passing its own check is not enough, exactly as in Doot. The provider chain then spends the cheapest money first and stops at the cap, instead of running one paid plan dry. That happened on 2026-12-22, when OpenRouter's monthly cap was spent and the OpenCode Go subscription had lapsed.

## Slices (each one is a test first)

| Id | Slice | Due |
|---|---|---|
| `ticket-engine` | `gmTicket` in `guiding-map/ops.js`. It makes, hashes, checks (allow / ask / deny) and revokes a ticket. It is pure code, holds the T0–T4 table, and fails closed on an unknown field. | 2026-12-26 |
| `ticket-card` | The yes/no card, drawn from the ticket's fields, with the shown-text hash; the agent inbox sorted by tier | 2026-12-28 |
| `ticket-builders` | Build agents run under a ticket: a money cap per provider, the cheapest first, and a hard stop | 2026-12-27 |
| `ticket-predicates` | Scheme eligibility shared as yes/no facts on the vital IDs card | 2027-01-15 |
| `ticket-rail` | The seam to grow into the full protocol: a device-bound key, a signed audit chain and an MCP gateway (`agent-mcp`) | 2027-03-31 |

## Every other Doot feature, and what we decided (owner 2026-12-22: "many things have not been adopted")

| Doot feature | Decision | Where |
|---|---|---|
| The agent and the ticket checker are separate (the agent never holds a ticket) | **Adopt.** AI runs in the gateway or the council; tickets live and are checked only in the Life OS code | `ticket-rail` |
| A pending request expires (15 minutes) | **Adopt.** An unanswered card disappears and the agent hears "no answer" | `ticket-card` follow-up |
| The ticket names the exact model and version allowed (the manifest) | **Adopt**, for the person's agents and for our build agents. Each proposal records the model and version; a ticket can list the models allowed | `ticket-manifest` |
| Where the AI may run (inference locality) | **Adopt.** A ticket field: on this device, on your laptop, in India, or anywhere. The gateway refuses the rest. The council's money, health and family advisors are already device or laptop only | `ticket-locality` |
| A counter checked and raised in one step | **Adopt** in the engine (`max_count`) | `ticket-engine` |
| The person can make a tier stricter, never looser; a risk signal can only raise the tier | **Adopt** in the engine | `ticket-engine` |
| No re-delegation by default (chain depth) | **Adopt.** An agent cannot hand its ticket to another agent unless the ticket says so | `ticket-engine` |
| Purpose codes | **Adopt, small.** A short list of purposes in plain words, not a national registry | `ticket-manifest` |
| A hash-chained audit log with a daily anchor | **Adopt.** `governance/auditchain.py` already chains; the daily root goes into a dated commit, never the person's data | `ticket-rail` |
| Unlinkable tickets | **Adopt.** A fresh random id per ticket, no person id inside it | `ticket-rail` |
| Rights to see, correct, erase and complain | **Already built.** Export, erase and the one-door off switch; each ticket links to them | `one-door` |
| Revoke when offline (SMS, phone line) | **Partly.** Revoke-all works offline on the device. An SMS or phone-line revoke needs a server, and waits for the hosted estate | `ticket-rail` slice 3 |
| Voice-first and in your own language | **Adopt next.** The card reads aloud in the person's language (the browser's own speech, no new service). Speaking an intent comes later | `voice-first` |
| Agent-aware MCP servers that check every call | **Adopt** with `agent-mcp` (due 2027-01-15) | `agent-mcp` |
| A national certifying body, Aadhaar identity, DigiLocker storage, secure-enclave servers, UPI Reserve Pay | **Not now.** They need public bodies or licences. The ticket format stays close to ACDP's so it can join them later | — |

## What we do not take, and why

- **Aadhaar-anchored identity, the certification body and DigiLocker storage.** These need public bodies that do not exist yet. Our rail stays compatible with them; we do not wait for them.
- **Acting on payments or government services.** Not before the ticket, the card and the tiers are proven. Until then the agent drafts and the person acts.
