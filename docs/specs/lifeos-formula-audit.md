# Life OS formula audit (2026-12-16)

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🔴 Not built yet.** An audit, not a build (2026-12-16): 47 Life OS findings ranked by risk, reach and effort, with five fix slices; the light turns green as queue lifeos-formula-fixes ships them. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

A read-only audit of the Life OS numbers: the formulas, the words around them, what the app asks twice and what it
could work out alone. The owner asked for it on 2026-12-16: "many logical and dynamic formula errors ... make it as
autonomous, accurate, logical and smart as it can be, with the least friction; 80/20."

No app code was changed. Every finding below was read off the rendered screen in jsdom (the same set-up as
`guiding-map/tests/test338.js`) and recomputed by hand. All profiles are fake.

**The vital few come first.** The table is ranked by risk × reach ÷ effort. The first nine rows (9 of the 47 findings, about 20%) are the vital few; slice briefs for them follow the table.

Not reported here, because work already in flight or merged covers it: ages from birth dates (`gmAgeOf`, `yrsSince`,
`ageNow`; queued as age-everywhere), the Life map's two number forms (`lifeos-ask-once-numbers`), system-sheet
checkboxes, Goals "Builds on" and the pre-mortem, and what #698, #700, #703 and #705 already fixed.

## How it was tested

Three fake profiles, loaded into `localStorage.sovP` the way `test338.js` does, with every tab rendered and every
fold opened:

| Profile | What it holds |
|---|---|
| **India couple** | You: born 1988-07-20 (38), gross ₹2,50,000 a month, take-home ₹1,80,000. Partner: born 1990-02-11 (36), gross ₹1,20,000, take-home ₹90,000. Spending ₹1,10,000 a month (not counting EMIs). Savings ₹6,00,000. Investments ₹45,00,000. Balances: EPF ₹9L, PPF ₹4L, NPS ₹2L, funds ₹12L. Home loan ₹50,00,000 left at 8.5%, 240 months, EMI ₹43,391 (the amortisation formula gives ₹43,391.16, so the inputs agree). One child, born 2019-09-01 (7). Saving target 25%. |
| **Global** | The same shape in USD, country United States, region set to Global. |
| **Edge** | Born 40 years ago today; every money field 0; no partner, no child, no loan; saving target 0. |

The tabs rendered were Today, Map, Pillars, Scorecard, Plan, Growth, Money, Shield, OKRs, Wheel, Kids, Life map,
Career, Ops, Systems, Inbox and Ask, in both the full view and the calm view. No page errors came up. Layout was not
part of this audit, so Playwright was not needed.

**Reach** is a rough count of who sees the problem: **all** (every profile with numbers), **most**, **two earners**,
**loan holders**, **parents**, **Global** or **edge** (empty or unusual profiles).

## The findings, ranked

Category: **A** a calculation error, **B** a description that misleads, **C** a fact asked again or not worked out,
**D** something that changes nothing or repeats, **E** an automation gap. Size: **S** under half a day, **M** a day
or two, **L** more.

### The vital few (the 20% that gives 80%)

