# AGENTS.md: how to work on SecuRAX

Read this first, whoever you are: the local builder (`./securax build` / `autobuild`), OpenCode, Codex or Claude.
It is the short version of what a new contributor would otherwise rediscover by trial and error. The hard rules are
in `BUILD-CONTRACT.md`; what went wrong before, and why, is in `LESSONS.md`. Read both.

## 0. The north star (read this before anything else)

SecuRAX exists for one reason: **the person or team using it must be visibly better off**. That means better work, better
decisions, a calmer and more purposeful life, risks really reduced. A feature that is secure, resilient and compliant but
unused, or that changes nothing a person can see, is paper: it does not count.

**The ultimate goal (`decide-for-life`, owner 2026-12-25):** the calm adviser that helps any person do well in every area of life, however tight
their limits. Every life plan is ONE decision, never a menu, and carries: the route (80/20, on their own facts, seen from all sides), a safety net on
the same effort, the worst case (its early sign, and what to do that day), the best case (how a win compounds), what the world learned (a named
source), and a feed or a review date. Lawful means only; say how sure; promise nothing. Held by `guiding-map/tests/test_decide_for_life.js`.

Before you build, answer three questions in the PR:
1. **What gets better for the person this week?** Name the outcome in their words (time saved, a risk closed, a goal moved,
   a decision made easier), not the mechanism.
2. **Where will they see it?** `./securax progress`, the Life OS, a phone message, the cockpit. If they cannot see it, they
   will not use it, and it will not help.
3. **How does it get them to use the estate more fully?** One clear next step, never a manual to read.

**First, size the effort (`effort-by-numbers`, owner 2026-12-24).** Before building anything, name the group it helps and check
`governance/effort.json`: everyday working people 75%, people short of savings 15%, the wealthy 10% until their trigger is met. Use
published figures, trends and the app's own use, then common sense. Scale a rare group down, never drop it; usefulness in the first
week beats a new feature. Held by `governance/tests/test_effort_by_numbers.py` and named first in every `./securax brief`.

**Then, pick by evidence (`best-by-evidence`, owner 2026-12-25).** Any choice with a published measure (a model, a tool, a plan) goes
through one rule, `governance/best_fit.py`: keep only what nothing else beats on both gain and cost, drop what does not fit our limit,
take the best of the rest, the cheapest inside its margin of error, then prove it on our own work. The sources are in
`governance/evidence.json` (`./securax bench best sources` tests them live); a repository passes licence and safety before stars. Held by `governance/tests/test_best_fit.py`.

**Measured, not assumed (`measured-not-assumed`, owner 2027-01-01).** Every part that uses AI is in `governance/benchmarks.json`: what good means, how it is
measured on our own work, the last result and the day to measure again. Measure before and after a change of model, prompt or data; do not ship a drop.
Held by `governance/tests/test_measured.py`.

The principles behind it:
- **Purpose (ikigai):** what they love, are good at, are valued for and the world needs. The Life OS wheel, OKRs and career
  compass carry it; never bury it under tooling.
- **Antifragility:** every failure must leave the estate stronger. A lesson, a test and a drill come out of it, and
  `progress` counts them. Writing it down is not learning (owner 2027-01-02): a loop is notice, name the cause, try, prove, hold seven days; anything less is
  counted as open (`./securax reflex`). And a clock that each update sets back never rings: test what must grow old with time really passing.
- **One door, no passwords (`one-door`):** a person signs in once, with an account they already have (a passkey, Microsoft or
  Google), and that is the only door. A new feature that needs sign-in never builds its own login screen and never keeps a password:
  add one entry to `governance/identity.json` (what it needs, the narrowest permission, what works as a guest, how one switch takes
  it away). Ask for a permission only when the feature is used. Everything works as a guest first. Fitness `signin-declared` fails an
  incomplete entry, an over-broad permission, and any new separate login: the count of separate logins only goes down.
- **Think like the attacker first (`threat-model`):** a component that crosses a trust boundary gets a plain-text threat model in
  `governance/threat-models.json` (parts, data flows, trust boundaries, then all six STRIDE ways) BEFORE it is built; each threat is mitigated
  with evidence that exists, accepted with a reason and a review date, or ruled out with a reason. Fitness `threat-modelled` holds it;
  the number of models only goes up. Doc 133 has the template.
- **Enterprise grade (`enterprise-grade`):** design every component as if for the largest organisations. Section 7 is the review to run
  FIRST in every session and before every merge, and how to spend a session's room.
- **Built for a human mind (`human-first`):** design for how people really behave, not how a spec says they should. People
  judge in seconds by the look (first impressions colour how usable and trustworthy everything else seems), then stay or leave
  by how it feels to use. Apply the vital few, in this order, to anything a person sees:
  1. **First seconds:** one clear promise, one obvious action, the premium look, useful in under a second, nothing to read first.
  2. **First week:** the right choice is the default; it works as a guest; it is already partly done for them (example data
     they correct); one tap, never a form.
  3. **Every day:** progress they can see; end each visit on a small win; recall a slip once and kindly, then help.
  4. **Never against them:** invite, never command (pressure makes people resist: "Mandatory" loses, "the floor is enough" wins);
     give them the choice and the off switch; no guilt, no fake urgency, no hidden costs, no dark patterns.
