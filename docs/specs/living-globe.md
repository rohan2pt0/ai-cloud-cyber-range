# The living globe: what is real, and where it comes from

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built and tried in a browser with a made-up phone (test_globe, test_wall); not yet on a real TV. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-29: something for the family's TV that amazes everyone in the house, as true as NASA's own pictures.

A TV opens the person's own address with `/tv`. It shows the earth and a code. A phone that scans the code becomes the wand: hold, and point. On a phone, a tablet
or a computer the same globe is in the app (Find, then The living globe) and needs no wand.

## What you see, and how true it is

| What | From | How true |
|---|---|---|
| Day and night, dawn and dusk | worked out here from the date | the sun's place to about a hundredth of a degree |
| Clouds | [NASA's daily picture](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api) from the NOAA-20 satellite | real, of the day before; grey streaks are the sun's glint and the edges of the satellite's paths |
| The whole earth, and its lights | NASA Earth Observatory's Blue Marble and night lights | real, a still picture of several years ago |
| The ground, near | [Sentinel-2 cloudless 2016](https://s2maps.eu) by EOX, modified Copernicus data, CC BY 4.0 | ten metres to a dot, from 2016: a new road may be missing. Shown as by day, and the screen says so |
| Hills | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | true heights, not exaggerated; the shading is drawn, from the north-west |
| Earthquakes | [US Geological Survey](https://earthquake.usgs.gov/earthquakes/feed/) | 4.5 or more, the last day, asked every five minutes |
| The space station | its published path from [wheretheiss.at](https://wheretheiss.at/), worked out here | checked against that service's own live place in a test run; a pass time can shift by a minute or more within days |
| Places | [GeoNames](https://www.geonames.org/), CC BY 4.0 | 162,759 places of about a thousand people or more, searched on the device |

**No border is drawn**, only coasts, so no border is ever wrong. A place whose country is disputed is named without one.

## The day in a minute

One tap on the wand, or on the globe in the app, and one of the twenty-one people stands before the earth and tells the day aloud while the globe flies to each thing: the
date and the hour, a town where the sun is coming up (or, when none is, going down) at that minute, a city in deep night, the last day's largest earthquake, the
space station, the moon, and one line to take along. It is another person each time, with music that makes room for the voice.

- **Only what is true and public.** The TV works the lines out itself from the clock, the sun and the public lists. A fact it does not have is left out.
- **Nothing of yours is said in the room.** The phone that asked shows one button, Your own day, on this phone only.
- **The voice is your own machine's** (`apps/voice`). The door lets a screen use it only after a phone it knows opened that screen, twenty lines in ten minutes.
- **A slow screen** keeps the globe and the voice and lets the person go; with no voice the words are shown long enough to read. The words are always on the screen.
- **It speaks English and Hindi** (`wall/hindi.js`; the button हिन्दी में on the wand). The Hindi is written as it is spoken, not translated word for word: रात के
  12 बजकर 20 मिनट, a town in its own spelling or not at all, and a teller from the Indian cast. A spelling engine built for other voices got nasal sounds wrong
  (Mumbai came out as Moobi), so `apps/voice` puts the true nasal in first. Not yet heard by a native speaker's ear in a room.
- **And Marathi** (`wall/marathi.js`; मराठीत). No open voice engine small enough for a home machine speaks natural Marathi, so its 126 sentences were spoken once by an
  open model (Svara TTS, Apache-2.0, for Marathi; Indic Tiny TTS, CC BY 4.0, for the other seven; `tools/figures/tongues.py`) and ship with the app: about 2 MB, no connection, nothing for the machine to do. Each take was checked by a
  hearing model that had not seen the words. `test_marathi.js` fails if a sentence changes and its recording does not. Another language is one more set of sentences and one run.
- **Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi** came the same way (`wall/tongues.js`, 62 sentences each, about 1 MB a language). They say the part of the day aloud and show the exact
  hour on the screen. On the TV all languages wait behind one button, and the TV remembers the one chosen last. No native speaker has heard them yet.
- **Real light** (`tools/globe/light.js`). The colour of the air is worked out for each point of the screen: sunlight is followed through the air, which turns blue aside more than red, through haze and
  through ozone, with published numbers (Hillaire 2020; the path to the sun by Schueler's Chapman function, held against a full walk of the path in `test_real_light.js`). So the day is blue, the
  low sun is red and the air is a thin band. Seen from far away the band is drawn 1.7 times as deep as it is, or it would be a hair. A screen that cannot keep up lowers its sharpness by itself.
- **The people** (`tools/figures/room3d.js`, `round.js`): flat facets are split and curved on the device, light goes under the skin, hair shines along its strands, painted hair included. The light
  under the skin had been written before but was never on: the 3D library had renamed the line it hooks into. Each hook now fails loudly. 
- **Faces made for India** (`tools/figures/shape.js`). Each of the eight in the Indian cast has measures of their own laid over the maker's model: nose, bridge, lips, cheeks, jaw, chin, brow. The middle of
  the range follows published work: nose width 38.3 and 39.5 mm in Indian men against 34.8 in the North American tables ([Malaysian Indian study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482776/)), and
  an eye gap 0.86 of the nose's width in Indian women against 1.01 ([photographic study](https://apospublications.com/evaluation-of-various-anthropometric-proportions-in-indian-beautiful-faces-a-photographic-study/)).
  The studies disagree on the distance between the eyes, so that was left alone. Brows, kajal, a moustache, a beard, stubble and one small bindi are drawn by the light, hair by hair. No photograph and
  no real person was used. India has many faces and eight cannot stand for them.
- **Clothes of home** (`tools/figures/wardrobe.py`, `wardrobe.js`). The makers' people come dressed for an office, so the body under the clothes was found first: what is inside all nine women, or all twelve
  men, once collars, lapels and hair fall away. Around it four garments were cut (a saree, a kurta with a dupatta, a kurta, a kurta under a waistcoat), and a cloth simulation let them fall while the
  figure sat down in five steps: threads that hardly stretch, a bias that gives, friction, and folds that cannot pass through the body or each other. The pallu lies in six pleats pinned at the shoulder.
  The app loads the fallen cloth (0.4 to 0.6 MB a garment) and draws weave, border, motifs, stitches and buttons by light, so one cut serves many people in their own colours. If a garment does not arrive, the office clothes stay on. No garment was copied from a photograph or a maker. These are four of India's many ways to
  dress, drawn without a word from people who wear them daily: corrections are welcome.
- **Home or office, and other people tomorrow** (`athome` in `wardrobe.js`). On any day two of the four women and two of the four men wear clothes of home and the others their office clothes; the date
  decides, nobody has the same kind more than two days running, and there are 18 mixes. India dresses both ways, often in one week.
- **A dupatta that swings** (`tools/figures/sway.js`). Around the shape it fell into, a net of 182 points moves as pendulums: a point that hangs L metres of cloth below the shoulder has the period
  2 pi sqrt(L / 9.81). Air slows it by the square of its speed (light cloth falls flat at about 0.8 m/s), a hand that passes stirs it, and it never enters the body. The fine cloth and its light follow
  the net on the graphics chip. Movements are true to size: one or two centimetres when she shifts her weight, which she now does every several seconds, as people do. Not simulated: an arm lifting the cloth.
- **A music for each day** (`today` and `compose` in `wall/score.js`). From the date alone come the key, the order of the harmony, how broadly it breathes, which of five players carries the tune, and the
  tune itself; no two days of a year are alike. It is the same whoever speaks and in whatever language: the owner's rule is that no instrument stands for a people, so the plan to add a tanpura, a bansuri
  and a tabla for the Indian languages was dropped. The heart, the saving hands and the runway keep their pace.
- **Sound all round the room** (`fill` in `wall/score.js`), with nothing to choose. Samsung's pages list Dolby 5.1 for finished video files; a page that makes its sound as it goes should count on two
  channels only. So the hall, half the wind and whatever flies past are folded into those two (90 degrees apart, opposite in left and right: the published 5-2-5 matrix) and a receiver in its
  surround mode unfolds them. Measured with ffmpeg's own upmixer: a note behind on the left comes out 9 dB stronger behind than in front, on its own side; the sum of both channels, which is what one
  small speaker plays, stays as loud as before. Where a device offers six channels it gets six. Sound on the phone's wand plays a note left, right, then behind. Not yet heard on a real receiver.
- A TV's browser may want one press of OK before it plays any sound; the screen says so.

## Why not Google Earth

Google's own 3D earth needs an account with a card and a key in the page, and gives
[1,000 free openings a month](https://developers.google.com/maps/billing-and-pricing/pricing). These sources need none of that. Newer pictures from the same makers
(2018 on) may not be used in a business without a paid licence, so the 2016 ones are used.

## What a stranger can do

See the public earth, and nothing else. The TV's page is open because a TV cannot sign in. The first phone must be one the door already knows; then anyone in the
room can scan the code. Only turns, zooms, places and the names of a few things to see pass (threat model `living-globe`).
