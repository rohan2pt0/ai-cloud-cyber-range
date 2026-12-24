# Plain words for the systems, and how to add a country

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** The words true anywhere and the full Indian detail are in, held by test_systems_anyone; a native reading of the Hindi, Marathi and Gujarati words is next. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

The goals a person picks run systems the Life OS already has: safety money, loans, saving, skills, contacts, family,
exercise, sleep, health checks, health cover and the will list. Their words live as data in `guiding-map/ops.js`:

- `SYS_WORDS`: true anywhere. Every step is one short sentence (at most 90 characters) with a short "why".
- `SYS_LOCAL`: what differs in one country. Today only `IN` (India).

- `SYS_MORE` and `SYS_MORE_LOCAL`: the exact name, figure or trick behind a step (in India: sweep-in FD, liquid fund,
  super top-up, SWAYAM), shown small under it on the system's own screen and never on Today. When a step is made plainer,
  its useful detail moves here; it is never dropped. `test_systems_anyone.js` lists India's, and that list only grows.

## Rules for a line

1. A verb, one action, doable today or this week. No jargon, abbreviation, brand or symbol shorthand.
2. Never change what a line means or move it: a person's ticks are stored by its place in the list.
3. Amounts come from the person's own numbers, or are said in words.
4. A line that costs or sets money aside carries `c: 1`. With under a month of costs saved it is shown as "for later",
   or replaced by the free words in `f`.
5. Where local law or a local scheme matters, say "check with" the local authority. Do not invent one.

## Adding a country

1. In `window.gmPlace` (top of `ops.js`), return a code for that country's name and time zone.
2. Add `SYS_LOCAL.<CODE>` with only the lines, titles or tips that differ, by the same index as `SYS_WORDS`.
3. Have a person from that country read every line, then run `node tests/test_systems_anyone.js`.

A country is never stored for a person who did not give one: the device's time zone decides what is shown until they do.
