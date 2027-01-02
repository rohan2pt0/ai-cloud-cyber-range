# Spec: ip-and-papers — every build also yields patents and papers, with one write-up

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The rule, the template and the queue item; ./securax ip and its fitness check are next. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Queue item `ip-and-papers` · owner 2026-11-18: "whatever I am building also yields patents, research papers or research
publications which build my profile in parallel, without much overlapping effort."

## The one rule: decide before it goes public

The repository is public. In India an inventor's own publication before filing can destroy novelty: Section 31 of the
Patents Act exempts only narrow cases (a government exhibition, a paper read before a learned society, with Form 31 under
Rule 29A). The US gives one year of grace; Europe effectively none. So **a new technical mechanism is decided before its
first public commit, post, video or talk**: file (a provisional), publish (a paper, which then makes it prior art for
everyone), or keep it as know-how. Business methods and a program as such are excluded in India (Section 3(k)); a claim
needs a technical solution to a technical problem with a technical effect (the 2025 guidelines for computer-related
inventions). Check the Patent Office's own pages for the current form and fee before filing.

## One write-up, three outputs (no overlapping effort)

1. **Invention note** (private, `vault/ip/`, never committed; template: `docs/templates/invention-note.md`): the technical
   problem, the mechanism, the measured effect, the closest prior art, the date. Twenty minutes, written while building.
2. **Provisional application** from the note (Form 1 and Form 2, as a natural person), when the note shows a technical
   effect and the prior-art check finds nothing the same. Twelve months to the complete specification.
3. **Paper** from the same note plus the data the estate already records (tests, the four delivery keys, LESSONS.md, the
   friction meter), once filed or once the owner chooses to publish instead. Then the **episode** (build-in-public) from
   the paper's figures.

## Guard rails

- The owner's employment terms come first: read the IP-assignment and outside-work clauses, and get written approval for
  filing and publishing where the conduct rules ask for it. Never name the employer or use anything learned there.
- Nothing from `vault/`, no personal data and no regulator text in a paper or a filing.
- What is already public in this repository is prior art: it can be a paper, not an Indian patent.

## The loop (build-the-system)

- **Cue:** every new queue item a builder thinks is new gets `"ip": "candidate"`; the monthly review lists them.
- **Smallest step:** the twenty-minute note, before the first public commit of the mechanism.
- **Visible win:** `./securax ip` (slice 2) shows notes, filings, papers and episodes, and their dates.
- **Feedback:** one paper a quarter; a filing when a note qualifies.

## Paper candidates from work already public (papers, not Indian patents)

1. Gated delegation of software work to open models: gates, a stall watchdog that tells a hang from a long test run, and
   lessons that turn red builds green (data: the month's share of commits, red-to-green attempts, LESSONS.md).
2. Measuring user friction on the device, privately: abandoned sheets, repeated taps and tab bouncing (the friction meter).
3. A local-first personal estate for one person that grows to an organisation (the amoeba rail), with tested recovery.
4. An AI gateway's rails for Indian personal data (PII redaction, residency routing, the tamper-evident audit chain under
   concurrent writers).

Venues to weigh per paper: arXiv (cs.SE, cs.CR, cs.HC), IEEE and ACM conferences and workshops, and Indian security forums.

## Papers that grow beside the work (owner 2027-01-02)

The register is `governance/papers.json`: eight papers, each a question, its claims and the queue items that measure them. Nobody does
research twice: a trial we need anyway (which model finds a Marathi note) is also the paper's table.

1. **Grow.** A claim is "to measure" with a day, or "measured" with its file. A new benchmark result fills it.
2. **Draft.** When all claims are measured, a model drafts from them alone; code checks that every number in the text is in the register.
3. **Five gates, in order:** patent decision, the person's own work terms, numbers that can be repeated, references that were opened, the owner's yes.
4. **Send.** A person sends it; no program submits anything. arXiv bars authors for a year over unchecked AI text such as invented
   references, and a first-time author there needs an endorsement, so the references gate is done by hand.
5. **Reuse.** The same figures make a talk, a post and a build-in-public episode, after the paper is out.

**Form and standards.** One text, set in the form the venue asks for:
- **IEEE:** the `IEEEtran` conference class, two columns, every font embedded, numbered references with a DOI or arXiv number. Anything an AI system wrote
  is named in the Acknowledgment: which system, which sections, how ([IEEE](https://open.ieee.org/author-guidelines-for-artificial-intelligence-ai-generated-text/)).
  Some IEEE societies do not accept a section written wholly by AI, so the author rewrites the draft in their own words.
- **ACL:** its own class, no author name or hint of one while it is reviewed, a Limitations section, and its checklist.
- **Always:** intervals with every number, the test and the number of comparisons named, hardware and versions named, limits stated, data and code
  released so that another person can repeat it, and figures that read in black and white.
- **Some venues take no AI help at all** ([ISACA Journal](https://www.isaca.org/resources/isaca-journal/submit-an-article)): a draft a model touched never goes there.
- **The venue's own page decides** the page limit, paper size and dates; read it again on the day.

**New work asks to become a paper.** Finished work that measured something, and that no paper uses yet, is named on the person's own papers page
(`./securax shelf`). It either joins a paper or goes into `not_a_paper`, so nothing interesting is forgotten and nobody has to remember to look.

Rhythm (owner 2027-01-02: in parallel): several papers grow at once, and no two reach the person for reading within three weeks of each other. Venues carry the day they were checked; pay-to-publish and one-day "international" conferences are left out.
`governance/tests/test_papers.py` holds it.

## Slices

1. This spec, the template, the queue item and the rule in AGENTS.md (done 2026-11-18).
2. `./securax ip`: lists queue items marked `"ip": "candidate"` and the private notes in `vault/ip/` (names and dates only).
3. A fitness check: a queue item marked candidate has a decision (file, publish, know-how) and a date before it closes.
