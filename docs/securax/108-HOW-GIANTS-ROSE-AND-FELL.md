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

Facts are from public reporting read on 2026-10-22 (section 8). Where sources disagree, or a fact is secondary reporting, it says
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
| 12 | An error is never swallowed without a word | [Yahoo, Facebook and others' data systems (University of Toronto study)](https://www.usenix.org/system/files/conference/osdi14/osdi14-paper-yuan.pdf) | 92% of the worst failures came from badly handled small errors | 195 of 864 places in our Python and 415 in the Life OS catch an error and say nothing; many are on purpose, none is marked so |  |
| 12 | Give an AI the fewest words that matter, not everything | [Anthropic; ETH Zurich study](https://arxiv.org/abs/2602.11988) | Rule files for coding agents: no general gain in success, over 20% more cost | AGENTS.md is about 12,000 tokens and goes out with every message | 26 |
| 12 | Test data and settings as strictly as code | [CrowdStrike](https://controlplane.com/blog/post/cloud-outage-report-2026) | 20 of 62 large cloud outages (32%) began with a setting or a release | News, prices and model lists reach devices without one shared checker | 88 |
| 7.5 | Close a known hole in days, and count the days | [Verizon's yearly breach study](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds) | 31% of break-ins now start with a known hole; 48% involve a supplier | Checked daily since December; the days from warning to fix are not counted, and one took two months | 25 |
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

- Five of nineteen are worth doing now. Eight need nothing: six are already held, one waits for customers and one does not apply.
- Our failed checks were mostly repeats. Of 24 red runs since 28 December, 8 were one fault and 3 another. Mending the first at once would have saved a third.
- The trouble was already falling: 27% of changes turned a check red on 28 to 30 December, 9% since.
- Nothing was kept from energy companies or from Netflix, because no measured effect could be read first-hand.

## 8. Sources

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
