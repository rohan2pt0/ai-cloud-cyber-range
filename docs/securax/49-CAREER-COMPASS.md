# 49 · Career compass: your next step, without betting the house

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built and covered by the UI audit. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Guiding Map → **💼 Career**. The Career screen starts from the person's own answers. It is for anyone, in any country: someone in daily work, a student, someone looking for work, a shop owner or a senior leader.

## Three questions, one at a time, all optional

1. What do you do now? (work for someone, looking, studying, own or daily work, leading people, retired and working)
2. What would you like next? ("I'm not sure" is an answer)
3. What matters most? (more income, steadier work, better hours, more meaning, my own business)

From these the screen shows **Now → Next step → After that** in the person's own words, with three plain proofs of readiness for each step ahead. Free or nearly free steps come first, and nothing assumes an office, a degree, a computer or a payslip. "Not sure" gives a small exploring path. There are no pay bands and no ages: the person may type their own target and date.

## Weighing an offer

Everything uses the person's own currency and typed numbers. No offer table shows until there is an offer.

| Must-have | How it is settled |
|---|---|
| Pays at least what you get today | computed |
| A step up, or clearly leads to the next step | tapped |
| You survive it ending early (savings: 12 months for a contract, 6 for permanent) | computed |
| Fits what matters most to you | tapped |
| A journey you can keep up every day | tapped |
| In writing: pay, hours and notice | tapped |

Any ✗ rejects the offer. Any **?** means "not decidable yet". Offers that pass are compared on weighted good-to-haves. A rise you want from a move is shown only if you type one.

The dated plan (get the offer in writing, know your notice, keep health and life cover, collect proof of work, agree the first 90 days) dates itself from the notice or joining date, shows in **Today → Due now** and can go into the calendar.

## India only

When the profile's country is India (with no country given, the device's own place), offers use the new tax regime (FY 2026-27: nil up to ₹4L, then 5 to 30% bands, rebate to ₹12L with marginal relief, ₹75,000 standard deduction, surcharge and 4% cess), with provident fund, gratuity and fee income (44ADA only after a CA confirms). Elsewhere no tax rule is assumed: the person types what reaches them.

## Your own career file

Under **Have your own career file?** you can load a file that stays on your device and in your backups. It is data only: checked strictly, limited in size, shown as text and never run. You can edit it or remove it there.

```json
{"kind": "securax-career", "v": 1, "unit": "coins a week",
 "ladder": [{"role": "Bake for a neighbour's shop", "band": "3-5", "by": "spring", "proof": ["Twenty loaves the same size"]}],
 "plan": [["oven", "Test the oven with a full batch", ["J", 10]]],
 "gaps": [["costs", "I know what one loaf costs me"]]}
```

Plan anchors: `N` notice given, `L` last day, `J` joining day; the number is days from it. Keep each id for good: it keeps your ticks and calendar entries.

## Proof

- `guiding-map/tests/test_career_anyone.js`: six very different people, nothing India-only elsewhere, the file loads and bad files are refused, ticks are kept, and no ladder can be hard-coded.
- `guiding-map/tests/test19.js`: tax, floor, gates, verdicts, plan in Due now.
- Decision aid, not financial or legal advice.
