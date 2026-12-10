# Borrow the best, by the numbers

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Principle, the ranked catalogue (governance/patterns.json) and the brief hook are in; the todo patterns ship one slice at a time. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Principle `borrow-the-best` (owner, 2026-12-10). The machine-readable catalogue is
[`governance/patterns.json`](https://github.com/rohan2pt0/ai-cloud-cyber-range/blob/main/governance/patterns.json). Every build reads it, and
`governance/tests/test_borrow_the_best.py` holds it.

## The ask

The owner liked Spotify's shuffle and asked for more of the same. Find the best features of the world's most-used apps and suites. Choose them by
numbers and statistics, not by taste. Use what the global community has learned. Take the vital 20%. Make it a design pattern that every next build
follows.

## How a pattern gets in

1. **A number and a source.** We prefer, in this order:
   - company filings (SEC 10-K);
   - peer-reviewed or NBER research;
   - a platform's own published data.

   A vendor blog counts only as a weak signal, and says so.
2. **A place in the Life OS.** Name the screen where it would help a person this week.
3. **A guardrail.** It serves the person's own goal, never time in the app. The calm default stays. A surprise or game layer has an off switch.
   No variable-reward loop on a core path, no guilt, no fake urgency, no hidden cost. A pattern whose guardrail cannot be met is not used.
4. **A rank.** Evidence × reach ÷ effort, each scored 1 to 3. Hard gates (security, privacy, recoverability) override any score.
5. **Adapt the mechanism, never the brand.** No product's name, art, sound or story.

## The vital few (ranked)

| Pattern | From | The number | Where in the Life OS | State |
|---|---|---|---|---|
| Smart default | 401(k) auto-enrolment | Participation 86% vs 37% under opt-in; still +25 points after two years | The right choice already chosen; example data to correct | held |
| Show the total | Best checkouts (Baymard) | About 70% of carts are abandoned; 12% leave when the total is hidden | Base and total before any money action (test276) | held |
| Progressive disclosure | NN/g | At most two levels; the vital few first | Plain words and one action; depth one tap away | held |
| Rings | Apple Watch | Ring-closers: 48% less poor sleep, 57% less stress (correlational); a stand nudge +43.9% (*Science Advances*, 2023) | The three rings on Today | held |
| Endowed progress | Loyalty cards | 34% vs 19% completion when two stamps were given | Set-up and goals start with what we already know marked done | todo |
| Streak with grace | Duolingo | 43 M daily users on a 7-day-plus streak, 15 M on 365-plus (10-K FY2025) | Habits keep a streak; one grace day a week | partial |
| Undo, not "Are you sure?" | Gmail, Apple HIG | Every sent email gets a 5–30 s Undo window, on for every user since 2015 | Tick, archive, dismiss, move | todo |
| One-tap action | Apple Pay, Shop Pay | +18% to 24% checkout conversion (vendor-reported) | Safe, frequent actions are one tap | partial |
| First win fast | Top apps by day-1 retention | Median app retention 26% on day 1, 7% on day 30 | One real win in the first minute, nothing typed | partial |
| Predict the input | Gmail Smart Compose | Over a billion characters a week not typed (2018) | Each field offers its likely value; one tap to accept | partial |
| Year in review | Spotify Wrapped, Strava | 200 M engaged in 24 h (+19%), about 500 M shares on day one | Your year in December, as cards; a shareable card with no private numbers | todo |
| Find and do | Spotlight, Linear, Superhuman | Cmd+K is a convention across Slack, Figma and Linear (teardowns, no trial) | Find also runs actions and shows their shortcut | partial |
| Shuffle | Spotify | A surprise on request, inside a calm default | Thought for today, then rituals and ideas | todo |
| Kudos | Strava | 14 B kudos in 2025 (+20%); photos get 3.1× | One-tap "well done" inside the family circle | todo |

## Out of the box: what the evidence says we must not borrow

- **Infinite feeds and autoplay.** They maximise time spent, and that cuts against principles `calm` and `felt-first`.
- **Variable rewards on a core path.** Slot-machine loops work, and that is exactly the harm. We allow a surprise only on request (shuffle) and never
  for a duty.
- **Streak shame and loss-framed nags.** Duolingo's reach comes with a reputation for guilt. We keep the streak and drop the guilt.
- **Dark patterns.** The FTC and its partners found at least one in 76% of 642 subscription sites and apps (2024). Our count stays at zero.

## Applying it

Every build brief names this principle (`lifecycle/brief.py`) when it touches a screen. The order of work follows the rank. The `todo` and `partial`
patterns are queued under `borrow-the-best`, one slice per pattern, each with a jsdom test, through the `delegate` skill. A pattern changes to `held`
only in the PR that ships its test.

## Sources

- **Defaults:** [NBER: The effect of default options on retirement savings](https://www.nber.org/bah/summer06/effect-default-options-retirement-savings)
- **Duolingo:** [Form 10-K, FY2025](https://www.sec.gov/Archives/edgar/data/1562088/000162828026012494/duol-20251231.htm)
- **Endowed progress:** [Nunes and Drèze, *Journal of Consumer Research*, 2006](https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html)
- **Apple rings:** [Get active with Apple Watch](https://www.apple.com/newsroom/2025/04/get-active-with-apple-watch/)
- **Checkout and abandonment:**
  - [Baymard: checkout flow](https://baymard.com/blog/checkout-flow-ux-optimization)
  - [Checkout conversion benchmarks (vendor)](https://www.woosmap.com/blog/checkout-conversion-rate-benchmarks)
- **Spotify Wrapped 2025:** [Music Business Worldwide](https://www.musicbusinessworldwide.com/spotify-wrapped-campaign-hit-200m-engaged-users-in-24-hours-a-19-yoy-increase/)
- **Strava:** [Year in Sport 2025](https://press.strava.com/articles/strava-releases-12th-annual-year-in-sport-trend-report-2025)
- **Smart Compose:** [TechSpot](https://www.techspot.com/community/topics/gmails-15-year-anniversary-is-no-joke-with-serious-improvements-to-smart-compose-ai-suggestions.252968/)
- **Retention benchmarks:** [Phiture](https://phiture.com/mobilegrowthstack/managing-retention-rate-benchmarks-and-expectations/)
- **Command palette:** [Superhuman teardown](https://blakecrosley.com/guides/design/superhuman)
- **Ethics of engagement loops:**
  - [UX Mag](https://uxmag.com/articles/gamification-or-manipulation-understanding-the-ethics-of-engagement-loops)
  - [Designli, citing the FTC 2024 sweep](https://designli.co/blog/a-deep-dive-on-variable-rewards-and-how-to-use-them)
- **Reversibility:**
  - [Apple HIG patterns](https://developer.apple.com/design/human-interface-guidelines/patterns.md)
  - [Gmail: undo sending](https://support.google.com/mail/answer/2819488)
- **Progressive disclosure:** [overview, citing NN/g](https://en.wikipedia.org/wiki/Progressive_disclosure)
