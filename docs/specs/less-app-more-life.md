# Less app, more life: the strategy for an autonomous system people barely notice

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Strategy set: ambient, glance, depth; evidence first. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-05. Status: strategy; it orders `visual-calm`, `picture-first`, `agentic-life-os` and the friction budget.

## The reframe (first principles)

The Life OS exists to take work off a person's mind. So **success is less time inside the app, with life measurably
better**, not more engagement. Decluttering screens is necessary but not enough: the biggest cut in friction is the
screen the person never has to open.

## Three layers, by how often a person meets them

| Layer | Share of contact (goal) | What it is | Built from |
|---|---|---|---|
| **Ambient** | about 80% | the estate comes to the person: one weekly message with the one action, entries in their own calendar, sharing a bill or SMS from any app | `in-the-calendar`, web push, the share sheet, `agent-capture` |
| **Glance** | about 15% | Today is the only home: one picture, one sentence, one action, then done | `picture-first`, `one-open-action`, `visual-calm` |
| **Depth** | about 5% | every number, source and setting, one tap away under plain headings, nothing deleted | progressive disclosure, How we worked this out |

## What research and the field agree on (by reference, December 2026)

- **Progressive disclosure** cuts mental effort without removing features, if hidden detail keeps a clear cue to find it
  (Nielsen; Interaction Design Foundation; Monzo's transfer flow is a known finance example).
- **AI fatigue is real.** Proactive suggestions that interrupt instead of help are the main complaint; people want
  control. The answer is **graduated autonomy**: per area, the person picks suggest only, act with undo, or act alone,
  and the estate tracks how often they correct it (correction rate).
- **Lessons from failed assistants:** never overconfident, always easy to dismiss, always says what it did and how to
  undo it, and acts only inside permissions the person set.
- **Interfaces that adapt:** what a person uses rises, what they never use folds away, on their device only.

## Two budgets, one design

| | Worst resources (no Claude, no money, offline phone) | Best resources |
|---|---|---|
| Capture | paste or share a message; rules read it (exists today) | a private on-device model reads bills, photos and voice |
| Nudges | calendar entries the person imported once | a weekly message plus a home-screen widget and voice |
| Adapting | on-device counts fold what is not used | the same, plus a monthly 5-person usability round |
| Building | rules and templates; the hourly open-model builder | Claude for design and review, a designer's pass, native apps |

The worst-resource column must always work: it is the floor (`amoeba`, `trust-is-the-product`, the continuity test).
Everything in the best column is an upgrade on top, never a dependency.

## How we know it worked (the north star)

1. **Minutes a week** the person spends in the app to keep life on track: goes down.
2. **Life vitals**: the seven bars move towards healthy.
3. **Correction rate** of the agent's proposals: goes down.
4. **Taps** for the top ten journeys (`friction-budget`) and the **clutter** per tab (`visual_budget.json`): go down.

## Order (80/20)

1. Evidence first: on-device usage counts and three real people (owner, partner, a parent) doing one task each.
2. Today as the only home, and the weekly message: the ambient layer.
3. The Money and Life declutter (`calm-money`, `calm-life`).
4. The autonomy dial per area, with the correction rate.
5. Speed on a mid-range Android, larger text, Hindi and Marathi.

## What the credible research says, and the rule each one sets (added 2026-12-05)

| Source (by reference) | Finding | Our rule |
|---|---|---|
| Accenture Consumer Pulse 2026 (25,590 people, 16 countries) | 85% want to decide together with their agent; only 9% want it to act alone, even within their own limits | The autonomy dial starts at **suggest** for every area; "act alone" is opt-in, area by area |
| Adobe, agentic AI acceptance curve | people's top worries are privacy (53%) and accuracy (52%); users report about 56 hours a year saved on tasks such as money management | Every proposal shows **where it was worked out** (on this device or not) and **how sure** it is, with its source one tap away; our north star counts hours saved a year |
| Microsoft HAX: 18 Guidelines for Human-AI Interaction (tested against 20 products with 49 designers) | group the rules by moment: at first use, during use, when the AI is wrong, over time | A checklist test for every agent feature: says what it can do and how well; fits the moment; easy to dismiss and correct; explains why; learns cautiously; one switch for everything; tells you when it changes |
| MIT doctoral research on habit formation | prompts tied to the exact moment of the behaviour built habits faster than prompts on a timer or at random | Cues fire on the **moment** (payday, a bill arriving, opening the money tab), not on a fixed clock |
| Brookings summary of a 2,000-person experiment (2026) | self-control problems drive about 31% of social media use | No engagement tricks anywhere: no streak pressure, no infinite feeds, no red badges; less time in the app is the goal |

Still to read (the searches did not reach them): McKinsey, BCG and Bain on agentic AI for consumers; Google's People + AI
Guidebook; Apple's guidelines for machine learning; Indian institutes' work on design for first-time digital users. Queue
`research-round-2`.

## The Life OS as a whole: what wellbeing research says to change (added 2026-12-05)

| Source (by reference) | Finding | What changes in the Life OS |
|---|---|---|
| Gallup, five elements of wellbeing (study across 150+ countries) | five universal areas: career, social, financial, physical, community; 66% do well in at least one, only 7% thrive in all five | The wheel moves from **8 areas to 5**, grouped by Gallup's elements (data kept, areas merged): Career & purpose, Money, Health, People (family, partner, friends), Community & home. Fewer choices, a research-backed shape, and "thriving in all five" becomes the long goal |
| McKinsey Health Institute, holistic health (19 countries; 30,000 employees in 30 countries) | health has four dimensions: physical, mental, social, spiritual. Enablers predict holistic health about 14 times more than demands do. Sleep and time in nature matter, outside any health system | The Life OS **adds enablers instead of policing demands**: every fix names a resource to add (sleep, a walk outside, an evening with people, a free hour), never only something to cut. "Time outdoors" joins Rest. Purpose (the spiritual dimension) sits in Career & purpose |
| McKinsey Health Institute | burnout and wellbeing are separate: about 9% "stretch", doing well while burning out | A separate, kind **burnout signal** (short sleep, long work and little rest in the same week), never folded into one score |
| Bain, Elements of Value (45,000 consumers) | saving time, reducing effort and avoiding hassles drive loyalty; emotional elements are worth about 50% more than functional ones | Every screen also says **what is fine** ("You're covered for 4 months"), so the app reduces anxiety, not only lists problems; the weekly message leads with one reassurance and one action |

Still to read: BCG on financial wellbeing, MIT AgeLab, IIT Bombay's design school on first-time digital users, Google, Apple
and Samsung design research. Queue `research-round-2`.
