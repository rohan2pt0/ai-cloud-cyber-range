// Sound all round the room (owner 2026-12-30: a home theatre used to the full): what is behind you is folded into a TV's two channels so that a receiver can unfold it, and nothing is lost on plain speakers.
const fs = require("fs"), path = require("path"), os = require("os"), { pathToFileURL } = require("url"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
(async () => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "surround-")); fs.writeFileSync(path.join(t, "package.json"), '{"type":"module"}'); fs.copyFileSync(path.join(D, "wall/score.js"), path.join(t, "score.js"));
  const R = await import(pathToFileURL(path.join(t, "score.js"))), score = rd("wall/score.js"), wall = rd("wall/wall.js");
  ok("nothing to choose: six speakers get six channels, a TV gets the fold, a phone or a laptop is left alone", R.seats(true, 2) === 2 && R.seats(false, 6) === 6 && R.seats(true, 8) === 6 && R.seats(false, 2) === 0 && R.seats(true, undefined) === 2);
  ok("it knows the TV it was made for", R.TV.test("Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36") && !R.TV.test("Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile") && !R.TV.test("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"));
  // The fold, by hand: a tone behind on the left, turned a quarter, then read as a receiver reads it
  const h = R.quarter(), at = hz => { let re = 0, im = 0; const m = (h.length - 1) / 2; for (let i = 0; i < h.length; i++) { const w = 2 * Math.PI * hz * (i - m) / 48000; re += h[i] * Math.cos(w); im -= h[i] * Math.sin(w); } return [Math.hypot(re, im), re]; };
  ok("every tone from 150 Hz to 7 kHz is turned a quarter, and none made louder", [150, 300, 1000, 3000, 7000].every(f => { const [a, re] = at(f); return Math.abs(a - 1) < 0.06 && Math.abs(re) < 1e-6; }), [150, 300, 1000, 3000, 7000].map(f => at(f)[0].toFixed(3)));
  ok("what is behind keeps its strength, leans to its own side and stands opposite in left and right", Math.abs(R.NEAR ** 2 + R.FAR ** 2 - 1) < 0.001 && R.NEAR > R.FAR && /\[NEAR, -FAR, FAR, -NEAR\]/.test(score));
  ok("one switch still ends every sound, the voice in the middle and what is behind too", /mains\.push\(\.\.\.fill/.test(score) && (score.match(/mains\.forEach\(m => fade\(m\.gain/g) || []).length === 2 && /return \[mid, behind\]/.test(score));
  ok("things fly past: a dive, the ground, the station, and each ends in quiet", ["dive(t, secs = 6) { past(t", "ground(t) { past(t", "orbit(t) { past(t"].every(x => score.includes(x)) && (score.match(/past\(t, .*?\]\);/g) || []).every(x => /, 0\]\);$/.test(x)));
  ok("the check walks round the room and says what to do in plain words", /M\.hit\("round"\)/.test(wall) && /press Surround on the home theatre's remote/.test(wall.replace(/\\'/g, "'")) && typeof R.open === "function");
  console.log("test_surround: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
