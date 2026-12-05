# Field notes, December 2026: what the best builders do, and where it applies here

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Notes taken; seven items queued with dates. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-05. Cues from public posts and articles the owner shared, paraphrased, each with the place in SecuRAX it
improves and its queue item. Claims from posts are leads, not facts: each is checked before it changes anything.

## 1. How the best software factories build with agents

| Cue (paraphrased) | What it means here | Queue |
|---|---|---|
| **Fix the code, not the prompt.** Every correction of an agent becomes a deterministic check (a lint rule, a type, an architecture rule), not another line of prose; code gives the same answer every time, prose does not | `LESSONS.md` and `AGENTS.md` keep growing; each lesson should become a test or lint where it can, and the prose shrink | `corrections-become-checks` |
| **The codebase is a garden; agents copy the weeds.** Workarounds and dead code look like the house pattern and spread | delete dead code and old patterns first, so the open models copy good ones | `corrections-become-checks` |
| **Ban what needs nuance; ban most comments.** Agents justify hacks in comments; lint errors force the root-cause fix | a lint rule over defensive comments in `ops.js` hacks (timeouts used to paper over ordering) | `corrections-become-checks` |
| **Review the proof, not the diff.** Reviews look at screenshots, videos and diagrams from the agent running the real app; a feature map from the user's point of view names every place | every build PR carries phone screenshots in both themes and the clutter numbers; `features.json` becomes a user's sitemap | `review-the-proof` |
| **Most tokens go to verification.** Property-based UI tests and formal checks became cheap with agents | property tests for the money model (household = sum of members, never negative) | `review-the-proof` |
| **An agent may only learn from evidence.** A lesson is admitted only if it points to a saved run; each has a death condition (it dies when a later run contradicts it) | each lesson carries its evidence (a run or test) and an expiry | `corrections-become-checks` |
| **The system debugs itself after every run.** Count every step by kind (on the target, analysis, paperwork); in one long run only 17% of steps touched the target | autobuild and the dispatcher count steps by kind and show the share that changed the product | `agent-step-accounting` |
| **The cost of an agent is steps x context.** About 83% of one bill was the model re-reading its own memory | short sessions, small briefs and a lean always-on context are the biggest saving (already our rule); measure it | `agent-step-accounting` |

## 2. Small teams at a billion: what they actually did (not the headcount)

The posts note that most of the 25 smallest teams ever valued at $1 billion got there after January 2023, and that
headcount is now a cost to justify, not a sign of ambition. The articles agree the transferable part is not being small
but what the small teams did (survivorship bias is real: most tiny teams fail):

1. **One hard problem, done far better than anyone** (focus beats breadth).
2. **Product quality over feature count;** relentless execution with paying users from early on.
3. **Charge from day one** where possible (one image company grew to large revenue with a tiny team and no outside money).
4. **Talent density and leverage:** a few people with AI tools doing what large teams did; output per person is the metric.
5. **Fast loops with real users:** ship, watch, fix, weekly.

For SecuRAX (one person plus agents): pick the one wedge (`who-is-it-for`), freeze the rest (`scope-freeze`), measure
value per hour of the owner's time, and put real users in front of it early (`five-outside-users`). Queue `small-team-playbook`.

## 3. Security cues for the CISO kit (Vantage) and the range

| Cue | Where it applies | Queue |
|---|---|---|
| **Quantum-safe payments for Indian banks:** every payment rail (UPI and IMPS, NEFT and RTGS, SWIFT, mobile and web) carries cryptography to migrate; four questions per rail: which algorithm protects it, how long its data must stay confidential, who owns the upgrade, can it switch algorithms without a redesign | a PQC readiness card in Vantage that asks the four questions per system and ranks by data lifetime; reuses `governance/crypto.py` | `pqc-four-questions` |
| **Detecting an open-source AI penetration-testing framework in Microsoft environments:** known techniques, run faster and at higher volume; hunting signals across web servers, sign-ins, directory, cloud and outbound calls to AI APIs; automate first containment; one indicator proves nothing | a detection pack in the cyber range and a threat-news card in Vantage, cited by reference to the vendors' published hunting guidance | `ai-pentest-detections` |

## 4. Compute on demand

A post says GPUs can now be rented from inside an AI chat, with quotes up front and automatic shutdown. This may lower the
effort of the `sovereign-ai-ladder` step 2 (rent before buying). Unverified: check who runs it, where the data goes, the
price against Indian GPU clouds, and the off switch, before using it with any private data. Queue `gpu-in-chat-check`.
