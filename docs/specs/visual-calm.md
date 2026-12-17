# Visual calm: less to look at, nothing lost

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Measured: Money and Life hold most of the clutter; five slices, Money first. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-05. Status: spec and measured baseline; built in slices (queue items `calm-*`).

## The problem, measured

The Life OS is meant to take load off a person's mind. On a phone it puts load on: the Money tab is 8.6 screens long
with 1,243 words, 178 numbers and 26 buttons before anything is opened; the Life tab is 5.1 screens with 140 numbers.
Two tabs hold 80% of the clutter. (Measured 2026-12-05 with the clutter audit, now
`guiding-map/tests/clutter_audit.py`; the numbers live in `governance/visual_budget.json`.)

## What the best design and the science agree on (by reference)

- **Apple's Human Interface Guidelines:** clarity, deference (the content leads, the interface steps back) and a clear
  hierarchy: one thing is most important on each screen.
- **Google's Material Design 3:** emphasis is rationed (one filled button per view), and detail is revealed progressively.
- **Microsoft's Fluent:** calm and focus; show what matters now, the rest when asked.
- **Cognitive science:** working memory holds about four chunks at once (Cowan); every extra choice slows a decision
  (Hick's law); people recognise more easily than they recall; progressive disclosure keeps the default simple without
  removing power (Nielsen Norman Group); big, near targets are faster to hit (Fitts's law).

## The rule (one sentence)

Each tab opens on **one picture, one sentence and one action**, at most two screens, about 150 words, 12 numbers and
4 buttons on the first screen; everything else is one tap away under a plain heading, and nothing is deleted.

## How, without losing a function

1. **Picture first** (`picture-first`): the tab's picture leads; the numbers it already shows are not repeated in text.
2. **One open action** (`one-open-action`): one filled button; the rest are quiet or folded under "Later (n)".
3. **Fold by frequency** (`ask-by-frequency`): what changes monthly or rarely sits under one line that says when it was
   last updated.
4. **Say it once:** a number shown in one card is never repeated in another; a card that repeats another merges into it.
5. **Calm look** (`felt-first`): tokens only, tonal surfaces, hairline outlines, generous space, one accent.
6. **Nothing lost:** a test lists every function a tab had and checks each is still reachable in two taps or fewer.

## Slices, worst first

1. `calm-money` (2026-12-12): Money from 8.6 screens to 2.
2. `calm-life` (2026-12-16): Life from 5.1 to 2.
3. `calm-ops` (2026-12-18): 14 buttons on the first screen to 4.
4. `calm-today` (2026-12-20): Today to 2 screens, one action.
5. `calm-budget-test` (2026-12-12): a test reads `visual_budget.json` and fails if any tab rises above its ceiling;
   each slice lowers the ceiling.

## Proof

The clutter audit after each slice, both themes, the device audit, and the function-reachability test.
