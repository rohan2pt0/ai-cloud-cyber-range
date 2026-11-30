# Life OS 360: what we take, what we leave, and why

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🔴 Not built yet.** A decision, not a build (owner 2026-11-30): what we take from the Life OS 360 vision, what we leave and why, and the stage and trigger in governance/evolution.json for each part left; the taken items are queue items, and the promise card is its first slice. It turns amber as its slices ship. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner 2026-11-30. The owner shared a long "Life OS 360" vision (ten life domains, one shared engine, a home-to-global
resource ecosystem) and asked us to adopt the best of it without disturbing the core, after research, with brutal 80/20.
This page is the decision. The source material stays private; these are our own words.

## First, what we already have

Most of the vision is already built or queued, so we do not build it twice.

| Idea in the vision | Where it already lives |
|---|---|
| Deterministic code first, AI only proposes; the rejection pipeline; risk-adaptive oversight; consent tokens | Principle `trust-is-the-product`; queue `deterministic-backbone` (gateway slices 1 and 2 done) |
| Unified memory, proactive assistant, local-first | Queue `lifeos-blueprint` |
| One home screen that says what matters, what is at risk, what to do next | Today, `one-open-action`, Back to simple (red and amber only) |
| Wealth: net worth, cash flow, debt, insurance, tax, FIRE | Money tab, Money health with a path for each finding |
| Family, legacy, continuity vault, emergency sheet | Life papers, the emergency sheet, Crisis and continuity plan |
| Career, enterprise | Career compass, Venture |
| Resilience: risk register, recovery, no single point of failure | Risk register, doc 131, encrypted and ransomware-proof backups |
| Knowledge base, retrieval | Find anything (queue `find-anything`), Your AI history |
| Scenario simulator | What-if on the Life map |
| Data quality (stale facts) | "updated N days ago", queue `zero-typing-sweep`, `published-figures` |
| Measure outcomes, not features | `./securax progress`, the four delivery keys |
| Bloat guard ("the ability to say no" for the app itself) | Queue `use-it-or-fold-it` |

## What we take (the 20% that is new and earns its place)

Ranked by risk x reach / effort. All three are plain code, no AI, offline, and reuse the existing engines.

1. **Something changed (the life event engine).** One tap: a new job, a marriage, a baby, a move, a new home or loan, a
   loss in the family, retirement. Code works out, from the person's own profile, the 3 to 7 things that event touches
   across the app (cover and nominees, the emergency fund, the tax regime, the will, goals, the calendar) and lists
   each with its one action, through `gmRemedies`. Why: advisers agree that life events are when plans go stale, and
   nothing in the app joins them up today. Queue `life-events`.
2. **Too many at once (the ability to say no to the person).** When more than three goals are active, Goals says so
   plainly and offers one tap to park the ones furthest from done. Why: research on multiple goals finds that juggling
   several difficult goals makes people drop some, and that planning helps one goal but not many. Queue `goal-wip-limit`.
3. **Why I decided (a decision journal).** A big decision (from Something changed, the what-if, a Money health fix)
   asks for one optional line of why, and comes back in 90 days through the calendar contract: "did it work?". Why:
   outcome and hindsight bias are well established; writing the reason down before the result is the plain defence.
   Queue `decision-journal`.

## What we leave, and why

- **Ten separate "OS" modules.** We keep the tabs as they are. The ten domains are a lens for planning, not a new menu:
  a new screen would add choices, against `one-open-action` and `use-it-or-fold-it`.
- **PostgreSQL and a TypeScript backend as the system of record.** The Life OS is local-first for one person with no
  server (`amoeba`); its record is on the device, encrypted, exportable and synced. A server database is the rail for a
  household or enterprise edition (doc 97), grown only when a measured need appears.
- **LangGraph, Kafka or Redpanda, OPA, SPIFFE, serverless GPUs, a vector database.** No measured need today. The gateway
  already has the deterministic rails, the kill switch and the audit chain.
