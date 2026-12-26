# First Light, the film

A one-minute film about SecuRAX and the Life OS, made entirely from code: no footage, no stock music, no paid tool. It plays on
`guiding-map/story.html` and is free to use as a teaser.

**The idea.** A person made of light. The light is drawn off them, a little every day. Then it comes home, is guarded, becomes a living body
with people around it, and ends in a sunrise.

| File | What it makes |
|---|---|
| `film.js` | every picture, from its time alone (three.js): 90,000 points of light, the shield, the athlete, the glass phones, the lens and the grain |
| `plate.py` | the last shot: a sunrise over the real earth, by the same physics as the app's opening |
| `score.py` | the music and every sound effect, in stereo and 5.1 surround, on the same 64 beats a minute as the picture |
| `render.js` | draws any range of frames, at any size, in a browser with no window |

**To draw it again** (a few hours on four processor cores): fetch the maps with `tools/first_light.py fetch MAPS`, run `plate.py` for `wide` and
`tall`, bundle `film.js` with esbuild, run `render.js` (`1920 804` with scale 2 for 4K, `810 1440` with scale 1.33333333 for a phone held upright), run
`score.py`, then join picture and sound with ffmpeg.

**Surround, honestly.** The 4K master carries stereo and 5.1 surround (E-AC-3, which Dolby systems play). It is not a Dolby Atmos or Dolby Vision
master: those need Dolby's own licensed tools.

**Credits.** three.js (MIT). Typeface Google Sans Flex (SIL OFL 1.1). Recorded instruments: MuseScore_General by S. Christian Collins, from FluidR3 by
Frank Wen and others (MIT). Earth: NASA Blue Marble, Black Marble and MODIS clouds, by way of NASA GIBS. The athlete and the screens are the app's own.
