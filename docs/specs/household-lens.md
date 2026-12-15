# The household lens: every number for the whole family and for each earner

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built: who pays each loan, rupee meters, members and income kinds, the swipe per earner, the vital few card on the Money tab, untracked money, no bare %. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-03. Status: spec; built in slices (queue items `lens-*`).

## The problem

The Life OS shows a number like "Fixed costs 65% High" and stops there. A person cannot act on it:

- **No base.** 65% of what?
- **No rupees.** How much is that, and how far from healthy?
- **No people.** In a family with two or more earners, one picture hides who is short and who pays what. A home
  loan paid by one spouse was charged to the other, which was simply wrong.
- **No way forward.** A red word with no fix.

## The rule (one sentence)

Every number a person sees is told as a **number sentence**:

> **₹1,30,000 a month on fixed costs** — 65% of the household's ₹2,00,000 take-home.
> Healthy is ₹1,00,000–₹1,20,000 (50–60%). **Bring it down by ₹10,000.** The best fix: …

| Part | Always shown | Example |
|---|---|---|
| Amount | in the person's money, through `Intl` with their region | ₹1,30,000 a month |
| Share | as a % **of a named base** | 65% of take-home |
| Band | low, healthy and high, each in money AND % | healthy ₹1,00,000–₹1,20,000 |
| Gap | in money, with a direction | bring down by ₹10,000 |
| Fix | the top fix from `gmRemedies`, ranked by impact ÷ effort; two more one tap away | |
| Why | the source of the band, one tap away (plain-first) | |

A percentage alone, or a percentage with no named base, is a defect. The `lens-no-bare-percent` test counts them on every
tab with fake data; the count only goes down.

## People: one, two or many earners

- `P.members` is a list: `{id, name, role, earner, gross, net, private}`. Today's single profile becomes the first member,
  and `P.partner` becomes the second, read-only migration; nothing a person typed is lost.
- Everything that costs or earns money carries **who**: a member id, or `shared`.
  Loans first (the home loan), then fixed costs, SIPs and goals.
- A **shared** item is split by a rule the family picks once: by share of take-home (default, the fair split), equally,
  or custom percentages.
- A member marked `private` shows only totals to the others: trust is the product.

## The three (or more) views: swipe the card

Every money card is a horizontal swipe (scroll-snap, one finger, dots below, the last view remembered):

1. **Household:** the 40,000-foot view, everyone together. It is the default.
2. **One view per earner:** You, Partner, and anyone else added. Each shows that person's own pay in, their own
   outflows and their share of shared costs. This is where leakage shows: one earner short every month while the
   household looks fine.

The views never disagree: the household is exactly the sum of the members (a test holds it).

## The 40,000-foot cockpit

One screen, opened first on the money tab, with the **five vital numbers** for the household and each member:

1. Saving rate (share of take-home saved or invested)
2. Fixed costs (rent, EMIs, bills)
3. EMI load (all EMIs ÷ take-home, the number lenders use)
4. Emergency cover (months of spending in cash)
5. On track to retire (today's savings against the target for the person's age)

Each is a number sentence. They are ranked by **money at stake**, the gap in money times how much it matters, and the
top one is the **one open action** (`one-open-action`). Everything else folds under "Later (n)".

## Fixes: the world's best practice, applied by code

- The bands and fixes live in the one engine, `REMEDIES` and `gmRemedies(issueId, ctx)`. They are pure code, with
  no AI deciding: trust is the product.
- Each band carries its source and a `where` tag (`global-ready`). Examples: the 50/30/20 budget (global), 3 to 6 months
  of emergency cover (global), an EMI load under 40 to 50% (lenders' rule in India), and the old- vs new-regime home-loan
  interest rules (India only).
- A region switch picks Local (one country) or Global. A person anywhere gets the global bands; a local edition
  adds its own.
- Each fix names its impact in money ("frees ₹8,000 a month") and its effort ("one call to the bank"), so the ranking
  is visible, not hidden.

## Leakage finder

For each member, compare take-home with what is tracked going out. The difference is **unexplained money**:
"₹18,000 a month you can't account for". It shows as its own band in the flow picture, with one fix: track one week.

## Design (Google Material-like, by our tokens)

- Tonal surfaces; one filled action; gradients on flow bands from the source colour to the target colour, built from
  the `--flow*` tokens only; both themes; reduced motion respected.
- Plain words by default; the theory sits under "How we worked this out".
- One finger: every control is finger-sized; the swipe also works by the dots and the keyboard.

## Slices (each one step, built by the open models, reviewed before merge)

1. `money-flow-people`: who pays each loan; flow model with views me, partner and household. (In progress.)
2. `lens-sentence`: one helper `gmLens(metric, scope)` returns the number sentence. The money card's three meters use it.
3. `lens-swipe`: the swipe card on the money card: Household, then each earner, with gradient bands.
4. `lens-members`: `P.members` with migration from `P.partner`; "who" on fixed costs, SIPs and goals; the shared-split rule.
5. `lens-cockpit`: the five vital numbers, ranked by money at stake, with one open action.
6. `lens-no-bare-percent`: the ratchet test across every tab; fix the worst screens first (investment mix, retirement
   gap, loans).
7. `lens-leakage`: the unexplained-money band and its fix.

## Proof

Tests per slice (jsdom), the device audit on the money tab, and one rule above all: a person can say what to change
this month, and by how much in money, without a calculator.
