# Picture first: every area of life starts with a picture, numbers one tap away

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Spec and five slices; the week picture is building. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-04. Status: spec; built in slices (queue items `picture-*`).

## The problem

The money flow picture made the household's money clear at a glance. Every other area of the Wheel of Life still
starts with numbers, forms or a 1-10 score. Numbers daunt most people. A picture is understood in seconds by anyone,
whatever their schooling.

## The rule (one sentence)

Every wheel area opens on **one picture** of the person's own situation, then **one plain line** saying the single
most useful change, then the numbers **one tap away** (`plain-first`, `one-open-action`).

| Layer | What the person sees | Example |
|---|---|---|
| Picture | one diagram, true to scale, from their own data or defaults they correct | where the week's 168 hours go |
| One line | the biggest gap against a healthy floor, as an action | "Give Family & Friends 2 more hours a week" |
| One tap | the numbers, the bands and where they come from | the hours per area, the floor and its source |

## The pictures (one per area, chosen for what people already understand)

| Area | Picture | Built from |
|---|---|---|
| Money | flow of take-home to where it goes (done) | profile, loans, properties |
| Whole week (all areas) | flow of 168 hours to each area | hours the person corrects once |
| Health | rings for sleep, movement and check-ups this week | habits, calendar |
| Career | a ladder: where they stand, the next rung, the gap | career compass |
| Family, partner | time given against the floor, per person | the week picture |
| Growth, fun | a streak calendar | habits |
| Home | a map of renewals and upkeep through the year | renewals desk |

## Interlinked, never a second form

- One fact is asked once and every picture reads it (`ask-by-frequency`). The week's hours feed health, family,
  partner, growth and fun; money feeds the goals; goals feed the calendar.
- An action in one picture shows its consequence in the others: an extra hour of exercise moves the health ring and
  takes an hour from "free".
- The wheel scores can be measured from the pictures (`wheelMeasured`), so the person types less each quarter.

## Systems, not goals (`build-the-system`)

Each picture's one line becomes a loop: the cue (calendar or Today), the smallest step (one hour, one tap), the visible
reward (the picture changes at once) and the weekly review.

## Design

One picture per card, made with the shared engine (`gmSankey`, the rings in `lux.css`, `SXWorld` materials), tokens
only, both themes, finger-sized, readable at phone width, reduced motion respected. No jargon on the picture itself.

## Slices

1. `picture-week`: where the week's 168 hours go, on the Wheel tab (in progress).
2. `picture-wheel-links`: tapping a wheel spoke opens that area's picture (money opens the money flow).
3. `picture-health`: the three health rings from habits and check-ups.
4. `picture-career`: the career ladder.
5. `picture-links`: one change shows its consequence across pictures; wheel scores measured from them.

## Proof

Each slice: a jsdom test, the device audit on its tab, and the one test above all: a person can say what to change this
week from the picture alone, without reading a number.