| # | Cat | Where | Evidence (input → shown → correct, why) | Fix in one sentence | Reach | Size |
|---|---|---|---|---|---|---|
| F1 | A | Money (calm hero "Do this next"), Money health; `ops.js` 2998 (`need`), 4975 (Ops "Derived"); text at 5146 | Two earners, no cover → Money's hero says "Life cover is ₹4.94 crore short … Buy term cover of ₹4.94 crore … about ₹70,571 a year". The Life map and the Map say **₹3,50,00,000** for you. ₹4.94 crore is both earners' needs added together (10 × ₹30L + ₹50L of loans = ₹3.50 Cr for you, 10 × ₹14.4L = ₹1.44 Cr for your partner), shown as **one** policy priced at **your** age. Ops "Derived" also says ₹494L, and its note calls the rule "11×" while every formula uses 10×. | Need per person (`gmTermNeed` for each earner), two quotes on two lives, the same figure on every screen, and the "11×" note changed to 10×. | two earners | S |
| F2 | A/B | Money: vital few, meters, Prime step 5, the four-number budget; `ops.js` 4174 (`save = net − living − emi`), 4604; `index.html` 1304, 1312 | Nothing typed for SIP or emergency fund → "Saving & investing ₹1,16,609 a month **Healthy** 43%" and step 5 ✓ "43% vs 25% target". The **same card** says "₹1,16,609 a month **not tracked**", and Ops "Derived" says "Savings rate **0%**". Because the leftover is counted as saved, "Guilt-free ₹0 a month **Low** … add ₹54,000 a month" shows for **every** profile with no plan typed. The truth is that the saving is **unknown**: only the EPF deduction and typed SIPs are known. | Count only known saving (typed SIP and emergency-fund transfers, plus the EPF deduction when known); show the rest as "not tracked: is this saved?" with one tap, and keep the saving rate, step 5 and guilt-free out of any verdict until it is answered. | all | M |
| F3 | A | Money: vital few (`ops.js` 4191), meters (4605), four-number budget (`index.html` 1325, 2741), "What you really spend" | One fact, four values, all called "fixed": the vital few say "Fixed costs ₹1,10,000" (living costs only); the meter says "Fixed costs ₹1,53,391, 57%" (living + EMI); the four-number budget says "Fixed bills, EMIs included **16%** ✓" (16% = ₹43,391 ÷ ₹2,70,000, the EMI alone) and gives a ✓ against a 50–60% band, then "your split is inside the healthy bands"; "What you really spend" says "fixed ₹43,391 + variable ₹1,10,000". | One definition (spending + EMIs until bills are listed, then the listed bills) read by every card from `gmMoney()`. | all | S |
| F4 | A | Money "not tracked" line (`ops.js` 4702–4704); Prime step 1 (`index.html` 1289) | The same card: "Put ₹1,16,609 a month into the emergency fund until it holds 6 months of spending (**₹6,60,000, ₹60,000 to go**)" and, one row up, "Emergency fund … **₹3,20,346 short** of six months" (target ₹9,20,346). ₹6.6L = 6 × spending without the EMI; ₹9.2L = 6 × (spending + EMI). An EMI must be paid in a bad month, so ₹9,20,346 is right. Step 1's one-month starter fund (₹1.1L) also leaves out the EMI (it should be ₹1,53,391). | Read `gmMoney().buffer` (target and months) in the not-tracked line and in step 1, never `P.exp × 6`. | loan holders | S |
| F5 | A | Money / Life map vital few "On track to retire" (`ops.js` 4194, 4213–4221); Career "SIP needed" (`ops.js` 10089–10094); "Two of you" retirement row | The vital few: "Target ₹1,15,44,000 **by now** (2.6× a year's pay) · ₹1,00,44,000 to go: **₹38,045 a month until 60**". That spreads **today's** benchmark gap over 264 months with no growth, so it reaches today's benchmark at 60, not a retirement. Career, with the same person: "SIP needed every month (10% return) **₹1,04,151**". Two of you: "need ₹78.0L by 38" (your pay only), while the vital few use household pay against your balance only (₹1.15 Cr). Three numbers for one question. | One retirement engine (Career's `needs()`: corpus at retirement age, future value of today's pot, SIP by the annuity formula), read by the vital few, Two of you and Career, with the benchmark base (yours or the household's) said in words. | all | M |
| F6 | A/C | Career "Worst cases" (`ops.js` 10089 `emi = num(h.emi)`; `CAR_FROM_P` at 9990 has no `house.emi`) | Profile EMI ₹43,391 → Career shows "Monthly gap if your pay stops (expenses + EMIs − spouse income) **₹20,000**" and "Runway on the emergency fund **30.0 months**". Correct: ₹1,10,000 + ₹43,391 − ₹90,000 = **₹63,391** and ₹6,00,000 ÷ ₹63,391 = **9.5 months**. "In-hand must be at least ₹1,24,151" should be ₹1,67,542. Career also asks for the EMI again in its own field. | Fill `house.emi` from the profile's lasting EMIs (`gmLastingEmi`), and show it as "from your profile" like the other fields. | loan holders | S |
| F14 | A | Money health "Add a super top-up" (`ops.js` 3165, 3000–3008) | Health cover ₹0 → "Add a super top-up of ₹15.0 lakh … about ₹2,250 a year. Set its deductible at your base cover". The base cover is ₹0, so the deductible is ₹0: that is a base policy, not a super top-up, and a family floater of ₹15L costs many times ₹2,250 a year (premium unverified here: get quotes). | With no base cover, recommend a base family floater first, priced from its own editable assumption, and offer the super top-up only above a base that exists. | most | S |
| F18 | A/B | Pillars "Debt Avalanche" (`index.html` 1350) | A home loan at 8.5% and nothing above 10% → "Debt Avalanche **14%**". The formula is (1 − debt ÷ (debt + investments)) × 30: it ignores the rate and caps anyone with a home loan at 30%. On the same tab, Prime step 3 says "No loans above 10% — clear." | Measure what the avalanche is about: the balance of loans at or above 10% (100% when there are none), the same test as step 3. | loan holders | S |
| F20 | A/B | Life map "Children" (`ops.js` 2180–2191), Kids (`ops.js` 9954–9960), Ops "Derived" (`ops.js` 4991) | Child aged 7, degree ₹25L today: the Life map says "₹25,854 a month, **stepped up 10% a year**", the Kids tab "₹26K", Ops "₹25,974". These are three formulas (annuity-due on a future value rounded to ₹71L; ordinary annuity on ₹71.3L; annuity-due on ₹71.3L). All three are **level** SIPs. A SIP stepped up 10% a year would start near **₹17,400**. The Life map also has "₹25L today" hard-coded in the sentence, so a typed ₹40L still reads ₹25L. | One `gmEduSip(cost, years)` used by all three screens, the cost in the sentence read from the input, and the words matched to the formula: either "the same each month" or a real step-up. | parents | S |

### The rest, ranked

| # | Cat | Where | Evidence (input → shown → correct, why) | Fix in one sentence | Reach | Size |
|---|---|---|---|---|---|---|
| F8 | C/A | Life map "What you own", Two of you, Money mix (`ops.js` 1673, 3015) | Investments ₹45L in My numbers, balances adding up to ₹27L. The Life map shows "Funds and stocks ₹30,00,000"; Two of you shows "Mutual funds and stocks ₹12.0L"; the unexplained ₹18L is counted as equity in the Money mix. | When balances exist, the total is their sum; any typed total above it shows as "not split yet: ₹18L" until the person says what it is. | most | S |
| F17 | E | Money, Savings levers "Pick the cheaper tax regime" (`ops.js` 14992–15004) | Old-regime deductions start at ₹0, and the comparison covers the first earner only. The app already knows the home-loan interest (₹50L × 8.5% ≈ ₹4.25L a year; Income-tax Act 1961 s.24(b) caps a self-occupied home at ₹2L) and that EPF is running (s.80C, ₹1.5L cap). The verdict here does not change (new ₹4,75,800 against old ₹6,08,400 with ₹3.75L of deductions), but a smaller salary and a bigger loan would flip it. | Pre-fill the old-regime deductions from the loans and balances (editable), and compare for each earner. | most | S |
| C1 | C/E | Profile loans; data check "How many months are left …" (`ops.js` 1720); `remMonths` at 2539 | Months left is asked, though `gmRemMonths(remaining, rate, EMI)` works it out (₹50L, 8.5%, ₹43,391 → 240). The balance and months left never move: a year later the screens still read ₹50,00,000 and 240. | Work out months left (or the EMI) from the other three, store the date the balance was true, and roll the balance and months left forward each month by amortisation. | loan holders | S |
| F23 | B | Money / Life map vital few (`ops.js` 4242 with `gmLens`) | Saving ₹1,16,609 → "Healthy ₹40,500 to ₹54,000 · within the band" (it is above a floor). Fixed ₹1,10,000 → "Healthy ₹1,35,000 to ₹1,62,000 · within the band" (it is below a ceiling). A floor and a ceiling are shown as a range. | Use the meter's own words: "at least ₹40,500" and "up to ₹1,62,000". | all | S |
| F25 | B | Money "Where the money goes" picture against "Numbers as a list" (`ops.js` 4652, 4680) | The same EMI: **12%** in the picture (base: gross ₹3,70,000), **16%** in the list below (base: take-home ₹2,70,000). The list does not show its base or total. One-base-and-total is broken on one card. | The list uses the picture's base, and both name it: "% of ₹3,70,000 coming in". | all | S |
| D5 | D | Money: the vital few, the meters, "What we must earn", the four-number budget, Prime steps 0 and 5 | The saving rate and fixed costs are restated five times on one tab, with three different values today (F2, F3). | Once F2 and F3 are fixed, drop the four-number budget's two bars (the meters show the same thing) and keep its one-line verdict. | all | S |
| F9 | A | Life map "Parents" (`ops.js` 2139, `saneNum` at 6986) | Parent age left empty → "Parents · eldest **30** … Under 70: get the senior policy in force now". `saneNum` clamps an empty field to the lowest sane value. | Empty stays empty: hide the block, or ask the one fact. | most | S |
| F19 | A/B | Scorecard and Pillars "Financial independence progress 14% of ₹3.30Cr" (`index.html` 1316–1318, 1375); Career (`ops.js` 10092) | Scorecard: 25 × today's yearly spending (4%, "about 95% success over 30 years", which is US data) = ₹3.30 Cr. Career: ₹13.59 Cr at 60 (3.5%, 6% inflation). Neither says which rupees it uses. At Career's 3.5%, today's-rupee target is **₹3.77 Cr**. Both leave out EMIs that outlive retirement. | One FI figure at one withdrawal rate (Career's 3.5%), shown in today's rupees with the at-60 figure one tap away, read by both screens. | all | M |
| F15 | B | Money health header (`ops.js` 3097 `mhHead`) | "cover +₹5.09 crore" = ₹4.94 Cr of life cover + ₹15L of health cover added together: two kinds of cover, one number that means nothing. | Show each cover on its own line, never summed. | most | S |
| F21 | A | Plan, 90 days (`index.html` 2575) | "Insurance gaps closed (₹10L health + adequate term)" while Money health asks for a ₹15L floor for three people. | Read the floor from Money health (`floor`). | most | S |
| F22 | A | Money "What we must earn" (`ops.js` 15250–15253) | "In 3 years ₹2,44,000": the whole spend, EMI included, grows 6% a year. An EMI is fixed in rupees: (₹1,10,000 × 1.06³ + ₹43,391) ÷ 0.75 = **₹2,32,537**. Over 10 years the gap is larger. | Grow the spending only; keep EMIs flat until each loan ends. | loan holders | S |
| F12 | A/B | Global mode: every money screen (`gmRupee` at `ops.js` 4136, local `rs`/`needRs`/`fmt` helpers: about 26 + 24 call sites) | A USD profile in Global mode reads "Target ₹8,31,600 by now", "Healthy ₹51,000 to ₹1,02,000", "Each bar is ₹10 lakh". The values are dollars with a rupee sign and Indian digit grouping. | Send every money format through `gmRs` (Intl with `P.cur` and the person's region) and add a test that a USD profile shows no ₹ sign. | Global | M |
| F16 | A | Tax (`taxNew`/`taxOld`, `ops.js` 10023–10041) | No marginal relief on the surcharge. At ₹50,10,000 taxable (new regime) the app gives ₹12,38,952; with marginal relief the tax is ₹11,33,600, so it is **₹1,05,352 too high**. The same happens just above ₹1 Cr and ₹2 Cr (and ₹5 Cr in the old regime). The product is meant for high earners, so this matters. | Add marginal relief at each surcharge line (the extra tax may not exceed the income above the line). | high earners | S |
| F10 | A | Edge profile: Map, Scorecard, Wheel, the four-number budget | Saving target 0 → the savings measure divides by its goal of 0 → "Finance **NaN**", "**NaN** /100", "Finances **NaN**/10". Take-home 0 → "**NaN%** of what comes in". | A goal of 0 falls back to the 15% floor; a base of 0 hides the bar and asks for the number. | edge | S |
| F27 | B | Life map "What you own" | A home loan with no flat entered: "What you own before loans … Net worth (after loans): ₹51,00,000", the same figure, so "after loans" is not true. (A data check asks for the flat; the label still says something false.) | While the loan has no flat, say "home loan ₹50L left out until you add the flat". | loan holders | S |
| F28 | B | Wheel "Measured from your numbers"; Pillars bars (`index.html` 2044, 2205) | Saving 43% and 3.9 months of buffer → "Finances 2/10 from your numbers". `combinedPct` is half the number and half the plan boxes ticked, so it is not measured from the numbers alone. | Base the measured score on the numbers only, or rename it "numbers and steps ticked". | all | M |
| F31 | B | Pillars "Emergency Fund" system text (`index.html` 1341, 1344) | "SEBI/AMFI-aligned parking mix ≈ 30% savings / 30% FD / 40% liquid": no such SEBI or AMFI guidance could be found (**unverified attribution**). "Sweep-in FD ~6.5–7.5%" is a dated rate (**unverified**). | Drop the regulator attribution (call it a rule of thumb) and drop the rate, or date it. | most | S |
| F33 | B | Levers, glossary and Career tax notes | The app says the Income-tax Act 2025 applies from 1 April 2026, yet cites the 1961 Act's section numbers (24(b), 80C, 71(3A), 44ADA, 87A). Mapping the new numbers is **unverified** here. | Cite each rule by topic, with the 1961 number marked "(1961 Act)" until the 2025 Act's numbers are checked. | most | S |
| F30 | B | Money mix "monetary policy committee" (`ops.js` 2938–2950) | "Tilt = (1 − real rate) × 2.5" has no source. Repo 5.5% (7 Oct 2026) and CPI 6.09% (Oct 2026) are **unverified** here. | Name the tilt as the app's own heuristic with its reason, and keep the published figures' source and date check. | most | S |
| F7 | A | Money mix against Life map (`ops.js` 2913–2930 against the Life map funds row) | Money: "equity 69% · target 64% · inside the band: nothing to do". Life map: "Funds are 58.8% … ₹1,62,000 more reaches the 62% target for age 38". Pillars: `eq = clamp(40, 75, 100 − age)`. Two shares on different bases and three targets, with opposite advice. | One equity share (Money's definition) and one target (`gmMhTarget`) on every screen. | most | M |
| C6 | A | Career (`car()` at `ops.js` 9992–10004) | A Career field typed once keeps winning ("its own value stays"); if spending later changes in the profile, Career keeps the old figure. | Profile values win; a Career edit writes to the profile (one store). | Career users | S |
| C7 | E | Shield "If one thing failed tomorrow" | "0 of 9 closed": questions start blank though the app knows term cover ₹0 and health cover ₹0. | Pre-answer from the data ("No: ₹0 of term cover") and leave the person to confirm. | most | S |
| F34 | B | Today "Your next step" against Money and Shield | Today puts "Password manager installed" first (the lowest layer). Money's hero and Shield's risk officer both call no term cover, with dependants, the biggest risk. | Owner decision: let an uninsured earner with dependants outrank the identity layer, or say on Today why it does not. | two earners | M |
| F11 | B | Edge profile, Prime steps 1 and 3 | Spending 0 and savings 0 → "Target ₹0. You hold ₹0." ✓ done. | A step with no inputs reads "add your spending", not done. | edge | S |
| D2 | D | Plan 30/60/90 | "Emergency fund ≥ 1 month of expenses" and "→ 3 months" are shown while 3.9 months are held. | Hide goals the numbers already meet (or tick them). | most | S |
| C4 | C | Money health "Your city: Metro / Tier 2 / Smaller" | The profile already holds the city. | Work out the tier from the profile city (a short list of metros), editable. | most | S |
| C8 | C | Prime step 2 "Capture free money (EPF) · Tap to mark confirmed" | An EPF balance of ₹9L is known. | Pre-tick it when an EPF or NPS balance exists, and say so ("EPF is running: ₹9L"). | most | S |
| F24 | D | Money meters (`ops.js` 4625) | "Low: ₹54,000 to ₹94,500 (20–35%) · ₹54,000 to ₹94,500 (20–35%)": the band is printed twice. | Print it once. | all | S |
| F26 | B | Money meters in the Household view (`ops.js` 4612) | "57% of your take-home · You 57%" while the base is the household's ₹2,70,000. | Say "of the household's take-home" in the Household view. | two earners | S |
| F32 | B | Life map "Spouse" (`ops.js` 2171–2176) | Always "her" and "she". | Use the partner's name or "your partner". | two earners | S |
| F13 | B | Global mode | Shows "Capture free money (EPF/NPS)", "Investments (EPF, NPS, PPF, funds)", 22K gold in grams. | Tag these `where: IN` and show neutral words in Global mode. | Global | M |
| F35 | A | Money "What if… A 10% raise" (`ops.js` 1686) | It adds 10% to **take-home**. A 10% raise in gross at a 30% slab adds about 6.9% to take-home. | Apply the raise to gross and run it through `taxNew`. | most | S |
| C5 | C | Profile set-up | It asks for gross and take-home separately; either one gives a good first guess of the other (`taxNew`, 75,000 standard deduction, 12% PF on basic). | Pre-fill the second from the first, marked as an estimate. | all | M |
| D3 | D | Career "The ladder" | CISO and BFSI rungs with Mumbai pay bands appear for every user. | Show the ladder only when the person picked that path, or make the rungs a template. | Career users | S |
| F36 | B | Life map "Children" | "Every year of delay raises this by roughly 10–15%": with the target date fixed, waiting one year raises the monthly figure by about 18% (132 → 120 months). | Compute the delay cost from the person's own numbers. | parents | S |
| F37 | B | Life map "Net worth" | It is called "the net-worth benchmark for your age", but 2.6× pay is Fidelity's ladder for retirement savings. | Call it a savings benchmark, or compare it with retirement savings only. | all | S |
| F38 | A | Old-regime slabs (`taxOld`) | Under-60 slabs only; people aged 60 to 79 and 80 and over have higher basic exemptions in the old regime. | Use the age-band slabs when the profile age is 60 or more. | 60+ | S |
| F39 | A | `lakhs()` (`ops.js` 6982) | Any lakh field over 10,000 is read as rupees: ₹150 crore typed as 15000 (lakh) becomes ₹15,000. Rare, but the product is meant for very wealthy people. | Ask for rupees, or read the unit from the field, not from the size of the number. | high net worth | S |

**Count by category** (47 findings; a finding with two letters counts once, under its first):
**A** 21 (F1, F2, F3, F4, F5, F6, F7, F9, F10, F12, F14, F16, F18, F19, F20, F21, F22, F35, F38, F39, C6) ·
**B** 15 (F11, F13, F15, F23, F25, F26, F27, F28, F30, F31, F32, F33, F34, F36, F37) ·
**C** 5 (F8, C1, C4, C5, C8) · **D** 4 (D2, D3, D5, F24) · **E** 2 (F17, C7). F6 is also a C (asked twice), and C1 also an E.

## Fixed

- **F1 fixed** (slice 2, `guiding-map/tests/test344.js`): one `gmLifeNeeds` gives each person's life cover need (10 years of their own pay before tax, the loans on the first earner); the Money hero, Money health, the Life map, the Map and Ops "Derived" all read it and show ₹3.50 Cr and ₹1.44 Cr on separate lines, never ₹4.94 Cr; the Ops note says 10×, as the formula does.
- **F14 fixed** (slice 2, `guiding-map/tests/test344.js`): with no base health policy the fix is a base family floater; a super top-up is offered only above a base, with its deductible set at the base cover. The "₹2,250 a year" and every other cover-gap premium were removed, not replaced: no reputable public rate was found to cite, so the advice says what to buy, how much and why, and to get quotes.
- **F15 fixed with them** (`test344.js`): the Money health header no longer adds life and health cover into one "cover +" figure.
- **F12 fixed** (`guiding-map/tests/test347.js`): every money value the person sees goes through one formatter (`gmRsX`, `gmRsShort`, `gmRsOr`, `gmRs`, `money`); rupees keep the Indian format exactly, any other currency uses Intl with the profile's currency and the device's region, so a US dollar profile reads "$831,600" and "$4.9M", never lakh or crore. India-only levers now stay out of Global mode, and the tax-regime estimate stays in rupees, tagged India.
- **F10 fixed** (`test347.js`): a saving target of 0 or none falls back to the 15% floor (`gmTsav`), and a missing retirement age leaves its line out, so an empty or all-zero profile shows no NaN, Infinity or undefined on any tab.
- **F9 fixed** (`test347.js`): an empty parent's age stays empty; the Parents block shows only once an age is typed.
- **Pillars' "Close your biggest gap" fixed** (follow-up to F1, `guiding-map/tests/test350.js`): the card reads `gmLifeCover`, one line per person, the larger personal gap first, never the household's cover against one person's need; a loan the partner pays sits on the partner's need; the Shield's life checklist and the lever no longer use a private 10× to 12× or 15× multiple.

## Slice briefs for the vital few

Each slice is one coherent area and one PR, with a jsdom test that fails today and passes after. Use the India couple
profile above (fake values) in each test. Build them in this order:

### Slice 1: one money model on the Money tab (F2, F3, F4, F23, F25, then D5)

- **Files:** `guiding-map/ops.js`: `gmVitals` (around 4161–4227), `flowMetersHTML` (4596–4637), the not-tracked line
  in `flowHTML` (4701–4705) and the list's `pc` (4652); `guiding-map/index.html`: `engine()` (1302–1325),
  `primeSteps` (1289, 1293) and the four-number budget in `renderMoney` (2726–2745).
- **Fix:**
  - Fixed costs = spending + EMIs (or the listed bills, once they exist), from `gmMoney()`, on every card.
  - The emergency target = `gmMoney().buffer` everywhere (₹9,20,346 for the fake couple; step 1 = one month of it).
  - Saving = what is known (typed SIP or emergency-fund transfers; the EPF deduction when known). The leftover is
    "not tracked", with one question, and gets no verdict.
  - Floors and ceilings are described as "at least" and "up to".
  - The list uses the picture's base, and both name it.
  - Then drop the four-number budget's duplicate bars.
- **Test (`test339.js`):**
  - The vital few, the meter and the budget show the same fixed figure (₹1,53,391, 57% of ₹2,70,000).
  - The not-tracked line names ₹9,20,346, never ₹6,60,000.
  - With no plan typed, no screen calls the saving rate "Healthy" or ticks step 5, and guilt-free shows no
    "add ₹54,000".
  - A floor row reads "at least".
  - Each % on the flow card names its base.

### Slice 2: cover per person (F1, F14, F15, and the "11×" note)

- **Files:** `guiding-map/ops.js`: `gmTermNeed` (1743), the Money health model (2990–3020) and its life-cover and
  health cards (3095–3170), `mhHead` (3097), Ops "Derived" `termNeed` (4966–4976) and the note at 5146.
- **Fix:**
  - The life-cover need is per earner (you ₹3.50 Cr, partner ₹1.44 Cr), with one card each, each priced at that
    person's age.
  - The Map, the Life map, Money health and Ops all show the same per-person figures.
  - With base health cover at ₹0, recommend a base family floater first; a super top-up only above a base.
  - The header lists each cover on its own; the note says 10×.
- **Test (`test340.js`):**
  - For two earners with no cover, Money health shows ₹3,50,00,000 and ₹1,44,00,000 and never ₹4,94,00,000.
  - The Life map's figure for you equals Money health's figure for you.
  - With health cover at ₹0, no "super top-up" action shows.
  - No "cover +" header adds the two kinds of cover.
  - No screen says "11×".

### Slice 3: Career reads the profile's loans (F6, C6)

**F6 fixed (2026-12-16):** Career's gap and runway now come from `gmRunway("me")` with the profile's EMIs (₹63,391 and 9.5 months for the couple), Career no longer asks for an EMI, and an old Career EMI (and spending, savings or partner pay) moves once into an empty profile, which then wins; held by `guiding-map/tests/test343.js` (test341 was taken). C6 for the pay and investment fields stays open.

- **Files:** `guiding-map/ops.js`: `CAR_FROM_P` and `car()` (9990–10004), `needs()` (10088–10096) and the field list
  (10483–10496).
- **Fix:**
  - `house.emi` comes from `gmLastingEmi()` and is shown as "from your profile".
  - Profile values win over an older Career copy; an edit in Career writes to the profile.
- **Test (`test341.js`):**
  - With the couple's profile, Career shows a monthly gap of ₹63,391 and a runway of 9.5 months (never 30.0).
  - Changing `P.exp` after Career has stored its own copy changes Career's gap.

### Slice 4: one retirement engine (F5, then F19 and F37)

**F5 fixed (2026-12-16):** one engine, `gmRetirePlan` in `guiding-map/ops.js`, gives the vital few, Career and Two of you the same monthly figure, held by `guiding-map/tests/test345.js`.

**F19 and F37 fixed (2026-12-16):** the Scorecard, Pillars and Playbook independence figure and the on-track cells (Two of you, the Life map, Today) read `gmRetirePlan`; the 25-times rule and the age-by-pay ladder are gone, held by `guiding-map/tests/test349.js`.

- **Files:** `guiding-map/ops.js`: `gmVitals`' retire row (4194, 4213–4221), the Two of you retirement row,
  `needs()` (10088–10096); `guiding-map/index.html`: `fiNum` and its text (1316–1318, 1375).
- **Fix:**
  - One function gives the corpus at retirement age, the future value of today's pot and the monthly SIP, with the
    same return, inflation and withdrawal rate everywhere (defaults as Career: 10%, 6%, 3.5%).
  - The vital few show its SIP. The Scorecard shows FI progress in today's rupees, at the same rate.
  - Whose pay the benchmark uses is said in words.
- **Test (`test342.js`):**
  - The vital few' "a month until 60" equals Career's "SIP needed" for the same profile.
  - No retirement row says "by now" next to "until 60".
  - The Scorecard's FI target equals Career's corpus brought back to today's rupees.

### Slice 5: the debt measure and the education SIP (F18, F20)

**F18 fixed (2026-12-16):** the debt measure is `gmDebtScore`: 100, capped at 60 by any loan at 10% a year or more (the
same line as step 3) and lowered as that balance nears six months of take-home, minus 2 points for each point of EMIs
above 40% of take-home; the couple's home loan reads 100. Held by `test346.js`.

**F20 fixed (2026-12-16):** one `gmEduGoal` feeds the Life map, Kids and the Derived panel: the typed cost (no fixed ₹25L),
a level SIP said as "the same amount every month" (₹26,000 for the couple), and the two assumptions changeable under How
we worked this out. Held by `test346.js`.

- **Files:** `guiding-map/index.html` (the debt measure, 1350); `guiding-map/ops.js` (Life map children 2180–2191,
  `kidFund` 9954–9960, Ops `eduSip` 4985–4991).
- **Fix:**
  - The debt measure is about loans at or above 10% (100% when none), matching step 3.
  - One `gmEduSip` is used by all three screens; the sentence reads the typed cost and says "the same amount each
    month" (or computes a real 10% step-up).
- **Test (`test343.js`):**
  - A home loan at 8.5% gives a debt measure of 100.
  - The Life map, Kids and Ops show the same education SIP.
  - No sentence says "stepped up" next to a level SIP.
  - A typed degree cost of ₹40L appears in the Life map sentence.

**Recommended first:** slices 1 and 2. They fix the two figures most people see first: the Money hero's life-cover
number and the saving verdict. Both are small, and they take away the largest contradictions between screens. Slice 3
is a few lines and fixes a dangerous runway (30 months shown, 9.5 real). Slices 4 and 5 follow.

## Fixed so far

- **F2 fixed** (slice 1, branch `claude/lifeos-money-model`): money nobody has named is "not known", never saved; the saving rate, step 5 and guilt-free read only the typed plan, from one `gmMoneyView()` in `ops.js`; held by `guiding-map/tests/test342.js`.
- **F3 fixed** (slice 1): fixed costs are spending + EMIs (₹1,53,391, 57% of ₹2,70,000 for the couple) on the vital few, the meter and the four-number budget, all from `gmMoneyView()`; held by `test342.js`.
- **F4 fixed** (slice 1): one emergency target with EMIs (₹9,20,346, ₹3,20,346 to go) on the vital few, the not-tracked line and steps 1 and 4; held by `test342.js`.
- The saving rate is one fact on every screen: Scorecard's Savings KPI, its system text, the Today tile, the Playbook, the tree rings and the Money next step read `gmMoneyView()` and say "not known yet" with one action until saving is named (test342).
- F23 and F25 are fixed in the same slice ("at least" and "up to"; the list names the ₹ coming in); D5 (drop the budget's bars) waits.

## What was not verified

- **Budget 2026 and FY 2026-27 slabs:** the code says they are unchanged from FY 2025-26. The slabs and the
  ₹12L rebate match FY 2025-26 as publicly reported; the 2026 Budget itself was not checked.
- **The Income-tax Act 2025's section numbers** for 24(b), 80C, 87A, 44ADA and 71(3A).
- **Repo 5.5% (7 Oct 2026) and CPI 6.09% (Oct 2026)**, the figures the app ships.
- **Premiums:** the term rate (about ₹7 lakh of cover per ₹1,000 at 38), the super top-up rate (₹1,500 per
  ₹10 lakh) and what a ₹15L base floater costs.
- **The "SEBI/AMFI 30/30/40 parking mix"** and the 6.5–7.5% sweep-in FD rate.
- **What was verified:** the new-regime slabs and the 87A rebate with marginal relief (FY 2025-26, as publicly
  reported); the 25% top surcharge in the new regime and 37% in the old; s.24(b)'s ₹2L cap for a self-occupied
  home; the 80C ₹1.5L cap; and SEBI's instant-redemption limit for liquid funds (₹50,000 or 90%, whichever is
  lower). All are cited by topic and paraphrased.
