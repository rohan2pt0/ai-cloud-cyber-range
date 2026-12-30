// The day in a minute in Gujarati, Bengali, Tamil, Telugu and Kannada (owner 2026-12-30: major Indian languages): every sentence it can say was recorded, word for word, in its own script, and ships with the app.
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), { pathToFileURL } = require("url"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
const SCRIPT = { gu: "Gujarati", bn: "Bengali", ta: "Tamil", te: "Telugu", kn: "Kannada", ml: "Malayalam", pa: "Gurmukhi" };
(async () => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "tongues-")); fs.writeFileSync(path.join(t, "package.json"), '{"type":"module"}'); const mod = f => { const o = path.join(t, path.basename(f)); fs.copyFileSync(path.join(D, f), o); return import(pathToFileURL(o)); };
  const V = await mod("wall/core.js"), M = await mod("wall/morning.js"), { TONGUES } = await mod("wall/tongues.js"), wall = rd("wall/wall.js"), door = rd("../apps/front-door/doorsvc/wall.py"), web = rd("../local/compose/front-door.conf.template"), chips = rd("wall/controls.js");
  const cities = rd("wall/cities.txt").trim().split("\n").map(l => { const f = l.split("\t"); return [f[0], +f[1], +f[2]]; }), of = s => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
  ok("seven languages, each in its own voice", Object.keys(TONGUES).join() === Object.keys(SCRIPT).join() && Object.entries(TONGUES).every(([c, R]) => R.LANG === c && R.VOICE === c));
  for (const [c, R] of Object.entries(TONGUES)) {
    const own = new RegExp("^[\\p{Script=" + SCRIPT[c] + "}\\p{Script=Inherited}\\p{Script=Common}]+$", "u"), names = Object.keys(R.CLIPS), dir = path.join(D, "moves/people/voice", c), book = JSON.parse(fs.readFileSync(path.join(dir, "lips.json"), "utf8"));
    const missing = names.filter(n => !book[n] || book[n].of !== of(R.CLIPS[n]) || !fs.existsSync(path.join(dir, n + ".mp3")));
    ok(c + ": every sentence is recorded, word for word (else run tools/figures/tongues.py)", !missing.length, missing); ok(c + ": and nothing else is shipped", fs.readdirSync(dir).filter(f => f.endsWith(".mp3")).length === names.length);
    ok(c + ": small, one breath each, with lips that move", fs.readdirSync(dir).reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0) < 2.2e6 && names.every(n => book[n] && book[n].secs > 0.6 && book[n].secs < 15 && book[n].lips.length > 3), names.find(n => book[n] && !(book[n].secs > 0.6 && book[n].secs < 15 && book[n].lips.length > 3)));
    ok(c + ": no header in the way, so one can follow another", names.every(n => { const b = fs.readFileSync(path.join(dir, n + ".mp3")); return b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && !b.subarray(0, 200).includes("Xing") && !b.subarray(0, 200).includes("Info"); }));
    const all = []; let light = 0;
    for (let i = 0; i < 96; i++) { const L = M.lines({ hindi: R, now: new Date(Date.UTC(2026, 11, 30) + i * 9e5 + i * 864e5 * 5), cities, quakes: [{ mag: 5.3, where: "x", lat: 1, lon: 1 }, { mag: 4.6, where: "x", lat: 1, lon: 1 }].slice(i % 2), station: { km: 421.6, over: "x" } }); all.push(...L); if (L.some(l => l.clips.includes("up") || l.clips.includes("down"))) light++; }
    ok(c + ": only its own script, in words and on the screen", all.every(l => l.say && l.h && l.k && own.test(l.say) && own.test(l.k) && !/undefined|NaN|[A-Za-z]/.test(l.say + l.h + l.k)), JSON.stringify(all.find(l => !own.test(l.say) || !own.test(l.k) || /[A-Za-z]/.test(l.h))));
    ok(c + ": each line is made of recorded sentences, and shows the same words", all.every(l => l.clips.length && l.clips.every(n => R.CLIPS[n]) && l.say === l.clips.map(n => R.CLIPS[n]).join(" ")));
    ok(c + ": a town at the edge of the light on most days", light > 50, light); ok(c + ": a town it cannot name is not told of", R.town("Springfield") === "");
    ok(c + ": from the phone, through the door, to the screen", V.SHOWS.includes("morning-" + c) && door.includes('"morning-' + c + '"') && chips.includes('["morning-' + c + '"') && wall.includes('["morning-' + c + '"') && new RegExp("voice/\\(\\?:[a-z|]*" + c).test(web));
  }
  ok("the languages wait under one line", /filter\(b => b\.lang\)\.forEach\(b => talk\.append/.test(chips));
  console.log("test_tongues: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