- **The numbers quoted for risk-adaptive gating (67% fewer incidents, 74% lower loss) and "80% of AI output rejected".**
  We could not find a source for them. The nearest research finds that more escalation to people can make a system less
  safe, so we keep risk-adaptive oversight as a principle and count our own rejections instead of borrowing targets.
- **The home-to-global resource ecosystem (solar, water, food, a village network, digital twins).** Real and worth
  doing, but a different product with physical investment. The Life OS part is already queued as `savings-levers`
  (rooftop solar with the subsidy and similar). The network levels stay a vision, not a build.

## Order

`life-events` first (highest reach), then `goal-wip-limit` (smallest), then `decision-journal`. Each is one slice to
the open models, one test, and the 44 px tap floor.

## Second review, 2026-11-30: the market case and a reference architecture

A second pasted analysis argued that demand for a private, proactive life assistant is real and that cloud-held memory
is fragile. What held up when checked: Meta bought Limitless (the AI pendant) on 5 December 2025 and stopped selling it,
and its desktop recorder was wound down; Wabi raised $55 million in October 2026 for a cloud "operating system for
life". What did not: the "52% want a personal assistant" figure is a forecast of adoption by technology leaders, not a
measure of demand; the "70%" comes from a survey a chip maker paid for; we found no source for "60% want wearable data
private" or for the star counts quoted. We quote none of them.

**What we take.** One thing: the Limitless lesson, made visible. The continuity test is already a principle
(`trust-is-the-product`), but a person cannot see it. So the Life OS gets one folded card, "Our promise to you", with
five lines a person can check, each with its proof and one action: it works with no internet and if our site goes away;
everything exports in one tap, readable without us; every part can be replaced (the model, the cloud, the device); no
company sees your data unless you send it; and the privacy model in one breath. Queue `trust-promise-card`.

**Corrected the same day, after the owner's plan was clear** (open source, public iOS and Android apps, possibly
millions of people and UHNW families at once, a paid tier funding the free core). Nothing above is "left out"; each
has a stage and a measured trigger in `governance/evolution.json` (Life OS: `population` and `sovereign`):

| Component | Needed when | Rail already in the repository |
|---|---|---|
| Kubernetes, autoscaling, multi-region | the public apps pass about 100,000 active installs (`users>100000`) | `gitops/` (KEDA, cert-manager, Falco, Kyverno, metering, tenants), `infra/terraform` |
| SPIFFE/SPIRE workload identity, Cilium segmentation | hosted services talk to each other, or a family takes a private node | doc 17 names both; `gitops/platform/policies.yaml` |
| NATS or Kafka | two hosted services must hand work to each other asynchronously | doc 17 and doc 59 |
| Temporal (durable workflows) | a hosted job must outlive a restart (long research, scheduled sync) | today it runs on the device or as a cron |
| Neo4j or a graph database | probably never: each person's graph is small and lives on their own device | the device store and SQLite |
| Health from wearables | after its own threat model (DPDP sensitive data; Apple HealthKit and Google Health Connect store rules), read on the device only | queue `wearables-health` |

The reason the order matters: the Life OS is local-first, so a billion people means a billion devices each carrying
its own data and its own load. What we host is thin (the encrypted sync relay, push, sign-in, payments, the optional AI
gateway), and that is what scales on the rails above. Building the cluster before the users would cost money every
month and protect nothing. The plan that turns this into numbers before the store launch is queue `public-scale-plan`.


## Sources

- Unsworth, Yeo and Beck (2014), multiple goals: a review and derivation of general principles, Journal of
  Organizational Behavior.
- Schmidt and DeShon (2009), "Something's got to give", Journal of Applied Psychology.
- Dalton and Spiller (2012), Journal of Consumer Research: planning helps one goal, not many.
- Baron and Hershey (1988), outcome bias; Fischhoff (1975), hindsight bias.
- Turan (2026), arXiv 2606.08919: an approval gate's escalation rate has a safety optimum in the middle.
- Financial planning practice on reviewing a plan after life events (several advisers and insurers).
