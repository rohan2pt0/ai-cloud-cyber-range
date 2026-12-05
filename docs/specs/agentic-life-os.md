# The agentic Life OS: the estate does the work, the person approves

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Spec and five slices; capture without typing comes first. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-05. Status: spec; built in slices (queue items `agent-*`).

## The problem

The Life OS shows the right picture and the right next step, but the person still does the work: types numbers in,
remembers to come back, copies dates into the calendar, chases renewals. Every manual step is friction, and friction is
why systems stop running.

## What the world does now (December 2026, cited by reference)

- **Tiered approval is the norm for personal agents.** Read-only actions run alone; reversible actions run with a notice
  and an undo; external, money or irreversible actions wait for a person's yes.
- **MCP is the common tool layer.** An app exposes its data and actions once as an MCP server, and any assistant
  (Claude, Gemini, ChatGPT, a local model) can use them. The protocol includes a person's right to refuse a tool call and a
  way to pause for input. A2A (agent to agent) matters only when several agents work together; one personal agent needs
  MCP first.
- **Identity and audit per agent:** short-lived tokens, a policy check before every tool call, a signed log.
- **Escalate, don't guess:** an agent that meets an ambiguous result or fails twice hands over to the person.

These match SecuRAX's own rules already (`trust-is-the-product`: code decides, AI only proposes; the gateway's rails,
kill switch and audit chain; the rejection pipeline). What is missing is the agent that **does** the work inside them.

## The vital few (80/20), ranked by friction removed

| # | Slice | Friction removed | Built on |
|---|---|---|---|
| 1 | **Capture without typing**: share or forward anything (bank SMS, e-mail, a bill's PDF or photo, a voice note) and the agent proposes the fact it holds (a spend, a renewal date, a due amount) | data entry, the biggest friction | the share sheet, `estate-sms-inbox`, the rejection pipeline |
| 2 | **One approval inbox**: every proposal lands in one list, sorted by risk; read-only runs alone, reversible runs with undo, money or external waits for one tap | deciding and remembering | `one-open-action`, the undo bar |
| 3 | **Recipes that run themselves**: the systems (`GM_SYSTEMS`) fire on a date, a threshold or an event, and act: put it in the calendar, draft the message, set the reminder | coming back, remembering | `CALENDAR`, `GM_SYSTEMS`, `in-the-calendar` |
| 4 | **The Life OS as a local MCP server**: any assistant the person already uses can read and act, through a scoped, expiring consent token | a second app, copying data between apps | the gateway, `one-door`, consent tokens |
| 5 | **The weekly autopilot review**: the agent writes the week's review from the person's own numbers (money, hours, vitals) and proposes three changes; the person taps yes or no | the weekly review nobody does | `progress`, the pictures, `build-the-system` |

Voice is not a separate slice: it is one more input to slice 1.

## The rules every slice follows

1. **Code decides, AI proposes.** No model in the authorisation path. Every proposal passes schema, policy, idempotency
   and audit before it touches the person's data; rejections are counted.
2. **Risk tiers, by consequence** (`friction-by-consequence`): read = runs; reversible = runs with undo and a notice;
   money, external, sensitive or irreversible = asks first with a default; ambiguous = does nothing and asks.
3. **Local-first and private.** Sensitive data stays on the device or the owner's own models; a cloud model sees only
   what the person allowed for that one task.
4. **One off switch** stops every agent at once (the gateway's kill switch), and every action is in the person's log.
5. **Proof by outcome:** minutes saved per week and taps per task, shown in `progress`; the count only goes down.

## Slices and dates

1. `agent-capture` (2026-12-14): share a bank SMS or a bill, get one proposed fact, one tap to keep it.
2. `agent-inbox` (2026-12-18): the approval inbox with the risk tiers and undo.
3. `agent-recipes` (2026-12-22): three recipes that act (renewal to calendar, payday to emergency fund reminder,
   check-up yearly).
4. `agent-mcp` (2027-01-15): a local MCP server over the Life OS data with consent tokens (strong tier: identity).
5. `agent-weekly-review` (2026-12-28): the autopilot weekly review.

## Proof

Each slice: a jsdom or pytest test, a threat model entry for anything that crosses a trust boundary (`threat-model`),
and the measured minutes saved for a person.
