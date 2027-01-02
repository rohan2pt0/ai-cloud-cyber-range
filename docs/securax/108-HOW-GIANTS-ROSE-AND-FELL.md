# 108 · How the giants rose, how they fell, and the guards SecuRAX runs

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built and tested: ./securax venture guards checks runway, burn multiple, product and customer concentration, revenue proof, the independent review, unprovable claims, stop tests and platform shifts every month, from sourced case studies of NVIDIA, Microsoft, Google, Meta, Anthropic, IBM, Tesla, RIM, Nokia, Kodak, Byju's, Unacademy, Dunzo, GoMechanic, Builder.ai, Paytm Payments Bank and others; its first run caught and removed an unprovable claim from the site. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The ask:** build SecuRAX as if it were the next NVIDIA, Microsoft, Alphabet, Meta, Anthropic, IBM or Tesla. Learn what took
them to the top. Learn from those who fell (RIM, Nokia, Kodak) and from Indian failures (Unacademy, Byju's and others). Then put
the lessons into the estate, not only into a document.

**What was built:** `./securax venture guards`, a monthly check that turns the failure patterns into numbers with a line each
(section 4). It found a real case on its first run: the site promised "Your private superintelligence", a claim nothing in the
code proves. That is Builder.ai's failure in miniature, and the copy was changed the same day.

Facts are from public reporting read on 2026-10-22 (section 10). Where sources disagree, or a fact is secondary reporting, it says
so.

## 1. What took them to the top

| Company | The decisive move | What SecuRAX does with it |
|---|---|---|
| **NVIDIA** | CUDA (2006) given away free for years, before it paid off with deep learning in 2012; the free platform pulled the paid chips | The open-source Community edition is the platform. Measure active installs and outside contributors, and keep the docs and tools excellent while revenue is small |
| **Microsoft** | Nadella (2014) stopped defending Windows: cloud first, open source, GitHub (2018); Azure grew about 100% a year for two years | Never defend a product against a better shift. The shift register (`governance/shifts.json`) names what could replace each SecuRAX product |
| **Google** | Did not invent paid search; did it better (AdWords, 2000) with a revenue engine it could measure | One path from a free check to a paid pilot to a subscription, measured at each step (doc 106 scorecard) |
| **Meta** | Admitted its mobile miss after the 2012 IPO and fixed it within a year; open model weights (2023) to catch up | Say the miss out loud, early. Every failure becomes a lesson, a test and a drill (LESSONS.md) |
| **Anthropic** | Safety and reliability sold as the enterprise feature; a large share of enterprise use by 2025 (investor-reported) | Trust *is* the product in security: every claim tested, open code, a public "what we do not claim" page |
| **IBM** | Gerstner (1993) kept IBM whole and sold integration: "in every industry, there's an integrator" | Sell an outcome across products ("ready for your regulator, with proof"), not eight separate tools |
| **Tesla** | Software updates after the sale (2012), when cars needed dealer visits | Signed, offline-capable updates on a fixed cadence (`./securax update`, releases, doc 21); measure installs on the current release |

## 2. How the giants fell

| Company | What happened | The one-line cause | The lesson for SecuRAX |
|---|---|---|---|
| **BlackBerry** | Share fell from 41% (2007) to under 4% (2012) | Trusted enterprise loyalty over a platform shift | Current buyers will not warn you of the shift: review it every quarter |
| **Nokia** | "Burning platform" memo, 2011: lost "market share, mind share and time" | Its own platform too late | Act before the memo has to be written |
| **Kodak** | Invented the digital camera (1975); bankrupt in 2012 | Protected film margins | Replace your own best product before a rival does |
| **Yahoo** | Haggled over Google (2002) and Facebook (2006); sold for $4.8B in 2016 | No focus, no conviction | Know the one core and fund it |
| **Intel** | Turned down the iPhone chip on a volume forecast far too low | Priced a new market on the old model | Do not price a new market on today's volumes |
| **Theranos** | Fraud conviction, 2022 | Claims nobody checked independently | Every claim needs a test someone else can repeat |
| **FTX** | 25 years for the founder, 2024; customers lost about $8B | Customer money mixed with the founder's firm | Customer data and keys never leave the customer; independent checks |
| **WeWork** | $47B valuation (2019); bankrupt in 2023 | Negative unit economics, founder control | Valuation is not margin |
| **Quibi** | Raised $1.75B; shut down six months after launch (2020) | Capital before product-market fit | Prove pull with a few customers before spending to scale |

## 3. Indian failures, studied closely

| Company | What happened | The cause | The lesson, for a security-software founder |
|---|---|---|---|
| **Byju's** | About $3B of acquisitions; FY21 accounts 18 months late, with the loss up twentyfold after the auditor changed the revenue basis; Deloitte resigned (2023); insolvency admitted (2024) | Growth bought with debt and acquisitions; revenue ahead of cash; a board that did not check | Book revenue on contract and delivery; never let the audit slip; no acquisition while small |
| **Unacademy** | Valued at $3.44B (2021); repeated layoffs; sold to upGrad for about $206M (2026), roughly 94% below the peak | Costs sized for the pandemic peak | Grow costs with recurring revenue, not with a valuation |
| **Dunzo** | Salaries unpaid; vendors' notices over unpaid dues; offline in 2025 | A cash-burning race with no runway buffer | Payroll and vendors first; stop scaling while 12 months of runway remain |
| **GoMechanic** | Founder admitted "grave errors" in financial reporting (2023); 70% of staff cut | Metrics nobody verified, under pressure to raise | Every reported number traces to an invoice and a bank entry |
| **Zilingo** | CEO suspended after due-diligence discrepancies (2022), then liquidation (she denies wrongdoing) | Governance found wanting under diligence | Assume every investor's diligence will be forensic, and be ready all the time |
| **BluSmart / Gensol** | SEBI interim order (2025): loans for EVs partly diverted, including to a luxury flat; shares fell about 90% | The founders' entities and the company's money mixed | No related-party payment without a second signature and disclosure |
| **Builder.ai** | Revenue restated from about $220M to about $55M; bankrupt (2025); its "AI" reportedly fronted human engineers (secondary reporting) | Overclaimed AI and revenue | For an AI security company, the most direct lesson: every AI capability demonstrable and tested; the human share disclosed |
| **Paytm Payments Bank** | RBI fine (2023); new deposits barred for "persistent non-compliances" (January 2024); licence cancelled (2026) | Audit findings left open | Close every audit finding on time. A compliance vendor gets no slack here |
| **Housing.com** | Board removed the CEO after public attacks on investors (2015) | Founder conduct | Behaviour is a business risk; have a written way to settle disputes |
| **Ola Electric** | Over 10,000 consumer complaints investigated (2024); sales fell sharply in 2025 | Sold past its service capacity | Support backlog is a leading signal; never sell more than you can support |
| **Hike** | One law (the 2025 ban on real-money gaming) ended its business in weeks | All revenue on one regulatory bet | Watch every regulation that could stop a product, with a plan B |

Context: Tracxn counted 11,223 Indian startup shutdowns in 2025, up 30% on 2024, 2,785 of them in SaaS.

## 4. The guards SecuRAX runs every month

`./securax venture guards` reads your own private numbers (`vault/venture.json`), the product catalogue, the shift register and
the website. Each guard shows PASS, WATCH, FAIL or NOT YET. NOT YET means there is not enough data to judge, and it never counts
as a pass. The lines live in `governance/guards.json`; tighten them there, and never loosen one to turn a red month green.

| Guard | Line | Learned from |
|---|---|---|
| Cash runway | 12 months or more | Dunzo, Byju's, Quibi |
| Burn multiple (net burn ÷ new revenue) | 2 or less | WeWork, Dunzo |
| Largest product's share of revenue | 50% or less | Nokia, RIM, Kodak |
| Largest customer's share of revenue | 30% or less | small B2B firms that lost their one customer |
| Revenue backed by money received (`--ref` invoice or UTR on every line) | every line | Byju's, GoMechanic, Builder.ai |
| Independent review of the books | yearly, from ₹20 lakh of revenue | Byju's, Zilingo, BluSmart |
| Claims the code cannot prove (words such as "superintelligence", "unhackable", "world's best") | none | Builder.ai, Theranos |
| Stop tests past their date (`kill_if` in `products.json`) | none | Yahoo, Quibi |
| Platform shifts reviewed (`governance/shifts.json`) | within 92 days | Nokia, RIM, Kodak, Intel, Hike |

How to feed it:
- `./securax venture log revenue 150000 "first year" --product readiness --customer "client code" --ref INV-001`
- `./securax venture plan cash=500000`
- `./securax venture plan last_independent_review=2027-04-01`

## 5. The owner's rules the guards cannot check

| Rule | From |
|---|---|
| Every audit or VAPT finding against SecuRAX itself closed within its deadline; criticals within 30 days | Paytm Payments Bank |
| No payment to a related party without a second signature and a written disclosure | BluSmart/Gensol, FTX |
| An independent adviser before the first outside money; accounts closed by the 15th of the next month | Byju's, WeWork, Housing.com |
| No acquisition until the last thing bought is paying its way | Byju's |
| Each year, name the SecuRAX product you would kill if a rival did it better, and build its replacement | Kodak, Microsoft |
| Never sell more pilots than you can support in person | Ola Electric |
| Disclose where people, not software, do the work (for example a human reviewer in Concierge) | Builder.ai |

## 6. How they run their work, and where that failed (2027-01-02)

Sections 1 to 5 are about them as businesses. This one is about daily work, from first-hand reports. The list with the place in SecuRAX that holds each
lesson is `governance/giants.json`; `governance/tests/test_giants.py` keeps it honest.

**Do:**

| The practice | From | What they say |
|---|---|---|
| Decide quickly what can be undone; go slowly, with a way back, where it cannot | [Amazon](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm) | 2015 letter to shareholders: one-way and two-way doors |
| Stop at the first fault, show it, and mend the cause before more is made | [Toyota](https://global.toyota/en/company/vision-and-philosophy/production-system/) | Jidoka: work stops when something is wrong, and a board lights up |
| Many small changes, each finished and tested, never one large one | [Google](https://dora.dev/capabilities/working-in-small-batches/) | A batch that takes over a week to finish and check is too big |
| When too much breaks, new features wait and only repairs go out | [Google](https://sre.google/workbook/error-budget-policy/) | Example policy: past the budget, all changes stop except urgent repairs and security |
| Write down what failed without blame, and change the system so it cannot happen again | [Google](https://sre.google/sre-book/postmortem-culture/) | Post-mortems look for causes in the system, never in a person |
| Keep working when a part we lean on is gone, without needing to change anything first | [Amazon](https://builder.aws.com/content/3K9SiqiJ369TGkkGzqPM95BuYWI/static-stability-using-availability-zones) | Static stability: the system keeps working while a dependency is broken |
| Never compete with the people we serve, and never use what they trust us with for ourselves | [TSMC](https://www.tsmc.com/english/aboutTSMC/values) | Says it has never competed against its customers |

**Avoid:**

| The lesson | From | What happened |
|---|---|---|
| Never send a change to everyone at once, and test data as strictly as code | [CrowdStrike, July 2024](https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/) | A faulty content file passed a faulty checker and crashed Windows computers; it was withdrawn 78 minutes later |
| Never let the tools for a repair depend on the thing that is broken | [Meta, October 2021](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/) | One command cut its whole network; the engineers' own tools and doors went with it |
| Never let automation remove the last working copy, or let an old plan replace a newer one | [Amazon, October 2025](https://aws.amazon.com/message/101925/) | Two automatic workers raced, and the address of a core service came out empty |
| Keys never leave the place they work in, and each key opens one thing only | [Microsoft, 2023](https://www.microsoft.com/en-us/msrc/blog/2023/09/results-of-major-technical-investigations-for-storm-0558-key-acquisition) | Forged sign-ins with a stolen signing key; how it was taken was never proven |
| No way in, however old or small, without a second proof | [UnitedHealth, February 2024](https://energycommerce.house.gov/posts/what-we-learned-change-healthcare-cyber-attack) | One server without a second sign-in step; perhaps a third of Americans' health data |
| Never reward a count; measure what got better for the person, and doubt a number that flatters | [Wells Fargo, 2016](https://www.consumerfinance.gov/about-us/newsroom/consumer-financial-protection-bureau-fines-wells-fargo-100-million-widespread-illegal-practice-secretly-opening-unauthorized-accounts/) | Sales targets led staff to open over two million accounts that may not have been authorised |

Looked for and left out, because no first-hand page could be read: Costco's fixed mark-up, Visa's stand-in approvals and Apple's rule of one named person for each job.

## 7. Weighed by what each would change here (2027-01-02)

The first list was chosen by reading. This one is weighed. The same question went to ten sectors; each answer needed a number or a first-hand report; then
the same thing was measured in our own files. **Score = impact (1 to 5) x evidence (1 to 3) x gap here (0 to 3) / effort (1 to 5).** Ten or more is worked on
now. Impact and effort are judgments; the gap is counted. The talk column counts Hacker News stories with 50 points or more on the theme. It is noisy and does
not enter the score.

| Score | The practice | From | Their number | What we found here | Talk |
|---|---|---|---|---|---|
| 15 | The same fault twice stops new work until it is mended | [Toyota (jidoka)](https://global.toyota/en/company/vision-and-philosophy/production-system/) | No number published by Toyota; ours is the number | 8 of 24 red runs on main since 28 December were one fault, one small iPhone screen, over two days while features went on | 161 |
| 15 | Stop weak work early and keep few things open; most ideas do not help | [AstraZeneca, Microsoft](https://www.nature.com/articles/nrd.2017.244.pdf) | AstraZeneca: 4% to 19% of its medicines reached the end after it chose harder; Microsoft: about 1 idea in 3 improved what it was meant to | 333 asks are open, 140 entered in the last 7 days, 15 are past their day |  |
| 15 | Nobody, however trusted, changes the sensitive parts alone | [18 of the 100, from Siemens to MUFG](https://www.bk.mufg.jp/global/newsroom/news2024/pdf/newse1216.pdf) | 18 of 96 failures were a trusted insider nobody checked; 6 were break-ins | Of our last 50 merged changes 9 touched sign-in, keys, sync or the gateway; none has a second look on record |  |
| 12 | An error is never swallowed without a word | [Yahoo, Facebook and others' data systems (University of Toronto study)](https://www.usenix.org/system/files/conference/osdi14/osdi14-paper-yuan.pdf) | 92% of the worst failures came from badly handled small errors | 195 of 864 places in our Python and 415 in the Life OS catch an error and say nothing; many are on purpose, none is marked so |  |
| 12 | Give an AI the fewest words that matter, not everything | [Anthropic; ETH Zurich study](https://arxiv.org/abs/2602.11988) | Rule files for coding agents: no general gain in success, over 20% more cost | AGENTS.md is about 12,000 tokens and goes out with every message | 26 |
| 12 | Test data and settings as strictly as code | [CrowdStrike](https://controlplane.com/blog/post/cloud-outage-report-2026) | 20 of 62 large cloud outages (32%) began with a setting or a release | News, prices and model lists reach devices without one shared checker | 88 |
| 7.5 | Close a known hole in days, and count the days | [Verizon's yearly breach study](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds) | 31% of break-ins now start with a known hole; 48% involve a supplier | Checked daily since December; the days from warning to fix are not counted, and one took two months | 25 |
| 7.5 | Say the bad news first, with its number | [21 of the 100, from Toyota to Shell](https://www.justice.gov/opa/pr/2014/March/14-ag-286.html) | 21 of 96 failures were a hidden truth or a promise too big: the most common kind | Claims are checked monthly; one flattering number (0% of changes needed a fix) was found and mended, the others are not yet looked at |  |
| 6 | Never end a product without notice and a way to leave with everything | [Google](https://blog.google/products/stadia/message-on-stadia-streaming-strategy/) | Google refunded Stadia buyers when it ended; the second most talked-about theme of the 23 counted | Export and the licence exist; the promise is not written on one page | 331 |
| 5.3 | Begin with 20 to 50 small tests made from real failures | [Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | 20 to 50 tests is a good start | 10 AI parts still have no result | 15 |
| 3 | Send a change to a few, wait, then to all | [Amazon](https://builder.aws.com/content/3ErTKQOTKc5NIw031UePBPxTQ6I/automating-safe-hands-off-deployments) | First stage carries at most 10% and waits an hour or more | One server today; each phone keeps the version before |  |
| 3 | Hold a speed limit for every screen | [Google and Deloitte study](https://web.dev/case-studies/milliseconds-make-millions) | 0.1 second faster on a phone: 8.4% more sales in shops | Held by a check; it dipped under 90 twice this week and was mended | 292 |
| 2.5 | An AI holds only the key for its task, and backups sit where it cannot reach | [An AI agent that wiped a company's live data, April 2026](https://zenity.io/blog/ai-agent-database-deletion-pocketos) | Gone in about nine seconds, copies included (secondary reports) | Copies sit at a second provider; the builders' GitHub rights can still be narrowed | 47 |
| 0 | A simpler stand-in decides when the main part is silent | [Visa](https://usa.visa.com/about-visa/newsroom/press-releases.releaseId.17301.html) | Up to half fewer refusals in some cases, by its own test | Held: the AI ladder ends in plain rules |  |
| 0 | Walk the work, and take steps away | [GE Aerospace](https://www.supplychaindive.com/news/ge-aerospace-trims-lead-times-by-60/826607) | Time to make critical parts down 60%, by its own account | Held: the friction budget only goes down |  |
| 0 | A short list read aloud before the risky step | [Airlines and hospitals](https://pubmed.ncbi.nlm.nih.gov/19144931/) | Deaths after surgery 1.5% to 0.8% in eight hospitals, without a comparison group | Held: every nightly update asks go or no-go | 102 |
| 0 | A passkey first | [Microsoft, Google, Amazon](https://mojoauth.com/blog/fido-passkey-index-october-2026-what-it-means) | 93% of passkey sign-ins work, 78% of the others (trade body) | Held: the front door takes passkeys | 73 |
| 0 | Restore on a schedule; a copy nobody restored is a hope | [Netflix's way of breaking things on purpose](https://principlesofchaos.org/) | No number found | Held: restore and rebuild are rehearsed and timed | 295 |
| 0 | Works offline, and all of it can be taken away | [Local-first software](https://www.inkandswitch.com/essay/local-first/) | The most talked-about theme of the 23 counted | Held: offline first, full export | 372 |
| 0 | Keep the margin thin and earn the renewal | [Costco](https://www.sec.gov/Archives/edgar/data/0000909832/000090983226000093/cost-20260830.htm) | 89.8% of members renew; gross margin 11.1% | Not yet: needs customers first. Count renewals from the first sale |  |
| 0 | Write new low-level code in a language that prevents memory mistakes | [Google](https://blog.google/security/rust-in-android-move-fast-fix-things/) | Memory faults in Android under 20% for the first time | Does not apply: our code is Python and JavaScript, which already prevent them |  |

**What the weighing showed:**

- Six of twenty-one are worth doing now. Eight need nothing: six are already held, one waits for customers and one does not apply.
- Our failed checks were mostly repeats. Of 24 red runs since 28 December, 8 were one fault and 3 another. Mending the first at once would have saved a third.
- The trouble was already falling: 27% of changes turned a check red on 28 to 30 December, 9% since.
- Nothing was kept from energy companies or from Netflix, because no measured effect could be read first-hand.

## 8. All one hundred, one by one (2027-01-02)

For each company: one way of working and one costly failure. **A tick means the sentence was read in the source, or in a search excerpt of it where the page would not open.** Without a tick it is common knowledge, not
proven here, and it is not counted. Many sources are encyclopedia pages. Where a case was settled and not proven, it says accused or sued.

**What went wrong, counted over the 96 confirmed failures:**

| Kind | Companies |
|---|---|
| Hid the truth or promised too much | 21 |
| Nobody checked a trusted insider | 18 |
| Squeezed or trapped the customer | 14 |
| Leaned on one part or one supplier | 12 |
| Left a door open to a break-in | 6 |
| Used people's data against their wish | 6 |
| Let out something not ready | 6 |
| Left a known danger | 6 |
| Did not hear customers or the times | 4 |
| Took others' work | 3 |

The first four kinds are 65 of 96. Break-ins are 6. The largest firms were hurt far more often by what they hid and whom they trusted than by attackers.

| # | Company | Did well | Went wrong |
|---|---|---|---|
| 1 | Apple | [Experts lead experts in each craft](https://hbr.org/2020/11/how-apple-is-organized-for-innovation) ✓ | [Slowed older iPhones without saying so; paid up to $500 million](https://en.wikipedia.org/wiki/Batterygate) ✓ |
| 2 | Alphabet | [Written causes after every failure, without blame](https://sre.google/sre-book/postmortem-culture/) ✓ | [Paid to be the default search; a judge ruled it an illegal monopoly](https://en.wikipedia.org/wiki/United_States_v._Google_LLC_%282020%29) ✓ |
| 3 | Microsoft | [Security on by default, for everyone](https://www.microsoft.com/en-us/trust-center/security/secure-future-initiative) ✓ | [A stolen signing key opened government mail](https://www.microsoft.com/en-us/msrc/blog/2023/09/results-of-major-technical-investigations-for-storm-0558-key-acquisition) ✓ |
| 4 | NVIDIA | [Gave developers a free platform years before it paid](https://en.wikipedia.org/wiki/CUDA) | [Fined for not telling investors how much crypto mining drove sales](https://www.sec.gov/newsroom/press-releases/2022-79) ✓ |
| 5 | Amazon | [Fast where it can be undone, slow where it cannot](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm) ✓ | [Accused of making Prime hard to leave; paid $2.5 billion](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon) ✓ |
| 6 | SpaceX | [Build, fly, break, mend, fly again](https://en.wikipedia.org/wiki/SpaceX_Starship) ✓ | [A strut from a supplier failed and a rocket was lost](https://en.wikipedia.org/wiki/SpaceX_CRS-7) ✓ |
| 7 | Anthropic | [Start simple; add parts only when needed](https://www.anthropic.com/engineering/building-effective-agents) ✓ | [Sued over pirated books; agreed to pay $1.5 billion](https://en.wikipedia.org/wiki/Bartz_v._Anthropic) ✓ |
| 8 | Broadcom | [Buys leaders in a niche and keeps the few best products](https://en.wikipedia.org/wiki/Broadcom) | [Accused of forcing exclusive deals; ordered to stop](https://www.ftc.gov/news-events/news/press-releases/2021/11/ftc-approves-final-order-requiring-semiconductor-supplier-broadcom-cease-its-anticompetitive-conduct) ✓ |
| 9 | Meta | [Trains for disaster and says openly what failed](https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/) ✓ | [Let an app take people's data; $5 billion penalty](https://www.ftc.gov/news-events/news/press-releases/2019/07/ftc-imposes-5-billion-penalty-sweeping-new-privacy-restrictions-facebook) ✓ |
| 10 | TSMC | [Never competes with its customers](https://www.tsmc.com/english/aboutTSMC/values) ✓ | [A virus came in on a new tool and stopped factories](https://pr.tsmc.com/english/news/1969) ✓ |
| 11 | Saudi Aramco | [Split one job over several centres so one can fail](https://en.wikipedia.org/wiki/Saudi_Aramco) | [A virus wiped tens of thousands of its computers](https://en.wikipedia.org/wiki/Shamoon) |
| 12 | Tesla | [Improves the car after it is sold](https://en.wikipedia.org/wiki/Tesla,_Inc.) ✓ | [Over two million cars recalled: too little check that the driver was watching](https://www.npr.org/2023/12/13/1219008292/tesla-recall-2-million-autopilot) ✓ |
| 13 | Berkshire Hathaway | [Managers run their own firms; the centre asks for two things](https://www.gsb.stanford.edu/faculty-research/case-studies/management-berkshire-hathaway) ✓ | [A senior manager bought shares in a firm before pitching it to the owner](https://en.wikipedia.org/wiki/David_L._Sokol) ✓ |
| 14 | Eli Lilly | [Puts a quarter of sales into research](https://en.wikipedia.org/wiki/Eli_Lilly_and_Company) | [Accused of selling a drug for uses never approved; $1.4 billion](https://en.wikipedia.org/wiki/Olanzapine) ✓ |
| 15 | Walmart | [Shared sales data with suppliers to cut waste](https://www.supermarketnews.com/retail-labor/data-collaboration) ✓ | [Bribery controls missing; $282 million](https://www.sec.gov/newsroom/press-releases/2019-102) ✓ |
| 16 | Samsung | [Puts rival teams on the same problem](https://en.wikipedia.org/wiki/Samsung_Electronics) | [Batteries caught fire twice; the phone was withdrawn](https://en.wikipedia.org/wiki/Samsung_Galaxy_Note_7) ✓ |
| 17 | JPMorgan Chase | [Keeps capital well above what it must](https://en.wikipedia.org/wiki/JPMorgan_Chase) ✓ | [One desk lost $6.2 billion while its risk model was changed](https://en.wikipedia.org/wiki/2012_JPMorgan_Chase_trading_loss) ✓ |
| 18 | Visa | [Stands in when a bank is silent](https://usa.visa.com/about-visa/newsroom/press-releases.releaseId.17301.html) ✓ | [One half-broken switch kept its spare from starting; 5.2 million payments failed](https://www.computerweekly.com/news/252443325/Visa-reveals-rare-datacentre-switch-fault-as-root-cause-of-June-2018-outage) ✓ |
| 19 | Micron | [Survived by cutting cost in every downturn](https://en.wikipedia.org/wiki/Micron_Technology) | [Took part in price fixing with rivals](https://en.wikipedia.org/wiki/DRAM_price_fixing_scandal) ✓ |
| 20 | AMD | [Built big chips from small ones joined together](https://en.wikipedia.org/wiki/Zen_%28first_generation%29) ✓ | [Sued over how it described a chip, and settled](https://en.wikipedia.org/wiki/Bulldozer_%28microarchitecture%29) ✓ |
| 21 | ExxonMobil | [One safety system for every site](https://corporate.exxonmobil.com/who-we-are/technology-and-collaborations/energy-technologies/risk-management-and-safety/management-systems-standards-and-controls) ✓ | [An oil tanker ran aground with a tired, short crew](https://en.wikipedia.org/wiki/Exxon_Valdez_oil_spill) ✓ |
| 22 | Johnson & Johnson | [Pulled every bottle when people were poisoned](https://en.wikipedia.org/wiki/Chicago_Tylenol_murders) ✓ | [Tens of thousands of claims over its talc](https://en.wikipedia.org/wiki/Johnson_&_Johnson) ✓ |
| 23 | SK Hynix | [Built fast memory early and made it a shared standard](https://en.wikipedia.org/wiki/High_Bandwidth_Memory) ✓ | [A fire in one factory moved world prices](https://www.computerworld.com/article/1393861/dram-prices-up-over-27-since-china-fab-fire.html) ✓ |
| 24 | Mastercard | [Checks each payment in a blink](https://en.wikipedia.org/wiki/Mastercard) | [Fined €570 million in Europe for blocking cheaper card fees](https://en.wikipedia.org/wiki/Mastercard) ✓ |
| 25 | Cisco | [Publishes its own faults on a fixed day](https://sec.cloudapps.cisco.com/security/center/resources/security_vulnerability_policy.html) ✓ | [Accused of selling cameras with known holes; $8.6 million](https://www.techtarget.com/searchunifiedcommunications/news/252467825/Cisco-security-flaw-leads-to-86M-payout-in-whistleblower-case) ✓ |
| 26 | ASML | [Funded with its biggest customers](https://en.wikipedia.org/wiki/ASML_Holding) | [A worker was accused of taking its secrets](https://en.wikipedia.org/wiki/ASML_Holding) ✓ |
| 27 | AbbVie | [Widened one good drug to many uses](https://en.wikipedia.org/wiki/Adalimumab) | [165 patents on one medicine kept cheaper copies away](https://en.wikipedia.org/wiki/Adalimumab) ✓ |
| 28 | Palantir | [Engineers sit with the customer](https://en.wikipedia.org/wiki/Palantir_Technologies) ✓ | [Criticised for whom its tools are used on](https://en.wikipedia.org/wiki/Palantir_Technologies) ✓ |
| 29 | Costco | [Thin margins, members who stay](https://www.sec.gov/Archives/edgar/data/0000909832/000090983226000093/cost-20260830.htm) ✓ | [Fined over berries that carried a virus](https://en.wikipedia.org/wiki/Costco) ✓ |
| 30 | China Construction Bank | [Lent for building under one rulebook](https://en.wikipedia.org/wiki/China_Construction_Bank) | [A former chairman jailed for bribes](https://www.chinadaily.com.cn/china/2006-11/03/content_724071.htm) ✓ |
| 31 | Palo Alto Networks | [One platform in place of many tools](https://en.wikipedia.org/wiki/Palo_Alto_Networks) ✓ | [A hole in its own firewall was used to break in](https://security.paloaltonetworks.com/CVE-2024-3400) ✓ |
| 32 | Chevron | [Anyone may stop unsafe work](https://www.chevron.com/-/media/shared-media/documents/OE-workforce-overview.pdf) ✓ | [A pipe thinned by corrosion broke and the refinery burned](https://www.csb.gov/chevron-refinery-fire/) ✓ |
| 33 | Agricultural Bank of China | [Served farmers when others left](https://en.wikipedia.org/wiki/Agricultural_Bank_of_China) ✓ | [Two vault managers stole millions](https://en.wikipedia.org/wiki/Agricultural_Bank_of_China_robbery) ✓ |
| 34 | Tencent | [Let small teams compete; one made WeChat](https://en.wikipedia.org/wiki/WeChat) | [Children played so long that daily limits had to be set](https://www.engadget.com/tencent-limits-honor-of-kings-play-time-122045915.html) ✓ |
| 35 | Coca-Cola | [Partners bottle; it keeps the recipe and brand](https://en.wikipedia.org/wiki/The_Coca-Cola_Company) ✓ | [Changed the taste without hearing loyal drinkers](https://en.wikipedia.org/wiki/New_Coke) ✓ |
| 36 | Procter & Gamble | [Took over a third of new products from outside ideas](https://hbswk.hbs.edu/archive/5258.html) ✓ | [Detergent pods looked like sweets](https://en.wikipedia.org/wiki/Consumption_of_Tide_Pods) ✓ |
| 37 | CXMT | [Young firm that learned an old craft fast](https://en.wikipedia.org/wiki/ChangXin_Memory_Technologies) | [Linked to secrets stolen from a rival](https://en.wikipedia.org/wiki/ChangXin_Memory_Technologies) ✓ |
| 38 | Roche | [Makes the test and the medicine](https://en.wikipedia.org/wiki/Roche) ✓ | [Held back full trial reports on a flu medicine for years](https://en.wikipedia.org/wiki/Oseltamivir) ✓ |
| 39 | ICBC | [Built one central computer system early](https://en.wikipedia.org/wiki/Industrial_and_Commercial_Bank_of_China) | [A break-in by blackmailers at its US arm](https://en.wikipedia.org/wiki/Industrial_and_Commercial_Bank_of_China) ✓ |
| 40 | GE Aerospace | [Takes steps out of the work](https://www.supplychaindive.com/news/ge-aerospace-trims-lead-times-by-60/826607) ✓ | [Its old parent hid losses; $200 million](https://www.sec.gov/newsroom/press-releases/2020-312) ✓ |
| 41 | Oracle | [Runs its own products on itself](https://en.wikipedia.org/wiki/Oracle_Corporation) | [Misled people about Java safety updates](https://www.ftc.gov/news-events/news/press-releases/2015/12/oracle-agrees-settle-ftc-charges-it-deceived-consumers-about-java-software-updates) ✓ |
| 42 | Merck | [Gave a medicine away for as long as needed](https://en.wikipedia.org/wiki/Mectizan_Donation_Program) | [Withdrew a painkiller after heart harm; sold for years](https://en.wikipedia.org/wiki/Rofecoxib) ✓ |
| 43 | Bank of China | [Oldest foreign-trade know-how kept in one house](https://en.wikipedia.org/wiki/Bank_of_China) | [Sold an oil product to 60,000 small savers who lost about $1.4 billion](https://www.caixinglobal.com/2020-12-05/bank-of-china-fined-77-million-after-crude-futures-carnage-101636213.html) ✓ |
| 44 | Bank of America | [Help inside the app before the call](https://en.wikipedia.org/wiki/Bank_of_America) | [Paid $16.65 billion over risky home loans, many bought with other lenders](https://en.wikipedia.org/wiki/Bank_of_America) ✓ |
| 45 | Home Depot | [Orange-apron staff who know the trade](https://en.wikipedia.org/wiki/The_Home_Depot) | [A supplier's password opened 56 million cards](https://krebsonsecurity.com/2014/11/home-depot-hackers-stole-53m-email-addreses) ✓ |
| 46 | UnitedHealth | [Uses health data to find care early](https://en.wikipedia.org/wiki/UnitedHealth_Group) | [One server without a second sign-in step](https://energycommerce.house.gov/posts/what-we-learned-change-healthcare-cyber-attack) ✓ |
| 47 | Intel | [Goals with measured results for everyone](https://en.wikipedia.org/wiki/Objectives_and_key_results) ✓ | [Said no to the first iPhone chip](https://www.engadget.com/2013-05-17-outgoing-intel-ceo-regrets-not-getting-intel-cpu-in-iphone.html) ✓ |
| 48 | Kweichow Moutai | [Never hurries the product: a year and more](https://en.wikipedia.org/wiki/Moutai) | [A former chairman jailed for life for bribes](https://www.caixinglobal.com/2021-09-24/former-moutai-chief-gets-life-in-prison-for-taking-bribes-101776841.html) ✓ |
| 49 | Arista | [One software image on every device](https://en.wikipedia.org/wiki/Arista_Networks) | [Paid a rival $400 million after a copying dispute](https://en.wikipedia.org/wiki/Arista_Networks) ✓ |
| 50 | Philip Morris | [Moved buyers from its own best seller to a newer product](https://en.wikipedia.org/wiki/IQOS) ✓ | [A judge found its US sister firm and others had deceived the public for 50 years](https://www.scotusblog.com/2006/08/judge-tobacco-industry-violated-rico) ✓ |
| 51 | Novartis | [Half the work is stopping early](https://en.wikipedia.org/wiki/Novartis) | [Told the regulator late that data had been manipulated](https://en.wikipedia.org/wiki/Onasemnogene_abeparvovec) ✓ |
| 52 | RTX | [Tests engines far past their normal life](https://en.wikipedia.org/wiki/Pratt_&_Whitney_PW1000G) | [Impure metal powder in engines grounded many aircraft](https://en.wikipedia.org/wiki/Pratt_&_Whitney_PW1000G) ✓ |
| 53 | Shell | [Plans with several futures, not one](https://en.wikipedia.org/wiki/Scenario_planning) ✓ | [Overstated its oil reserves; $120 million](https://www.sec.gov/news/press/2004-116.htm) ✓ |
| 54 | CrowdStrike | [Published the full cause within weeks](https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/) ✓ | [One faulty file to everyone at once](https://www.crowdstrike.com/en-us/blog/falcon-content-update-preliminary-post-incident-report/) ✓ |
| 55 | AstraZeneca | [Five questions; stop weak projects early](https://www.nature.com/articles/nrd.2017.244.pdf) ✓ | [A measuring error gave some trial volunteers half a dose](https://www.bmj.com/content/371/bmj.m4564.short) ✓ |
| 56 | Thermo Fisher | [One improvement system in every bought firm](https://en.wikipedia.org/wiki/Thermo_Fisher_Scientific) | [Criticised after police used its DNA kits on a minority](https://en.wikipedia.org/wiki/Thermo_Fisher_Scientific) ✓ |
| 57 | IBM | [Kept whole and sold answers, not boxes](https://en.wikipedia.org/wiki/Louis_V._Gerstner_Jr.) | [Sold cancer advice by AI that did not deliver](https://en.wikipedia.org/wiki/IBM_Watson) ✓ |
| 58 | HSBC | [Spread over many countries](https://en.wikipedia.org/wiki/HSBC) | [Laundered drug money; $1.9 billion](https://en.wikipedia.org/wiki/HSBC) ✓ |
| 59 | Caterpillar | [98% of parts orders filled within a day, by its own count](https://www.cat.com/en_US/by-industry/industrial-power/parts.html) ✓ | [Bought a firm with false books; lost $580 million](https://www.worldcoal.com/mining/18012013/caterpillar_takes_-580_million_dollar_write_down_on_siwei_acquisition-171) ✓ |
| 60 | Toyota | [Stop at the first fault](https://global.toyota/en/company/vision-and-philosophy/production-system/) ✓ | [Admitted misleading people about a safety fault; $1.2 billion](https://www.justice.gov/opa/pr/2014/March/14-ag-286.html) ✓ |
| 61 | Texas Instruments | [Makes its own long-lived simple parts](https://en.wikipedia.org/wiki/Texas_Instruments) | [Lost a price war in home computers](https://en.wikipedia.org/wiki/Texas_Instruments_TI-99/4A) ✓ |
| 62 | Nestlé | [Makes products to local taste](https://en.wikipedia.org/wiki/Nestl%C3%A9) ✓ | [Boycotted for how it sold baby milk in poor countries](https://en.wikipedia.org/wiki/1977_Nestl%C3%A9_boycott) ✓ |
| 63 | L'Oréal | [Many brands, one lab](https://en.wikipedia.org/wiki/L'Or%C3%A9al) | [Accused of skin claims it could not prove; settled](https://www.ftc.gov/news-events/news/press-releases/2014/06) ✓ |
| 64 | Morgan Stanley | [Moved to steady fees after the crash](https://en.wikipedia.org/wiki/Morgan_Stanley) | [Old disks with customers' data were sold on; $35 million](https://www.sec.gov/newsroom/press-releases/2022-168) ✓ |
| 65 | Amgen | [Chose targets by human genes](https://en.wikipedia.org/wiki/Amgen) | [Pleaded guilty over how it sold a drug; $762 million](https://en.wikipedia.org/wiki/Amgen) ✓ |
| 66 | Netflix | [Breaks its own systems on purpose](https://en.wikipedia.org/wiki/Chaos_engineering) ✓ | [Split and renamed its service, then took it back within weeks](https://en.wikipedia.org/wiki/Qwikster) |
| 67 | Royal Bank of Canada | [Diverse earnings, steady for decades](https://en.wikipedia.org/wiki/Royal_Bank_of_Canada) | [Criticised for replacing staff with outside workers](https://en.wikipedia.org/wiki/Royal_Bank_of_Canada) ✓ |
| 68 | SAP | [One set of books for the whole firm](https://en.wikipedia.org/wiki/SAP) | [Bribes in several countries; over $220 million](https://www.justice.gov/opa/pr/sap-pay-over-220m-resolve-foreign-bribery-investigations) ✓ |
| 69 | PetroChina | [Long supply lines from many countries](https://en.wikipedia.org/wiki/PetroChina) | [A safety valve was taken off; a gas well blew and killed 243](https://www.aljazeera.com/news/2003/12/25/deadly-gas-explosion-in-china) ✓ |
| 70 | Wells Fargo | [Many small homes' loans, known well](https://en.wikipedia.org/wiki/Wells_Fargo) | [Sales targets led to two million false accounts](https://www.consumerfinance.gov/about-us/newsroom/consumer-financial-protection-bureau-fines-wells-fargo-100-million-widespread-illegal-practice-secretly-opening-unauthorized-accounts/) ✓ |
| 71 | Linde | [Builds the plant at the customer's gate](https://en.wikipedia.org/wiki/Linde_plc) ✓ | [A giant job in one country; about $1.15 billion frozen when politics changed](https://www.insurancejournal.com/news/international/2024/08/14/788410.htm) ✓ |
| 72 | Goldman Sachs | [Partners' own money at risk](https://en.wikipedia.org/wiki/Goldman_Sachs) | [Helped raise money that was stolen; over $2.9 billion](https://www.justice.gov/usao-edny/pr/goldman-sachs-resolves-foreign-bribery-case-and-agrees-pay-over-29-billion) ✓ |
| 73 | Disney | [One story used in many places](https://en.wikipedia.org/wiki/The_Walt_Disney_Company) | [Accused of letting children's data be taken; $10 million](https://www.ftc.gov/news-events/news/press-releases/2025/09/disney-pay-10-million-settle-ftc-allegations-company-enabled-unlawful-collection-childrens-personal) ✓ |
| 74 | Applied Materials | [Service contracts that outlast the sale](https://en.wikipedia.org/wiki/Applied_Materials) | [Shipped tools to a barred firm without a licence; $252 million](https://www.bis.gov/press-release/applied-materials-pay-252-million-penalty-bis-illegally-exporting-semiconductor-manufacturing-equipment) ✓ |
| 75 | Dell | [Built only what was ordered](https://en.wikipedia.org/wiki/Dell) ✓ | [Did not tell investors that payments from a supplier met its targets; $100 million](https://www.sec.gov/news/press/2010/2010-131.htm) ✓ |
| 76 | China Mobile | [Built services for the countryside](https://en.wikipedia.org/wiki/China_Mobile) ✓ | [A former vice chairman convicted of bribes](https://www.theregister.com/2011/07/25/china_mobile_exec_gets_death/) ✓ |
| 77 | Shopify | [Helps the small seller win](https://en.wikipedia.org/wiki/Shopify) | [Two staff took customers' records](https://en.wikipedia.org/wiki/Shopify) ✓ |
| 78 | Siemens | [Copies each machine in software first](https://en.wikipedia.org/wiki/Digital_twin) | [Bribes as a business system; $1.6 billion](https://en.wikipedia.org/wiki/Siemens) ✓ |
| 79 | Lam Research | [Engineers live beside the customer's line](https://en.wikipedia.org/wiki/Lam_Research) | [About a third of sales came from one country under export limits](https://www.zacks.com/stock/news/2817050/will-lrcxs-china-revenue-drop-below-30-hurt-2026-growth-outlook) ✓ |
| 80 | MUFG | [Stood by a partner in a crisis](https://en.wikipedia.org/wiki/Mitsubishi_UFJ_Financial_Group) | [One worker with the spare keys emptied customers' safe boxes](https://www.bk.mufg.jp/global/newsroom/news2024/pdf/newse1216.pdf) ✓ |
| 81 | Verizon | [Shares yearly what breaks companies](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds) ✓ | [Fined nearly $47 million for sharing customers' location](https://en.wikipedia.org/wiki/Verizon_Communications) ✓ |
| 82 | GE Vernova | [Repeats one design many times](https://en.wikipedia.org/wiki/GE_Vernova) | [A turbine blade broke and closed six beaches](https://en.wikipedia.org/wiki/Vineyard_Wind) ✓ |
| 83 | Alibaba | [Held the money until goods arrived](https://en.wikipedia.org/wiki/Alipay) ✓ | [Fined $2.8 billion for forcing shops to choose one side](https://en.wikipedia.org/wiki/Alibaba_Group) ✓ |
| 84 | Gilead | [Let others make cheap copies for poor lands](https://en.wikipedia.org/wiki/Gilead_Sciences) ✓ | [A cure priced at $84,000](https://en.wikipedia.org/wiki/Sofosbuvir) ✓ |
| 85 | McDonald's | [The same work written down everywhere](https://en.wikipedia.org/wiki/McDonald's) | [Onions from one supplier were the likely cause of 104 illnesses](https://cdc.gov/media/releases/2024/a1030-onions-mcdonalds.html) ✓ |
| 86 | American Express | [Service people stay for](https://en.wikipedia.org/wiki/American_Express) | [Accused of misleading small firms about cards; about $230 million, denied](https://www.nbcnews.com/business/business-news/american-express-pay-230-million-settle-doj-fraud-probe-deceptive-mark-rcna188031) ✓ |
| 87 | Inditex | [Small batches, twice a week](https://en.wikipedia.org/wiki/Zara_%28retailer%29) ✓ | [Workers of a supplier left notes in clothes: we were not paid](https://en.wikipedia.org/wiki/Zara_%28retailer%29) ✓ |
| 88 | BHP | [Split off what did not fit and kept the core](https://en.wikipedia.org/wiki/BHP) ✓ | [A mine dam broke and killed 19](https://en.wikipedia.org/wiki/Mariana_dam_disaster) ✓ |
| 89 | Allianz | [Spreads risk over the world](https://en.wikipedia.org/wiki/Allianz) | [A US unit hid a fund's risk from investors; pleaded guilty](https://www.sec.gov/news/press-release/2022-84) ✓ |
| 90 | Abbott | [Four lines so one can fail](https://en.wikipedia.org/wiki/Abbott_Laboratories) | [One factory shut, and baby milk ran short](https://en.wikipedia.org/wiki/2022_United_States_infant_formula_shortage) ✓ |
| 91 | LVMH | [Each house runs itself](https://en.wikipedia.org/wiki/LVMH) ✓ | [A court stepped in over exploited workers at small suppliers](https://fortune.com/europe/2024/06/11/lvmh-italian-dior-maker-investigation-luxury-goods-labor-exploitation-workers/) ✓ |
| 92 | Welltower | [Chooses sites with data](https://en.wikipedia.org/wiki/Welltower) | [Leaned for ten years on one operator that ran into trouble](https://www.yahoo.com/now/welltower-cuts-ties-troubled-nursing-040400999.html) ✓ |
| 93 | PepsiCo | [Brought its own store visits](https://en.wikipedia.org/wiki/PepsiCo) | [A large shop chain threw it out over price rises](https://www.cnbc.com/2024/01/05/some-carrefour-stores-in-europe-pull-pepsico-products-over-price-hikes.html) ✓ |
| 94 | Amphenol | [Each general manager decides close to the customer](https://amphenol.com/docs/annual-report) ✓ | [No large failure found in what could be read](https://en.wikipedia.org/wiki/Amphenol) |
| 95 | TotalEnergies | [Early and wide into power](https://en.wikipedia.org/wiki/TotalEnergies) | [An old tanker it hired broke and fouled the coast](https://en.wikipedia.org/wiki/Erika_%28tanker%29) ✓ |
| 96 | IHC | [Buys widely, very fast](https://en.wikipedia.org/wiki/International_Holding_Company) | [Share price up 42,000% in five years; no failure found](https://en.wikipedia.org/wiki/International_Holding_Company) |
| 97 | Arm | [Sells the design and lets all build](https://en.wikipedia.org/wiki/Arm_Holdings) | [Sued its own customer; the court sided with the customer](https://www.theregister.com/2025/10/01/arms_last_legal_claim_against/) ✓ |
| 98 | Citigroup | [Cut 14 countries to be simpler](https://en.wikipedia.org/wiki/Citigroup) | [Sent $900 million by mistake](https://en.wikipedia.org/wiki/Citigroup) ✓ |
| 99 | MediaTek | [Gives small makers a ready design to start from](https://en.wikipedia.org/wiki/MediaTek) ✓ | [Accused of making phones look faster in tests; it disagreed](https://en.wikipedia.org/wiki/MediaTek) ✓ |
| 100 | China Merchants Bank | [Service for ordinary savers first](https://en.wikipedia.org/wiki/China_Merchants_Bank) | [A former president convicted of bribes](https://www.chinadaily.com.cn/a/202402/05/WS65c0e330a3104efcbdae9cdc.html) ✓ |

## 9. As one stack: the order a life is built (2027-01-02)

The lessons above stand in the same order as the Stack in the Life OS. A step counts only on the ones below it, so when two pieces of work compete, the lower step goes first. The words live in `governance/giants-stack.json`; the order is our judgment.

| Step | What it learned from | You and your family | A team | A group of companies |
|---|---|---|---|---|
| 1. Protect | UnitedHealth, Home Depot, Chevron | Turn on a second step for your email today. | List every way in, and close one this week. | Ask each company for its list of ways in, suppliers included, and name an owner for each. |
| 2. Build the floor | Visa, JPMorgan Chase, Abbott | Name one thing your family leans on, and try its spare once. | Switch to the spare for an hour, on a quiet day. | Have a second person look at the largest trusted role, and run one stop drill across companies. |
| 3. Keep it steady and true | Toyota, CrowdStrike, Apple | Let one bill pay itself, and look at the true total once a month. | Send the next change to a few first, and wait a day. | Put the worst number first in the next board paper. |
| 4. Grow | Wells Fargo, Amazon, Alibaba | Keep one measure that matters to you, and drop one that does not. | Try to cancel your own product, and mend what made it hard. | Pair each sales target with one measure of what the customer gained. |
| 5. Reach further | Intel, Netflix, Coca-Cola | Give one new idea two hours, with a date to stop or go on. | Ask five customers before you change what they like, and write down whose work you build on. | Give it its own money and people, away from the one it may replace. |
| 6. Leave something good | Johnson & Johnson, Gilead, SK Hynix | Write one page: where things are and whom to call. Tell one person. | Write down how they would take everything with them, and try it once. | Agree the answer, and who may say stop, before the day comes. |
| 7. Grow stronger from shocks | Netflix, Alphabet, Meta | Write one line: what happened, and one thing you changed. | Run one small drill this month, and mend what it shows. | Share each cause, without names, with every company within a week. |

**Where you meet it.** Your step is in the Stack, under the layer you are on. The group's questions are in the board pack. A builder gets the lesson that fits the work in the brief. `./securax giants` prints all of it.

**How a trend is not missed.** Each day `giants watch` reads 13 official feeds: four of regulators (kept when a title names one of the 100) and nine of CISA and engineering teams (kept when the title is about a topic we follow). A topic is a trend when three different sources write about it within 30 days. At most one message goes out in seven days. Code counts; a person decides; nothing changes by itself.

**What it cannot see.** Only titles are read, and mostly American and European sources in English. The US consumer bureau and SEC filings refuse a program, and the FTC and the chemical safety board had no working feed on 2 January 2027. A company named only inside a text is missed.

## 10. Sources

Read on 2026-10-22. Most are news and secondary reporting; the RBI and US Department of Justice releases are primary.
- NVIDIA and CUDA: [Motley Fool](https://www.fool.com/terms/c/cuda-programming/), [btw.media](https://btw.media/en/jensen-huangs-long-cuda-bet-turned-the-gpu-into-a-computing-platform)
- Microsoft under Nadella: [Microsoft WPC 2014](https://news.microsoft.com/speeches/satya-nadella-wpc-2014-keynote/), [TechCrunch on GitHub](https://techcrunch.com/2018/06/04/microsoft-has-acquired-github-for-7-5b-in-microsoft-stock/)
- Google AdWords: [Search Engine Land](https://searchengineland.com/2000-in-review-adwords-launches-yahoo-partners-with-google-34831)
- Meta's mobile turn: [MIT Technology Review](https://www.technologyreview.com/2013/03/06/179555/how-facebook-slew-the-mobile-monster/)
- Anthropic's enterprise share (investor-reported): [TechCrunch](https://techcrunch.com/2025/07/31/enterprises-prefer-anthropics-ai-models-over-anyone-elses-including-openai)
- IBM under Gerstner: [Wharton](https://knowledge.wharton.upenn.edu/podcast/knowledge-at-wharton-podcast/lou-gerstners-turnaround-tales-at-ibm/)
- Tesla's updates: [Green Car Reports](https://www.greencarreports.com/news/1092515_tesla-model-s-electric-car-software-updates-since-2012)
- BlackBerry: [Washington Times/AP](https://www.washingtontimes.com/news/2012/jul/10/rim-seeks-patience-until-blackberry-10-ready/)
- Nokia: [Engadget](https://www.engadget.com/2011/02/08/nokia-ceo-stephen-elop-rallies-troops-in-brutally-honest-burnin/)
- Kodak: [BGR](https://www.bgr.com/2246470/kodak-invention-digital-camera-explained/)
- Yahoo: [iTechPost](https://www.itechpost.com/articles/22831/20160726/yahoo-sale-inevitable-failing-compete-google-purchase-facebook.htm)
- Intel: [Engadget](https://www.engadget.com/2013-05-17-outgoing-intel-ceo-regrets-not-getting-intel-cpu-in-iphone.html)
- Theranos: [NBC](https://www.nbcbayarea.com/news/business/money-report/former-theranos-ceo-elizabeth-holmes-sentenced-to-more-than-11-years-in-prison/3082761/)
- FTX: [US DoJ SDNY](https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison)
- WeWork: [Bloomberg Law](https://news.bloomberglaw.com/bankruptcy-law/wework-goes-bankrupt-capping-co-working-companys-downfall)
- Quibi: [PBS](https://www.pbs.org/newshour/arts/short-video-app-quibi-shutting-down-just-months-after-launch)
- Byju's:
  - [Deccan Herald on the FY21 accounts](https://www.deccanherald.com/business/business-news/byjus-losses-widen-to-rs-4588-crore-in-fy21-1145093.html)
  - [The Wire on Deloitte](https://thewire.in/business/deloitte-resigns-as-auditor-for-byjus)
  - [The Wire on insolvency](https://m.thewire.in/article/business/nlct-initiates-insolvency-proceedings-against-byjus-in-pettition-filed-by-bcci)
- Unacademy:
  - [TechCrunch on the valuation](https://techcrunch.com/2025/12/10/unacademys-founder-says-startup-is-now-worth-less-than-500m-confirms-ma-talks)
  - [TechCrunch on the sale](https://techcrunch.com/2026/09/01/indias-unacademy-sells-to-rival-upgrad-for-206m-about-94-less-than-its-peak-valuation/)
- Dunzo: [YourStory](https://yourstory.com/2025/01/dunzo-goes-offline-investors-co-founder-departs), [Rest of World](https://restofworld.org/2025/dunzo-shutdown-india-quick-commerce/)
- GoMechanic: [TechCrunch](https://techcrunch.com/2023/01/18/sequoia-india-backed-gomechanic-faces-severe-trouble/amp/)
- Zilingo: [The News Minute](https://www.thenewsminute.com/article/zilingo-sacks-ceo-ankiti-bose-over-complaints-financial-irregularities-164183)
- BluSmart and Gensol: [Value Research](https://www.valueresearchonline.com/stories/223978/sebi-bars-gensol-founders-over-ev-loan-diversion-tied-to-blusmart/)
- Builder.ai: [Silicon UK](https://www.silicon.co.uk/cloud/ai/builder-ai-sales-collapse-615436), [ACS](https://ia.acs.org.au/article/2025/the-company-whose--ai--was-actually-700-humans-in-india.html)
- Paytm Payments Bank:
  - [RBI press release](https://rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=57224)
  - [Outlook Business on the licence](https://www.outlookbusiness.com/corporate/rbi-cancels-paytm-payments-bank-licence-what-happens-to-your-account)
- Housing.com: [Fortune](https://fortune.com/2015/07/23/rahul-yadav-fired)
- Ola Electric: [BW Disrupt](https://bwdisrupt.com/article/ola-electric-faces-ccpa-show-cause-notice-amid-rising-consumer-complaints-535623)
- Hike: [TechCrunch](https://techcrunch.com/2025/09/13/hike-once-a-unicorn-shuts-down-as-india-cracks-down-on-real-money-gaming)
- Indian startup shutdowns: [Channel IAM on Tracxn](https://en.channeliam.com/2025/10/25/india-startup-closures-tracxn-report/)
