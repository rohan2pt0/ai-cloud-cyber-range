# 49 · Career compass: your next step, without betting the house

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built and covered by the UI audit. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

SecuRAX app → **💼 Career**. The Career screen starts from the person's own answers. It is for anyone, in any country: someone in daily work, a student, someone looking for work, a shop owner or a senior leader.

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

## Find work

**More, then Find work** (or the button under Your options in Career) takes a person from a resume to an offer, one next step at a time.

1. **Say where you are now.** No job, on contract, permanent, own work or studying. The same offer is judged differently for each.
2. **Bring your resume once.** Choose a PDF or Word file, or paste it. Nine plain checks say what employers' software may not read, and the fix. Save it as a clean PDF or a LaTeX file.
3. **See what fits.** The app reads employers' own public job lists (Greenhouse, Lever, Ashby) and matches them on the device, with the reasons. Official government pages and the big portals open with the search filled in.
4. **Apply with answers ready.** Each answer is one tap to copy, and it first suggests asking someone inside for a referral. Paste the form's own line ("JPG, 20 to 50 KB, 200 x 230 pixels") and any photo, signature or paper comes out at that type, size and shape; several photos become one PDF. On a computer, a bookmark fills the boxes it knows. The person checks, presses Submit and makes any payment.
5. **The best few first, then more.** Three good applications a day, never more than two in a row from one employer, then a quick wave of five for anyone who wants more chances.
6. **Know what needs you.** Each application is tracked, with one follow-up after a week, a one-page cheat sheet for the next round (what they want against what you have, your first 60 seconds, your proofs, likely questions, free lessons for the gap) and a verdict on the offer.

What it does not do: sign in to a portal, press Submit, pay, or fetch from DigiLocker (that needs a registered partner organisation; queue `dpi-partner-route`). The job lists are mostly technology and finance employers. The threat model is `find-work`.

## Beat the odds

**More, then Beat the odds** asks two things, who it is for and what pulls them, and then decides: one main route, one safety net that uses the same preparation, and one step for this week. It never shows a list of careers. The routes today are engineering (IIT, NIT and the state exam as one preparation), medicine, civil services (central and state together), a tuition-free master's abroad, work first, and for a school child, keeping doors open.

Each route carries two or three lawful moves most people miss, from official figures. From JoSAA's round 5 list of 2026: the last IIT B.Tech seat went at rank 18,637, and at 29,824 for girls; at NIT Nagpur the last open seat went at 53,933 for home-state students and 45,437 for others.

Every route also says, while the person is calm, the early sign that it is going badly and what to do that day, what to do if it goes better than planned, and when the plan is looked at again (principle `decide-for-life`, held by `guiding-map/tests/test_decide_for_life.js`).

**The daily word.** The site's daily build reads the notice pages of JoSAA, NTA, UPSC and the medical admission cells (`intel/oddswatch.py`) and the app shows at most two new notices for the person's own goal. A notice is a link; it never changes a plan or a number by itself. DigiLocker is not needed: when the partner route opens (queue `dpi-partner-route`), certificates can fill the "True for us" answers.

**A JEE rank.** The JoSAA round 5 figures of 2026 place a rank on one line: inside the IIT seats from round 1 or round 5, on the girls' list, inside the home-state NIT seats, inside the other NIT seats, or past the seats counted, when the state exam comes first. It asks only a rank and claims that are true (girl, Maharashtra home) and invents no marks, because the official list gives ranks only.

**A medical seat in Maharashtra.** The closing ranks are counted from the State CET Cell's own 2026 allotment lists for government-run colleges (rounds 1 and 3) and private ones (to stray round 2). The app places a score or rank on them, then shows only the extra claims the family says are true (EWS, defence, hilly area, Karnataka border), each with its papers and what it was worth. In 2026, for an Open candidate:

| Claim | Last rank after round 3 | Worth about |
|---|---|---|
| Open, no extra claim | 51,356 | |
| Hilly area | 57,884 | 6 marks |
| EWS | 77,272 | 24 marks |
| Parent ex-defence (D1) | 1,16,420 | 40 marks |

Marks are estimates: the official lists give ranks only. A mock-test line shows where the scores are heading, at half the present pace and with a range.

**A sport for a child.** Six sports are ordered by age, crowd, posts seen in 2026 notices, cost and what they give for life. The weights are a rule of thumb. Spending is held to a tenth of what the home has left each month, or a twentieth until savings cover six months.

A route is shown only when an official rule supports it, and the screen says plainly that a false certificate loses the seat and can be a crime.

## Proof

- `guiding-map/tests/test_best_odds.js`: the ranks, each route's worth, the mock line, one whole plan for each of twenty people, the child's plan, and no Indian rule shown elsewhere.
- `lifecycle/tests/test_oddswatch.py`: only real notices, on the source's own hosts.
- `guiding-map/tests/test_find_work.js`: the resume, the match, hostile job lists, the form filler, the tracker and each situation's verdict.

- `guiding-map/tests/test_career_anyone.js`: six very different people, nothing India-only elsewhere, the file loads and bad files are refused, ticks are kept, and no ladder can be hard-coded.
- `guiding-map/tests/test19.js`: tax, floor, gates, verdicts, plan in Due now.
- Decision aid, not financial or legal advice.