- **Plain words first, depth on request (`plain-first`, owner 2026-11-25):** what a person sees by default is everyday language, one number in rupees, time or a count they feel, and one fix; ratios, formulas, sources and theory sit one tap away under How we worked this out (or the glossary); never jargon or a bare ratio on the default view. `guiding-map/tests/test176.js` holds the count of jargon terms per tab and it only goes down.
- **Felt in use, calm by default (`felt-first`, owner 2026-12-02):** done means it works for one finger on a real phone and looks calm. Every control acts in every state (empty too); every pop-up closes by Close, Back, Escape and a tap outside, and a trip from it arrives; what matters sits near the top in body text; place by frequency (rare things appear only when due); ask one fact at a time, never a form; one look from tokens only (tonal surfaces, line icons, one filled action, soft blue for chosen; the wide-screen sidebar's selected item is gold (owner 2026-12-22); gold otherwise only on lit materials; the aura on headers and cards); light beats bulky; prove it with real touches, both themes, on the hosted build. Held by test218 (close), test230 (no hard-coded chosen colour), test231 (trips and placement) and the real-browser audits; the full text is in `governance/principles.json`.
- **Beautiful glass, clear reading (`glass-and-clarity`, owner 2026-12-08):** every look choice serves reading and the task, or it goes.
  Frosted glass and a soft glow come only from the shared tokens (`governance/design.json`, `guiding-map/shared/lux.css`), only on what
  floats, never glass on glass; a glow marks one chosen or lit thing. One dated exception (owner, 2026-12-22): on the wide overview the real
  sky fills the page and the sidebar and cards are clear liquid glass (`.sx-glass`) over it, inside `body.gm-glass` only, one blur per panel,
  each scrim only as thick as its words need (rule 3 of `lifecycle/clarity.py`). Glass reads with no blur at all (Safari never reports Reduce
  Transparency), and every blur has a `prefers-reduced-transparency` fallback. Pinch-zoom is never blocked; maps and charts get pinch, pan
  and fit. Body text 16 px or more on a phone, contrast 4.5:1 or more in both themes, lines up to 75 characters, a scrim under text on a busy
  background. Calm colour (tonal surfaces, one accent, status in colour and words); motion that settles; targets 44 px or more within a
  thumb's reach; 80/20. Held by `lifecycle/clarity.py` (fitness `glass-and-clarity`) and `guiding-map/tests/clarity_audit.py`; the research is
  `docs/specs/glass-and-clarity.md`.
- **Ten out of ten, on every page and every phone (`ten-out-of-ten`, owner 2026-12-27):** every public page and app is as good as the best in the
  world, and a build that makes one worse does not go out. Something true on the screen within 1.5 s on a mid-range phone and a slow line; the app
  before its decoration; only what this person needs now (languages, diagrams and rare tools come when opened); never the same file twice; nothing
  jumps; no request for what is not there; lighter never means visibly worse. Every page has its own title, description, address, main part and words
  for its pictures. Measured on every build by `tools/web_quality.py` (our crawler, plus Google Lighthouse with `--speed`); the floors in
  `governance/web_quality.json` only go up. The Android and iPhone apps are built from the same published files. Reference: doc 141.
- **Borrow the best, by the numbers (`borrow-the-best`, owner 2026-12-10):** before designing an interaction, find the matching proven pattern in
  `governance/patterns.json` (the world's most-used apps' best features, each with a number and a source, ranked by evidence × reach ÷ effort:
  smart default, show the total, rings, endowed progress, streak with grace, undo instead of "Are you sure?", one-tap action, predict the input,
  find and do, shuffle, year in review, kudos) and use it with its guardrail. Adapt the mechanism, never the brand; the calm default stays; no
  variable-reward loop on a core path, no guilt, no fake urgency. A new pattern enters only with a source and a number. Research:
  `docs/specs/borrow-the-best.md`; held by `governance/tests/test_borrow_the_best.py`.
- **Every issue has a path (`every-issue-has-a-path`, owner 2026-11-25):** every issue, KPI or KRI the estate flags shows its 2-3 most
  effective fixes, computed by code from the person's own numbers, ranked by impact ÷ effort, with conditions, sources and one action;
  never a red number alone. One engine: `REMEDIES` and `gmRemedies(issueId, ctx)` in `guiding-map/ops.js` (pure; no AI). `test172.js` holds it.
- **See the whole (`whole-view`):** think like the great generalists. Before you build, run the **360 review** on the change and
  write the answers in the PR:
  1. **Person:** who uses this, in what moment and mood, and what do they feel at each step? (`human-first`)
  2. **First principles:** what is the real need? Question the requirement, delete a part, simplify, and only then speed up and automate.
  3. **Whole system:** what else does it touch: other apps, data, identity, failure, cost, the next ten years? (`./securax impact`)
  4. **Craft:** is the unseen part (errors, empty states, slow network, dark mode, a screen reader) as finished as the demo?
  5. **Proof:** which test, audit or number shows it worked for a person, not just that it runs?
  6. **Ethics:** would we be proud to show the person exactly how and why it nudges them?
  7. **System:** which loop makes this happen without willpower, and what is its one binding constraint? (`build-the-system`)
- **Build the system, not the goal (`build-the-system`):** people do not rise to their goals; they fall to their systems. For any
  outcome (a habit, a review, a check-up, a sale, a release) build the loop that makes it happen without willpower, and judge a
  change by whether the loop now runs:
  1. **Cue:** when and where it starts: the calendar (`in-the-calendar`), one phone message, a screen they already open.
  2. **Smallest step:** the floor that still counts (two minutes, one tap); make the right step the default.
  3. **Visible reward:** a win shown at once (the ring, a streak, progress), so the brain wants it again.
  4. **Environment:** remove the friction from the right step and add it to the wrong one.
  5. **Feedback:** a regular review that measures the outcome and improves the loop (`progress`, the four delivery keys).
  6. **Constraint:** find the ONE bottleneck that limits the whole loop (time, money, attention, a dependency, a person) and
     fix that first; 80/20 everywhere else. Prefer the loop that delivers value soonest and pays for itself.
- **One open action (`one-open-action`):** the Stack's discipline on every screen where things compete. Exactly one primary
  action in view, chosen for the person by risk (the lowest unfinished layer, else risk × reach ÷ effort); everything else
  folded under "Later (n)" until it is done; "Show only the vital few (80/20)" where a list is long. Never make the person
  choose what to do next. `guiding-map/tests/test39.js` holds it on the Life OS and the kit, `test32.js` on the Command Center.
- **Ask once, show by how often it changes (`ask-by-frequency`, owner 2026-11-11):** a fact is asked once, in one place (the Life OS
  profile, the kit's profile), and every screen reads it; never a second form for it. Place each field by how often it changes:
  - **Fixed** (name, birth date, family, country, retirement age): asked at first set-up, then tucked under one line that shows them.
  - **Changes** (investments, savings, spending, a loan balance): one tap away where it is used, with "updated N days ago", and
    invited back on its own rhythm (a monthly cue), never a whole form.
  - **Derived** (an age, a total): worked out, never asked.

  Every friction a person meets goes into `governance/frictions.json` (where, what, the fix, its state); the open count only goes down.
  `guiding-map/tests/test42.js` holds it on the Life OS.
- **Friction by consequence (`friction-by-consequence`, owner 2026-11-11):** place each action by what it costs to get wrong, then by
  how often it is used. Safe and frequent (save a backup, tick a habit): one tap, in plain sight, the default. Rare: folded under one line.
  Irreversible (erase, overwrite, a readable copy of private data): away from the daily path and the safe buttons, never a primary, says
  what will be lost, offers the safe step first, and needs a typed confirmation. `guiding-map/tests/test46.js` holds it on the Life OS.
  **And a way back, always (owner, 2026-12-31):** a tap made only to see what something is must lose nothing. Small removals: one tap through
  `gmTake(label, keys, act)`, which shows Undo and keeps the piece seven days in Recently removed. Costly or unclear ones: `gmAskFirst` says what it is,
  what goes and what stays, and the main button keeps it. Final ones: a typed word. Name a menu row for the thing, never for the damage. Each removal has
  a line in `governance/removals.json`; `guiding-map/tests/test_undo_every_removal.js` fails on one that is missing or does not do what it says.
- **Built for the world, at home in one place (`global-ready`, owner 2026-11-10):** SecuRAX launches for ultra-high-net-worth people
  worldwide, while the owner uses it at home first. So: every visible word goes through the catalog (`K.t` in the kit, its
  overlays for an edition's content); numbers, dates and money through `Intl` with the person's region; CSS uses logical
  properties so Arabic and Hebrew work right to left; and content true in one country only carries a `where` tag. A region
  switch chooses **Local** (one country's rules and money: India today) or **Global** (no country assumed); the device sets
  the first default. Launch languages are reviewed by native professionals before a global launch; machine drafts stay beta.
- **A system lives in the calendar (`in-the-calendar`):** anything that repeats (a ritual, a review, a check-up, a renewal) gets
  "Add to calendar" next to it, made from the ONE registry in `guiding-map/ops.js` (`CALENDAR`), never a one-off file. The contract,
  so a later version never clashes with an earlier one:
  - an item's id, and so its UID, is permanent: never delete or reuse one; retire it (`retired` date: UNTIL plus CANCELLED);
  - its start date is fixed, not "next from today";
  - raise its `v` (SEQUENCE) whenever its time, rule or wording changes;
  - tell the person to import into the same calendar each time (apps match by UID per calendar).

  `guiding-map/tests/test38.js` lists every id ever handed out and fails if one disappears.
  Things that happen once on the person's own date (the career plan, renewals from their papers) follow the same contract
  in `gmCalendarDated`: the UID comes from the item's permanent id, the date is its own, a ledger on the device raises
  SEQUENCE when the date or wording changes, and a done or vanished item goes out once more as CANCELLED (`test40.js`).
- **Reuse first (`reuse-first`, owner 2026-11-13):** every SecuRAX app shares one craft. The shared look lives in ONE file,
  `guiding-map/shared/lux.css` (keycaps and jade, round checks, the gold crest, the night-sky header, the gold primary, the
  quiet action), and every app builds it in: the Life OS through `guiding-map/build.js`, every kit edition such as Vantage
  through `governance/oskit.py`. A new primitive goes there first, then any app uses it; an app adds only its own context and
  maps its class names in the file's adapter section, never keeping a private copy. The kit's lock, plain English, one open
  action and the threat-news engine follow the same rule: build once, reuse everywhere. `governance/tests/test_shared_look.py`
  holds it. The real-world objects (the moon, gold bars, water in glass, tree rings, the cloth flag) live in ONE engine,
  `guiding-map/shared/world.js` (`SXWorld`), each with a fixed meaning in its `CATALOG`: use one per card, for that meaning only
  (`test159.js`).
- **Own the rails (`own-the-rails`, owner 2026-12-27):** build our own supply chain a little with every job. Do the job first, then keep
  the part that will be needed again as one small engine with a plain contract, used by a real product; never an engine nobody uses yet.
  `governance/rails.json` lists each engine, who uses it, which outside parts it leans on and what we do the day each is gone. Look there
  before a new job; after it, ask which part to keep. Sovereign means replaceable, not isolated. Held by `governance/tests/test_rails.py`.
- **Learn from the giants, twice (`learn-from-the-giants`, owner 2027-01-02):** copy how the best large companies work and avoid how some failed; the sourced list is
  `governance/giants.json`. Before a change that reaches everyone, ask: everyone at once? Could it lock out the repairer? Can a robot remove the last working copy? Does a key
  leave its place? A way in without a second proof? Does a flattering number hide the truth? Did only its maker look at it? A yes is mended first.
  One order for a person, a team and a group (`governance/giants-stack.json`, `./securax giants`): protect, floor, steady, grow, reach, legacy, stronger; the lower step goes first.
- **Fits the machine (`fits-the-machine`, owner 2027-01-02):** one loop on every phone, laptop, server and fleet: sense, decide, adapt, prove. One place per
  device answers how strong it is and how hard pressed it is now; nothing else asks the hardware. Three levels (Full, Light, Floor): each optional part names
  its lighter form. Strain counts for more than core counts; down fast, up slowly. Ornament goes first, then extras, then AI size; safety, sign-in, backups
  and saved data never go. What is not used sleeps. The full text is in `governance/principles.json`; queue `machine-sense-1` to `-5`.
- **Fits by itself (`fits-by-itself`, owner 2026-12-27):** every film, picture, animation and sound takes the form of its device with nothing
  to set: shape, reading size, sound mix (phone speaker or full), weight, and the person's own wishes. One sense of place serves all:
  `guiding-map/studio/fit.js` (`SXFit()`); a new film or picture asks it, never its own guess. Prove it on six shapes: phone, phone sideways,
  folding phone, tablet, laptop, television. Held by `guiding-map/tests/test_story_film.js`.
- **Open and close strong (`open-and-close-strong`, owner 2026-12-27):** a film, a launch or a finished goal opens on one strike out of
  silence, builds by adding players and height, takes everything away for one held breath, lands in a brighter harmony with the picture on
  the same beat, and ends on one last word that rings into the dark. Borrow the mechanism of the great openings, never a melody. Daily
  screens stay calm. Say a video's true resolution when you hand it over. Held by `guiding-map/tests/test_story_film.js`.
- **A striking part belongs to the studio (`living-parts`, owner 2026-12-29):** a scene or engine good enough to amaze joins the shelf `governance/studio-parts.json` in the same change:
  one source, a plain interface, licence, threat model, who uses it and where it helps next. Look there before building anything that moves; never keep a copy. Held by `governance/tests/test_studio_parts.py`.
- **Stunning on every screen, made for humans (`every-device`, owner 2026-11-14):** how it looks and feels is the most
  important feature, because the person is human. Every element must look stunning on every device people really hold
  (Android and iPhone, small and large; iPad upright and sideways; laptops and large monitors) and adapt to each display,
  not merely shrink: size and shape, pixel density, the notch and home bar, orientation, touch or pointer, motion and theme.
  It never breaks its form: no sideways scroll, no cut-off word, nothing under the notch, every control finger-sized, the main
  action always on screen. Prove it with `python3 guiding-map/tests/device_audit.py OUTDIR` (9 device profiles x every key
  view) and look at the screenshots, not only the score.
- **Immersive and real (`immersive-real`, owner 2026-11-22):** make every surface feel like a living world true to life, the craft the best open-world game studios use: the person's own data is the world; actions have visible consequences across screens; time passes (bills fall due, leases end, seasons turn); drills and scenarios play out with real stakes, timing and an after-action review. Realism means faithful to the real rules and thresholds, never invented drama. Calm by default, reduced motion respected, nothing addictive, no fake urgency, and no copying of any game's names, art or story.
- **Trust is the product, sovereign by design (`trust-is-the-product`, owner 2026-11-24):** people want a personal AI that runs their life, but trust,
  not intelligence, is the ceiling. 80% boring, auditable code and 20% AI: code decides, AI only proposes, no AI in the authorisation path.
  Every AI output passes the rejection pipeline (schema, types, policy, idempotency, audit) before it touches the person's data; count the
  rejections. Oversight is risk-adaptive: reversible and low-stakes runs with an undo; irreversible, external or sensitive asks first;
  ambiguous does nothing and asks with a default. Memory is the person's: local-first, partitioned, read only through a scoped, expiring
  consent token, fully exportable. Every feature passes the **continuity test**: it works if our servers vanish, everything can be taken away,
  every part (model, cloud, device) can be replaced, and its privacy fits in one breath. Models are swappable; the orchestration, consent and
  evaluation layer is the asset. Build first for the privacy-literate person who will check these promises. Queue `deterministic-backbone`.
- **Signature features, perfected (`signature-perfect`, owner 2026-11-14):** the distinctive features (the three rings, the
  night-sky lock, the seal, the lit materials, the keycaps, and each new one) are what people remember and come back for, so
  each is perfected in every aspect, not just made to work: meaning at a glance and one tap that explains it; a material true
  to nature; motion from physics that settles; every device, theme and state (empty, partial, complete) finished; accessible;
  light on the device; and a test that holds it. They are listed, with that bar, in `governance/signatures.json`.
- **A masterpiece people feel (`masterpiece`, owner 2026-12-25):** a moment that matters is made as a work of art, as the opening was: one
  gesture; one clock for light, motion, sound, words and touch, measured; one element of nature with a true meaning, by its real physics;
  earned and rare (at most once a day a kind, never on an ordinary tap); silent and never in the way; shown to the person until they love it.
  Reuse `guiding-map/shared/moment.js` (`SXMoment`); add a new moment there with its meaning and a test (`test_earned_moments.js`).
- **Designed with nature (`natures-design`, owner 2026-11-14):** people have always revered nature (sunrise and sunset, water,
  rain, rainbows, the northern lights, fire, emeralds and rare metals, snow, natural symmetry, a peacock's feather, rare birds'
  colours, many living things in one cohesive whole). Borrow from it so the apps feel priceless, calm and soothing: palettes,
  geometry (symmetry, the golden ratio, spirals) and motion (springs, orbits, damping) from nature and physics, materials
  rendered from real optics, never imitated. Sparingly: one natural element per surface, for its meaning; never kitsch, never
  at the cost of reading or speed; the least friction and 80/20 everywhere. The beauty serves the person, and rests when they do.
- **Nothing to install, nothing to configure (`zero-setup`, owner 2026-11-14):** a person never installs a second app, edits a
  file, copies a token or types an address to get value. Use what they already have: the app itself (web push, the share sheet),
  one consent tap on an account they already use (`one-door`), or the estate doing it alone. It just works; else one tap; else one
  scan; never a manual. A terminal, an `.env` line or a third-party app is an owner-engineer fallback only, folded away, and an open
  entry in `governance/frictions.json` until a zero-setup path replaces it. Count a newcomer's steps to the first win: one is the bar.
  **Secrets too:** the estate makes every token, key and credential itself, keeps it in one place, and hands it to a device by the
  pairing scan or the one-door sign-in. Never ask a person to copy, paste or retype a secret, and never the same one in two places.
- **A way back before anything that cannot be undone (`way-back-first`, owner 2026-12-28):** before any decision or build that destroys, locks away or
  replaces what a person cannot easily make again: prefer the change that can be undone; set the old thing aside, never erase it at once; two different
  kinds of way back in, each **shown to work**, before the step is allowed; erase last, on request, after a wait, enforced by the machine that holds the
  data; rehearse the worst case (every device gone, the code lost) in a test; say beforehand what stops. No way back possible: bring it to the owner,
  do not build it. Every destructive command is listed in `governance/irreversible.json`; `governance/tests/test_way_back_first.py` fails an unlisted one.
- **Kind when something goes wrong (`kind-in-trouble`, owner 2026-12-29):** what happened, what is safe, one thing to do, and it tries again by itself.
  A missing or waking page is a real, calming photograph; where money, health, safety, a lock or data is at stake: no picture, no joke, only calm words and
  the next step. The pages live in `local/compose/door-edge/kind/`; held by `governance/tests/test_kind_in_trouble.py`.
- **Small wins, shown:** progress you can see keeps people going.
- **Least effort for the person:** the estate does the remembering, the checking and the reminding.
- **Start as an amoeba, carry the DNA (`amoeba`):** ship the simplest living thing that helps today — one person, no
  server, offline — but carry the full blueprint inside it and build the dormant seam (the *rail*) that lets each part
  grow into its enterprise form. When you offer options, make the simplest that works the natural first choice, and still
  lay the rails for the larger ones so they can self-assemble when conditions call for them. Nature is the architect: a
  cell becomes an organism only as conditions warrant. So the estate senses its own conditions — favourable (more nodes,
  more teams, traffic north-south and east-west, spare resources) and unfavourable (load, failure, a lost node) — and
  grows the next form when they warrant it: the safe, in-box steps by itself, the ones that provision, cost or touch
  endpoints behind a human's approval. Declare each capability's growth path in `governance/evolution.json`; fitness
  `evolution-declared` fails an enterprise-capable feature that ships no rail to become one, and `./securax evolve` shows
  what is ready to grow. Never build the organism before the amoeba is alive and used; never ship an amoeba with no DNA.

**Decide and recommend (the owner, 2026-11-10).** The owner wants decisions, not questions. Take the best decision, say what you
chose and why in one line, and act: merge a PR the owner approved once every check is green, and pick the order of the queue by
risk × reach ÷ effort. Ask first only for what is irreversible, costs money, touches the owner's devices or accounts, or is
published beyond the repository.
**Find the frictions yourself (owner, 2026-11-18):** do not ask the owner where something hurts. Read the app's own signals
(`gm_friction_seen`, `governance/frictions.json`, the screens a newcomer would meet) and fix the worst first; ask only when he says so.
**IP first, then paper, then episode (`ip-first`, owner 2026-11-18):** the repository is public, and in India an inventor's own
publication before filing can destroy a patent. Before the first public commit of a mechanism you believe is new, write the
private invention note (`docs/templates/invention-note.md`, kept in `vault/ip/`) and mark the queue item `"ip": "candidate"`;
the owner decides file, publish or know-how. The same note becomes the paper and the build-in-public episode (`docs/specs/ip-and-papers.md`).

Every feature in `features.json` carries its `outcome` (what gets better) and `shows` (where the person sees it); fitness
`outcomes-declared` fails one that does not.

**Built for one, ready for many (doc 97).** Every component is built once, for a person first, on the shared platform
(identity, roles, audit, tenancy, policy, metering, export, residency, continuity), so the same code can later serve an
organisation of any size. Declare each feature in `governance/suite.json`:
- the edition it starts in;
- the platform services it uses;
- what its enterprise version adds.

Never build a private copy of a platform service inside a component: if a component needs roles or audit, use or improve
the shared one. Fitness `enterprise-declared` fails an undeclared feature and any service claimed as built without its files.
The core stays free to use: everything a person needs to be safe, SSO and export included (FSL-1.1-MIT, each release MIT after two years; LICENSING.md).

**One source for principles and news (doc 95, section 6).**
- The principles live in `governance/principles.json`. Improve them there, never in one app. `./securax os check` then makes every app rebuild with the change.
- Every feature in `features.json` carries its `added` date, so the Command Center, the docs, the README and the weekly progress message all show what is new.
- A kit change that people would notice gets a line in `guiding-map/kit/whatsnew.json`.

**One feature at a time (owner, 2027-01-03).** A new feature starts from `/grill-me`: questions, a project page, then stories in `stories/`. Build one,
the owner uses it for a day or two, it is fixed and understood, then the next. `python3 lifecycle/stories.py` says where things stand. Repairs,
security fixes and dated duties do not wait for it; a new feature nobody grilled does.

## 1. Pick the tier before you start

**Claude is the navigator, the open models are the builders (owner, 2026-11-10).** A Claude session never builds local or
opencode-tier work by hand: it invokes the `delegate` skill, which routes the task and hands it to OpenCode Go (path B,
`lifecycle/delegate_here.sh`, works in any cloud session because the proxy injects the opencode.ai key). The repository hook
(`.claude/settings.json` -> `lifecycle/navigator_hook.py`) puts this rule and this month's Claude share in front of every
message, so it does not depend on the model remembering. `./securax ai share` is the score: Claude at or under 20%.

Run `./securax route "the task"`. It names the tier, and why:

- **local**: one area, an existing pattern, a clear test. `./securax autobuild "…"`.
- **opencode**: several files, but the design is decided. `./securax opencode`.
- **strong**: security, crypto, auth, sync or merge logic, regulator mapping, or a change across many areas. `./securax autobuild "…"` uses the strong open models by itself; work on it by hand in `./securax opencode --strong` (doc 83).

Before you start, `./securax brief "the task"` prints the likely files, the lessons that apply and the checks that prove it (autobuild sends it to the model by itself).
From a Claude chat, the `delegate` skill (`.claude/skills/delegate/`) does this for the owner: it routes the task, sends local and opencode work
to the open models (`autobuild.yml`), and keeps Claude for strong-tier work and the review before merge.
To ship, `./securax ship pr`, then `./securax ship watch N --fix 2 --merge` (doc 98): it watches CI, fixes red with autobuild and merges when green.
Before merging anything the router calls strong, get a second look: `./securax review`. `./securax ai share` shows who did this month's work
(Claude, the open models, you). Commits made with SecuRAX's own models end with the line `Assisted-by: SecuRAX open models`.

## 2. Where things are

| Path | What it is | Its tests |
|---|---|---|
| `securax` | the one CLI (bash): each command is a `case` branch with a usage comment | `sandbox/` journeys |
| `governance/*.py` | standard-library Python modules, each with a docstring that is its CLI help | `governance/tests/` |
| `apps/llm-gateway/` | the AI gateway (FastAPI): rails, identity, allowance, kill switch, audit chain | `apps/llm-gateway/tests/` |
| `guiding-map/` | the Life OS PWA: edit `ops.js` (or the app code above the ops marker in `index.html`), then `node build.js` | `cd guiding-map && npm test` (jsdom), `guiding-map/tests/*.py` |
| `lifecycle/` | fitness checks, impact map, forge gate, diffcheck, vet, routing | `lifecycle/tests/` |
| `website/`, `docs/` | product site and MkDocs docs; `bash website/build.sh` builds both | `mkdocs build --strict` |
| `vault/` | private data (workbooks, registers, ticks). Never commit it, never paste it | — |
| `features.json` | the one list of what SecuRAX can do; `python3 tools/features_sync.py` writes it into the Command Center, website, docs home and README | fitness `features-current` |

## 3. Before you call it done

1. `ruff check .` and `python3 -m pytest -q` (or `./securax verify`, the same floor CI enforces).
2. A PWA change: `node build.js`, then `npm test` in `guiding-map/`, then `python3 guiding-map/tests/ui_audit.py OUTDIR`. It must report 0 page errors and 0 contrast failures, in both themes.
3. `git add -A`, **then** `python3 -m lifecycle.fitness`: untracked files are invisible to the impact-map check.
4. The paperwork that rides with every change:
   - **CHANGELOG:** a line under `[Unreleased]`. A change may add `changes/<branch>.md` (one line, no bullet) instead of editing `CHANGELOG.md`; `python3 tools/changelog_fold.py` folds it in.
   - **Status lights:** edit `docs/status.yml`, then run `python3 docs/sync_status.py`.
   - **Docs nav:** a new doc goes in `mkdocs.yml` nav.
   - **README:** `python3 tools/readme_sync.py`.
   - **A new or renamed feature:** edit `features.json`, then `python3 tools/features_sync.py` (it also refreshes every counted fact).
   - **Its suite entry:** add it to `governance/suite.json` (edition, services used, what enterprise adds); `./securax suite check`.
   - **A new command:** a line in `./securax help` (fitness `commands-in-help`).
   - **Docs build:** `mkdocs build --strict`.
5. Re-read your own diff as a reviewer would. Fix what you find before anyone else sees it.

## 4. Rules that are easy to break

- **Brand values** (domain, e-mail, names) live only in `brand.env`; `./securax config check` fails otherwise.
- **The repository is public:**
  - no personal data, no employer or role hints, no uploaded document text
  - no name on the private list: `./securax privacy check` (only fingerprints are stored; `privacy add "Name"` adds one)
  - regulator documents are cited by reference and paraphrased, never copied
- **Test data must not look like real data.** The PII gate flags 13–19 digit runs, including all-zero GUIDs. Use obviously fake values.
- **Generated files stay out of git:** `portal/cockpit*`, `portal/navigator*`, `portal/setup.json`, `website/docs/`.
- **No new dependency or network call** without a reason in the PR. The estate must run offline.
- **Never weaken a rail, skip a test or fake a green** to finish (`diffcheck` and `forge gate` catch it).
- **Users are not experts.** Every command a user sees must work exactly as printed. Never print a placeholder such as `FILE.xlsx` without a fallback that finds the file.
- **Never depend on a file the user may not have.** Ship a working default (like the starter control library) and let their own file improve it.
- **Names, not ports (doc 99).** Never show a person `localhost:PORT`. Use `web_url` in the shell, or `governance/addr.py` in Python. Fitness `no-raw-addresses` fails a new one.
- **Ready for any device (owner 2026-12-26).** A feature with a live state says in `governance/things.json` which thing shows it to a mirror, a home hub or a home-built device
  (or `none: why`), and speaks through `SXThings` or `governance/things.py`, never its own link. A device only moves things to the safer side; starting, approving and paying stay with a person.
- **Links never break (doc 99).**
  - A doc may link to any repository file: the build sends it to GitHub.
  - A link to something that exists nowhere fails `mkdocs build --strict`.
  - Never write the brand domain into a link: use `{{SITE_URL}}`, which stays on GitHub Pages until `./securax site live`.
- **No hand-kept counts.** A number on a page (tests, journeys, maps) is a `<!-- fact:NAME -->` that the generator fills.
- **Write plainly:** short sentences, one idea each, no jargon without a gloss.
- **Calm screens (doc 100).** Show what needs the person, why, and one action; fold what is fine. Use the tokens in `governance/design.json`; a page in its `pages_on_the_standard` is held there by `test_design_standard.py`.

## 5. When you learn something

When a check failed for a reason the next agent could avoid, add one line:
`./securax lessons add "what happened → what to do instead"`. Autobuild does this by itself when a red attempt turns green.

## 5b. A session can end at any time: leave nothing only in your head

A usage limit, a restart or a closed laptop can end a session mid-task. Work that is not on GitHub, and asks that are not
written down, are then lost. So:
1. **Push each round** before any long wait (a CI run, an agent): a cloud container is reclaimed when the session ends.
2. **Write down every ask you have not finished** in `governance/queue.json`, in our own words, with a due date and the next
   step, in the same commit as the work you did finish. Close an item (`"state": "done"`) where it was finished.
   Before a session ends or changes subject, run `python3 tools/asks_check.py`: every ask is done, or has a queue item with a date.
3. **Bring back agents' work** before you stop: an agent's scratch copy (`.claude/worktrees/`) lives only in this session.
4. `./securax backlog` lists what is not finished from every source; the daily `backlog` workflow keeps it in one GitHub
   issue, so the next session (or the owner, on a phone) starts from it rather than from memory.

## 6. When the owner shares documents or a new idea

1. **Read all of it, and keep it private.** Uploaded material stays in `vault/` or a scratch folder. The repository gets only the cue, in our own words.
2. **Diagnose before building.** Compare it with what already exists. Fix what is broken; do not rebuild what works.
3. **Take the 20% that gives 80%.** Risk first, then what the current machine and budget allow. Say plainly what waits, and give it a target date.
4. **Apply it without breaking anything.**
   - **Blast radius:** run `./securax impact` to see what the change can affect.
   - **Proof:** tests and a sandbox journey for the new behaviour.
   - **No new single point of failure:** a second copy, a fallback, or a way back.
5. **Bound what grows.** Anything new that writes data names its limit and its storage tier (doc 80), and `storage --auto` can clean it.
6. **Record it.**
   - **Ledger:** one row in the ledger of the doc it touched (for the range, "Cues taken from your material" in doc 79).
   - **CHANGELOG:** one line.
   - **Status:** the doc's status light.

## 7. Enterprise grade, and a session that does not run out of room

**Run these five lenses first in every session, on what you will touch, and before every merge.** Fix the cheap findings now; put the rest in
`governance/queue.json` with a date and the next step. Say plainly what you could not test.
1. **Single points of failure.** What stops if one machine, host, account, key or person is gone? (`./securax resilience`; the register in doc 131.)
   Add a second node, active-active where it can be, active-passive where it cannot.
2. **Friction.** Any login, step or screen a person repeats or needs a manual for? (`one-door`; `governance/identity.json`; fitness `signin-declared`.) Guest first.
   Walk the change as a first-time person on a phone, then as a tired one at night: count the taps, the words read and the
   facts typed to the result. Each must be the fewest possible: the estate fills what it can, asks one fact at a time,
   and never asks twice. The friction budget (`least-friction`, owner 2026-12-05) holds the taps of the top journeys and
   only goes down.
3. **UI and UX.** Both themes, every device (`every-device`: phones, iPhone SE to Pro Max, iPad both ways, laptop, desktop), keyboard,
   offline, no page errors, no contrast failures, in a real browser, not only jsdom (`python3 guiding-map/tests/ui_audit.py OUTDIR`,
   `python3 guiding-map/tests/device_audit.py OUTDIR`).
4. **Security and privacy.** A threat model for anything that crosses a trust boundary (`governance/threat-models.json`); the narrowest permission; the origin and the headers of anything hosted (`website/_headers`); no secret or personal data in
   the repository; sensitive data stays on local models.
5. **Operate.** Can it be seen, recovered and taken away (offboarding)? A test or a drill proves it, not a sentence.

**Spend the room like money.** Read the queue and only the lines of a file you need (`grep -n`, `sed -n`, `head`, `tail`); never print a whole file. Run the
fast gates first and the full tests in the background, reading only the last lines. Do not subscribe to pull-request events (each is thousands of tokens):
open the PR, set ONE check-in, merge when green. One PR per round, pushed once. Replies: the result, what was not tested, the next step. At about 60% of
the room, push, update the queue and stop; the next session starts from the repository, not from this conversation.

**Claude is never the single point of failure (owner, 2026-12-22; standing, never re-ask).** The GitHub dispatcher and the open models
carry the work; Claude only writes briefs and reviews. So, in every session and without being reminded:
- **Work goes into the queue, not into a session:** each brief goes into its `governance/queue.json` item (`brief`, and `after_main` when it
  builds on unmerged code). A waiter, a plan or a next step that lives only in a chat is lost when the chat ends.
- **Keep a session short:** one topic, batched asks ("all remaining slices" is one message), and hand off at about 60% of the context.
  Never run scheduled rounds into a long session.
- **Mind the plan's limits:** keep a free reset for when the weekly limit passes about 85%; usage credits stay capped by the monthly limit.

**Spend tokens like money, automatically (owner, 2026-12-02).** A single session's history is re-sent on every turn, so a long
session is the largest cost by far; next come images and whole-file reads. The vital few, in order of what they save:
1. **The right model for the work, chosen without the person knowing.** `./securax route` decides: local and opencode tier go to the open
   models (no Claude tokens at all); strong tier (security, crypto, auth, sync, regulator mapping, many areas) stays with Claude. In a Claude
   session, `.claude/settings.json` sets `opusplan` (Opus while planning, Sonnet while editing), `effortLevel` medium, and sub-agents on Sonnet.
   Raise effort, or switch to Opus for the whole turn, only for strong-tier design, a security review, or a failure that has resisted two tries.
2. **One topic per session; hand off at 60%.** Push, write the next step in `governance/queue.json`, and start a fresh session from the queue.
3. **Look only at what decides.** Crop a screenshot to the part in question and check numbers in code first; one picture costs more than a page of text.
4. **Wait without watching.** Long jobs run in the background and wake the session when done; never poll, never subscribe to PR events.
5. **Read slices.** `grep -n`, `sed -n A,Bp`, `tail -3` of a test run; never a whole file, diff or log.
6. **Keep the always-on part small.** CLAUDE.md and what it imports go out with every message: lessons are not imported (run
   `./securax brief "the task"` for the ones that apply), and the session compacts by itself at 60% (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`).
7. **Do it once.** A helper used twice (the merge queue, an audit script) is committed to `tools/`, not rewritten in each session's scratch space.

**The reference bar (the vital few, from the AWS, Azure and Google Well-Architected frameworks, Google SRE, Netflix resilience, Cloudflare
Zero Trust and the open-core model).** Judge every change against these; each is held by a check or dated in the queue, never just stated:
- **Modular, loosely coupled, contract-first:** a clear owner and interface per component (`lifecycle/impact.json`); versioned APIs; a
  modular monolith beats needless microservices.
- **No unmitigated single point of failure, recovery proven:** tested RTO/RPO and restore drills, not diagrams (`resilience`, `continuity`,
  `spof-ratchet`); count correlated failures too (one identity, DNS, credential or person).
- **Fault isolation:** timeouts, retries with backoff, rate limits, graceful degradation (the gateway's ladder and kill switch).
- **Zero Trust and identity first:** no trust by network location; one door, least privilege, MFA or passkeys (`one-door`).
- **Secure by design and supply chain:** a threat model, signed artefacts, an SBOM, pinned dependencies (`threat-model`, Trivy, gitleaks).
- **Observable and operable:** logs, metrics and traces with one correlation id; a runbook and `./securax why` for every failure.
- **Delivered safely:** infrastructure as code, staged rollout, one-command rollback (`update` rolls back by itself).
- **Documentation as a product:** a fresh engineer can install, run, troubleshoot, upgrade and recover from the docs alone.
- **Fails well:** every error says what happened, why, and the one next step, in plain words; a failure seen twice gets an entry `./securax why`
  can find (a known-error list), not a second investigation.
- **Evolves without breaking:** versioned contracts, a deprecation named a release ahead, upgrade and rollback tested in the sandbox (doc 21).
- **Simple beats clever:** the fewest moving parts that meet the need today (the amoeba); a part is added only when a measured condition calls for it.
- **Measured by outcomes, not activity:** the four delivery keys (how often we ship, how long a change takes, how often a change fails, how fast
  we restore) come from git and CI and show in `progress` (queue `delivery-four-keys`).
**Applying it, 80/20:** list the gaps a change touches, rank them by risk × how many people it reaches ÷ effort, fix the top three this round and
date the rest in the queue. Hard gates (security, recoverability, regulation) are pass/fail regardless of any score.
