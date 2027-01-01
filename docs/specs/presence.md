# Presence: what it teaches, why in this order, and what it refuses to say

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Slice 1 built: twelve skills in the order of evidence, twenty hard moments, a voice mirror and the lock (test_presence); Face the room (test_room, test_room_people); Your council, the hard talk and you at eighty with the machine's own voice (test_people, test_voice), tried with a real AI; the atelier (test_atelier). Tried on recorded and made-up sound, not yet on people's own phones and rooms. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-29: how a person looks, speaks, walks, dresses, eats, writes and answers decides much of a career, and the places that teach it are closed to most
people. So it is taught here, one skill at a time, two minutes a day.

## Closed until the foundations hold

It opens when nothing in the Stack's own vital few for the two lowest layers is missing (`gmPresenceGate`: passwords, a second sign-in step, health cover, life
cover, nominations). There is one honest way in before that: an interview, a talk, a dinner or a meeting within two weeks opens only what that day needs, because
a better job is itself a way out of risk.

## The order: evidence × reach ÷ effort

| Skill | What the evidence says | Source |
|---|---|---|
| Care | Grooming explained all of the extra pay linked to looks for women and about half for men in a large US study; short sleep shows on a face, a small effect | [UCI on Wong and Penner 2016](https://news.uci.edu/2016/06/24/beauty-is-as-beauty-does/), [Sundelin 2017](https://www.researchgate.net/publication/317024735_Negative_effects_of_restricted_sleep_on_facial_appearance_and_social_appeal) |
| Skin | Daily sunscreen: 24% less skin ageing in a randomised trial | [Hughes 2013](https://pubmed.ncbi.nlm.nih.gov/23732711/) |
| Clothes | The same faces judged more competent in better-looking clothes in nine studies; a fitted suit rated higher within seconds (one model, one study) | [Oh 2020](https://collaborate.princeton.edu/en/publications/economic-status-cues-from-clothes-affect-perceived-competence-fro/), [Howlett 2013](https://researchprofiles.herts.ac.uk/en/publications/the-influence-of-clothing-on-first-impressions-rapid-and-positive/) |
| The first minute | First impressions went with interview scores (r = .42) and offers (r = .22): modest | [Barrick 2010](https://homepages.se.edu/cvonbergen/files/2012/12/Initial-Evaluations-in-the-Interview_Relationships-with-Subsequent-Interviewer-Evaluations-and-Employment-Offers.pdf) |
| Listening | People who ask follow-up questions are liked more; debated and defended since | [Huang 2017](https://www.hbs.edu/ris/Publication%20Files/Huang%20et%20al%202017_6945bc5e-3b3e-4c0a-addd-254c9e603c60.pdf) |
| Hard replies | Seeing a poor and a good example, then trying: strong effect on skill, modest on the job, best with both examples | [Taylor 2005](https://eric.ed.gov/?id=EJ936609) |
| Speaking | Treatment of the fear of speaking: g = 0.74 over 62 interventions, and it lasts | [Ebrahimi 2019](https://pubmed.ncbi.nlm.nih.gov/30930813/) |
| Posture | Slumping makes people feel worse; power poses change a feeling, not what people do | [BPS, a decade of power posing](https://www.bps.org.uk/psychologist/decade-power-posing-where-do-we-stand) |

Letters, table manners and being easy to work with are custom, and the page says so. LBSNAA names the growth of personality among the aims of its
[Foundation Course](https://www.lbsnaa.gov.in/course_listing/foundation-course). SecuRAX has no link with it.

## What it refuses to say

- Nothing about lighter skin. Creams sold for fairness often hide a steroid: in twelve Indian centres none of the 126 people who used one that way had it from a
  doctor ([IJDVL](https://ijdvl.com/topical-corticosteroid-abuse-on-the-face-a-prospective-multicenter-study-of-dermatology-outpatients/)).
- Nothing about being born good-looking, no score for a face, no photo of a face asked for.
- No accent to lose, and no "93% is body language".

## The voice mirror

A known text is read aloud. The device measures the pace, the pauses at the full stops and whether the last words fade, and gives one thing to change. The
recording lives in memory until the page is left. Only the pace and the pauses are remembered. Tried on recorded speech in English, Hindi and Marathi; people's own
phones and rooms are still to be tried.

## Face the room

A hard meeting before the real one, open to everyone, lock or no lock (`presence.html#room`; Find, then Face the room). The first room is the board on the
morning after a breach: three people, five questions, and two of them break in while you speak. After each answer: one thing to change, what a strong
answer holds, and one good way to say it.

Nobody faces the same room twice: a boardroom of eleven people or a design studio of ten (your choice, at the door), four rooms and four voices are drawn anew each time you walk in (`presence/cast.js`), and nobody from the meeting before
comes back. The faces are Microsoft Rocketbox (MIT), the rooms are photographs from Poly Haven (CC0), and every line was spoken once by an open voice model
(Kokoro, Apache-2.0) and shipped with its own lip track, so nothing is fetched from a voice service. Music written on the device (`wall/score.js`) opens the
meeting, drops under a voice and is silent while you have the floor. One button ends all sound.

The door offers a third cast beside those two: **Indian**, eight people. Skin is worked out, not tinted: how much melanin a person has decides how much red, green and
blue light comes back out (`brown()` in `tools/figures/room3d.js`), and face, neck and hands get the same amount while clothes, hair, eyes and teeth keep their own colour.
The faces are still the makers' models: a true Indian face model, a saree that falls by cloth physics and regional languages are the next slices (queue
`faces-and-voices-of-home`).

Two more meetings are the cyber range's own crises, the ransom note and the missing money. They come from the range's one story file
(`governance/wargames.json`, through `tools/stories_to_rooms.py`), and the range offers them when a crisis there is over.

- **Why this one.** Of everything people do with VR and AR, rehearsing a feared moment has the best evidence we found. Self-guided practice in virtual reality
  lowered the fear of public speaking by a large amount across a few trials (SMD −1.47, 95% interval −2.56 to −0.37; the authors rate the certainty low):
  [review of 13 trials, 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13785570/). Most used a headset or a phone in a holder. **We found no trial of a phone
  screen alone, so the app makes no promise about fear.**
- **What it measures.** Loudness, twenty times a second: how long you took to begin, how long you spoke, where you stopped for breath, whether the end faded.
  Never the words, and it says so. The limits (a minute, one breath in twelve seconds) are our own careful defaults, not a study's.
- **What it cannot know.** Whether the answer was right. That is why the three things a strong answer holds stand beside it.
- **How it is made.** Only the shape of the natural person we already ship is used; `tools/figures/room3d.js` seats three of them, dresses them in light and
  moves them. Where 3D cannot run, the same meeting is held in words. On Android they can sit at your own table (WebXR); an iPhone or iPad shows them on the
  screen, because Safari has no such view.

## People who answer

Three meetings where the people hear you and answer (`presence.html#council`, `#talk`, `#eighty`; Find, then Your council, The hard talk, or You, at eighty).

- **Your council.** A sceptic, the numbers and someone on your side argue about a real decision, ask you two questions, and leave you a lean, the best case against
  it, one fact to find out, a step you can undo and a sign to stop at. Code does the sums (what a payment does to your cushion, what a new instalment leaves).
- **The hard talk.** One person who softens or hardens with how you say it: a raise, a resignation, a no in the family, news at home, a doctor, or your own.
- **You, at eighty.** One imagined future, never a prediction. In a study of 344 people a short talk with an AI version of their older self lowered anxiety and
  made the future feel closer, right afterwards; nothing longer was measured: [Future You, 2024](https://arxiv.org/abs/2405.12514). Ours differs, so we claim nothing.

**What is true about them.** An AI writes the words; code checks them. A sentence with a figure that neither you, your app nor the sums gave is dropped before it is
spoken. Only the money lines you leave switched on go with your words, through your own machine's gateway; in sealed mode they go no further than that machine.
Words of self-harm stop the scene and name real people to call. Without an AI the same three meetings run in written words, with voices that ship with the app.

**A paid AI, only by your word.** `PEOPLE_PAID_RUPEES` in `local/compose/.env` lets these meetings use a paid model, up to that many rupees a day; 0, the default,
means never. The gateway holds the limit: it sets the most a call can cost aside before sending it, and refuses at the limit, when the people answer by rule until
midnight. Only suppliers that promise to keep nothing and train on nothing may answer. In a trial on 2026-12-30 a whole council cost five to ten paise.

**The voice.** `apps/voice` is Kokoro-82M (Apache-2.0) on your own machine's processor: about 3.5 seconds of work for 9 seconds of speech on two cores (measured
2026-12-29). It keeps nothing, has no way out to the internet, and answers its own pages only. `./securax voice on|off|status`; behind your own front door it starts by
itself on a machine with 6 GB of memory or more.

## The atelier

A person walks into a studio and you dress them (`presence.html#atelier`; Find, then The atelier). Touch a piece, or choose it by name, and change its colour, its cloth
or its pattern, or put a photograph of your own fabric on it. The photograph is read, shrunk and worn on the device; it is never sent or kept.

- **What is real.** The folds are the real garment's; the cloth is an approximation by light: how rough, how much soft sheen, how metallic, and its weave. It shows a
  colour and a pattern on a moving person. It does not show how a cloth falls, stretches or fits, and a screen's colour is not a dye lot.
- **The taste.** Surprise me follows rules: one palette, at most one pattern, at most one shiny cloth, and pieces that meet are never the same depth.
- **The pieces** are cut from each model's own pattern pieces by `tools/figures/wear.py`; eight of the models separate cleanly enough and only those are offered.
- **The walk** has no recorded movement in it: the standing foot stays where it is and the body is carried over it, so nothing slides.

## The Mirror (2027-01-01)

On the filmed interview only, off until tapped. The camera is on while you have the floor. Afterwards you see your own face with your lips traced, the sound with its pauses, and one thing to change: face or eyes off the lens, lips hardly opening, or an end that ran together. The limits it uses are our own first settings, not from a study, and have not been tried on many faces. It never reads another person, and never says what anyone feels, means or who they are. Face model: MediaPipe Face Landmarker, Apache-2.0, fetched with `./securax voice ears`.
