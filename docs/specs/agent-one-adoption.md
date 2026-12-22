# Agent One: what the Doot whitepaper means for the Life OS

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🔴 Not built yet.** Spec and queue; the signed ticket is in review, the rest waits in the queue. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-22. Source: the Doot white paper "Doot: The AI Agent for Every Indian Citizen" (IndiaAI Mission, Feb 2026),
read in full. Queue items `ticket-*`, `agent-*`, `scheme-*`, `dpi-*`, `digilocker-*`, `revoke-all-one-tap`, `defaults-no-sharing`,
`confidence-scaffolding`. This page is our own summary; we copy no text.

## The one-line version

A person states what they need in plain words. Their agent finds the service, does the paperwork, and asks for one
confirmation that only the person can give. The agent acts only inside a ticket the person set once.

## What the paper gives us (and where it lands)

| Paper idea | What it means for the Life OS | Queue item |
|---|---|---|
| Identity-bound delegation (4.1) | every ticket is tied to the person and signed with a key held on the device | `ticket-signature` |
| Consent, least privilege, time-limited (4.2) | the ticket says the purpose, the limit and the expiry | `ticket-engine` |
| Tool execution through a checked layer (4.3) | the agent only proposes; code checks the ticket before anything runs | `ticket-engine` |
| Human confirmation for high-risk acts (4.4) | paperwork that binds the person (upload, apply, sign) needs one PIN or biometric | `agent-stack-action` |
| Show the fact, not the data (4.2, Sitabai example) | scheme checks say "aged 60 or more", never the birth date | `scheme-eligibility-fact` |
| Tamper-evident log the person can see (4.7) | a plain "What my agent did" list | `agent-audit-view` |
| Revoke at once, fail closed (4.3, 7.2) | one tap ends every ticket | `revoke-all-one-tap` |
| Privacy by default, opt-in memory (9.3) | nothing is shared until the person turns it on | `defaults-no-sharing` |
| Confidence: when to trust, when to verify (9.1) | each card says in one line why the agent asks | `confidence-scaffolding` |
| Device-first, works offline (6.1) | already our design: the Life OS is on the device | (done) |

## What we do not take yet

- **A cloud replica.** The paper's second agent runs on sovereign cloud. We stay on the device (continuity: it works with no
  server). We revisit it only when a measured need appears.
- **Any live DPI link** (Aadhaar, DigiLocker, UPI, ABHA). These need official partner registration. We do not write code
  against them until `dpi-partner-route` is answered. Until then the agent prepares forms and documents; the person submits them.
- **A government-run governance body.** The paper proposes a registry and a takedown process for agents. We keep our own
  kill switch and audit chain now.
- **Edge hardware and neuromorphic chips** (section 6). Out of scope.

## The stack example, made real

The Stack step "upload your marriage certificate to DigiLocker, then apply for the scheme" becomes:
1. The agent finds the scheme and checks eligibility by fact (yes/no), not by sharing data.
2. It fills every field from the person's own records and attaches the document.
3. It shows one card, drawn by code: what it will send, to whom, and what it costs (none, or the amount).
4. The person confirms once with a PIN or biometric. That is tier T3 in the paper's terms.
5. The agent records the act in the audit list, and it can be revoked afterwards where the rail allows.

Step 4 is deliberate. The paper's rule is that anything that binds the person needs their own confirmation, and so does ours.
The friction saved is the forms, the searching and the re-typing, not the decision.

## The five tiers (paper 4.4, our T0 to T4)

- T0 read and summarise: runs alone.
- T1 draft, note, remind: runs and gives an undo.
- T2 spend or share: needs a tap.
- T3 bind the person (submit, upload, sign): needs a PIN or biometric.
- T4 wills, property, nominations, votes: never delegated.

## Risks we must not hide

- **A signed ticket is only as good as the key.** Until `ticket-signature` lands, the ticket engine (PR 745) is held. Nothing may
  act on a ticket before then.
- **Non-determinism.** The paper says agents can cascade failures. Our answer: a ticket has a count and an amount limit, and a
  failed action stops the run instead of retrying blindly.
- **Trust is earned, not assumed.** The paper's point is that adoption follows confidence, not capability. We measure it by
  whether people confirm or undo, never by how many actions the agent takes.

## Order of work

1. `ticket-signature` (security, due 2026-12-24): the ticket cannot be forged.
2. `revoke-all-one-tap` (security, due 2026-12-28).
3. `ticket-card` (the yes/no card drawn by code): the first thing a person sees.
4. `agent-stack-action` and `scheme-eligibility-fact`: the Stack example, end to end, with no live rail.
5. `agent-audit-view`, `defaults-no-sharing`, `confidence-scaffolding`.
6. `dpi-partner-route` (owner decision, with a lawyer), then `digilocker-read-rail`.

## What is verified and what is not

- Verified from the paper: the vision, the trust layers, the five tiers, the Sitabai journey, the rails it names (Aadhaar,
  DigiLocker, UPI, ABHA), and the authors, which include SPARC, IIT Kanpur, IISc and MIT Media Lab.
- Not verified: the ACDP protocol our earlier spec names, the paper's claim of a 90% task completion target (a goal, not a result),
  and the terms of any government API. Each needs a source before it is built on.
