# First Light, the film

A three-minute film about SecuRAX and the Life OS, made entirely from code: no footage, no stock music, no paid tool. It plays on
`guiding-map/story.html` and is free to use as a teaser.

**The idea.** A person made of light. The light is drawn off them, a little every day. It comes home and is guarded. Then, in one unbroken shot, it
becomes what the app does: a mind at home, a coach, a calm night, a tree, a family's house, a mountain, a stranger's mask that breaks, a world that
goes quiet. One life, then everyone, then a sunrise.

**Why under three minutes.** There is no fixed attention span: people stay while each part earns the next. So it opens on a question, turns every five to
fifteen seconds, comes faster towards the middle, falls silent before each peak, and ends on one clear name. A 30-second cut is for feeds.

| File | What it makes |
|---|---|
| `shapes.js` | the eight things the light becomes |
| `film.js` | every picture, from its time alone (three.js): 90,000 points of light, the shield, the athlete, the glass phones, the lens and the grain |
| `plate.py` | the last shot: a sunrise over the real earth, by the same physics as the app's opening |
| `score.py` | the music and every sound effect, in stereo and 5.1 surround, on the same 64 beats a minute as the picture |
| `render.js` | draws any range of frames, at any size, in a browser with no window |

**To draw it again** (a few hours on four processor cores): fetch the maps with `tools/first_light.py fetch MAPS`, run `plate.py` for `wide` and
`tall`, bundle `film.js` with esbuild, run `render.js` (`1920 804` with scale 2 for 4K, `810 1440` with scale 1.33333333 for a phone held upright), run
`score.py`, then join picture and sound with ffmpeg.

**The maker's card.** Put `credit.json` (`{"line": "...", "name": "...", "letters": "..."}`) beside the bundle and it appears once, before the sunrise. It is
not kept in this repository.

**Surround, honestly.** The 4K master carries stereo and 5.1 surround (E-AC-3, which Dolby systems play). It is not a Dolby Atmos or Dolby Vision
master: those need Dolby's own licensed tools.

**Credits.** three.js (MIT). Typeface Google Sans Flex (SIL OFL 1.1). Recorded instruments: MuseScore_General by S. Christian Collins, from FluidR3 by
Frank Wen and others (MIT). Earth: NASA Blue Marble, Black Marble and MODIS clouds, by way of NASA GIBS. The athlete and the screens are the app's own.

The film closes on the logo: `python3 tools/film/card.py EMBLEM.png FONT.ttf OUT.mkv WIDTH HEIGHT` draws those last 5.5 seconds, joined on after the last piece while the final chord rings on.

**The iPad shape.** `node render-pad.js BUNDLE OUT.mkv 1133 744 FROM TO 1 0 2` draws the same film at 2266 by 1488, with no bars, on the `pad` plates (`python3 plate.py NASA OUT pad 0 249`). `credit.json` beside the bundle puts a name on the film: leave it out for the public cut, and look at 150 to 154 seconds before sharing.
