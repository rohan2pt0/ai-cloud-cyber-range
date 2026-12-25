// test_opening_scene (owner 2026-12-24: the first seconds showed a still logo): the scene paints before the app exists, lets the
// sun rise on every open (slower on the first of a day; owner 2026-12-25: "without any graphics or animation as expected"), lights a point for each small thing done today, tells nothing when the app is locked, and always leaves.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const from = html.indexOf("<style>#gmOpen"), scene = html.slice(from, html.indexOf("</script>", from) + 9);
const day = (h) => new Date(2026, 11, 25, h, 5).getTime();
function open(o) {   // the scene alone, as it is before the app has started
  return new JSDOM('<!doctype html><html class="gm-booting"><head>' + scene + "</head><body></body></html>", { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const R = w.Date, t = day(o.h || 10); let left = o.left || 0;
      w.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } };
      if (o.done) w.localStorage.setItem("sovS", JSON.stringify({ daily: { "2026-12-25": o.done, "2026-12-24": ["ex", "mf", "fm"] } }));
      if (o.raw) w.localStorage.setItem("sovS", o.raw);
      if (o.seen) w.localStorage.setItem("gm_open_day", JSON.stringify(o.seen));
      if (o.lang) w.localStorage.setItem("gm_lang", JSON.stringify(o.lang));
      if (o.mute) w.localStorage.setItem("gm_open_sound", "false");
      if (o.sound) w.HTMLMediaElement.prototype.play = function () { o.sound.push(this.src); };
      if (o.early) o.early(w);
      if (o.calm) w.matchMedia = () => ({ matches: true });
      if (o.lock) w.localStorage.setItem("gm_lock", JSON.stringify(o.lock));
    } }).window;
}
const el = (w) => w.document.getElementById("gmOpen"), lit = (w) => w.document.querySelectorAll("#gmOpen .lamp.on").length;
const until = (f, then, n) => { if (f() || (n || 0) > 200) return then(); setTimeout(() => until(f, then, (n || 0) + 1), 50); };
ok("it is small enough to paint at once", scene.length < 61000, scene.length);
ok("it comes before the app's own styles and code", from > 0 && from < 30000, from);
ok("it names no person and fetches only its own picture", !/fetch\(|https?:|sovP|url\((?!data:image\/webp|first-(night|glow|light)\.webp)|\.src="(?!first-light\.mp3)/.test(scene));
ok("only transform and opacity move, so it is smooth while the app loads", !/@keyframes[^}]*\{[^}]*(width|height|top|left|dashoffset|filter)/.test(scene));
ok("it is still for a person who asks for less motion", /prefers-reduced-motion:reduce\)\{#gmOpen/.test(scene));
{ const w = open({}), v = el(w).querySelector("video.film"), go = (n) => v.dispatchEvent(new w.Event(n));
  ok("the film is the opening: silent, inside the page, from our own files", !!v && v.muted && v.hasAttribute("playsinline") && /\/first-light(-phone|-lite)?\.(webm|mp4)$/.test(v.src) && !v.hasAttribute("controls"));
  ok("nothing else moves until the film starts", !/\b(on|pics)\b/.test(el(w).className)); go("playing");
  ok("when it plays, the pictures stay away", el(w).classList.contains("on") && !el(w).classList.contains("pics")); go("error");
  ok("a late hiccup does not start a second sunrise", !el(w).classList.contains("pics")); }
{ const w = open({}); el(w).querySelector("video").dispatchEvent(new w.Event("error"));
  ok("a phone that cannot play it gets the sunrise in pictures", el(w).classList.contains("pics") && !el(w).querySelector("video")); }
{ const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8"), size = (n) => fs.statSync(path.join(__dirname, "..", n)).size;
  ok("the film is kept on the device and served from there first", /"\.\/first-light-phone\.mp4", "\.\/first-light-lite\.mp4", "\.\/first-light\.mp3"/.test(sw) && /first-\(light\|light-phone\|light-lite\|night\|glow\)/.test(sw) && /status: 206/.test(sw));
  ok("film and sound are light: 2.4 MB on a phone, 1 MB for the lighter one, 3 MB on a wide screen, 110 KB of sound at most", size("first-light-phone.mp4") < 2.4e6 && size("first-light-phone.webm") < 2.4e6 && size("first-light-lite.mp4") < 1e6 && size("first-light.webm") < 3e6 && size("first-light.mp3") < 1.1e5, size("first-light-phone.webm"));
  ok("the film plays at its own pace, never sped up", !/playbackRate/.test(scene)); }
{ const heard = (o) => { const plays = []; const w = open(Object.assign({ sound: plays }, o)), v = el(w).querySelector("video"); if (v) v.dispatchEvent(new w.Event("playing")); return plays.filter((x) => /mp3/.test(x)).length; };
  ok("the sound starts with the film", heard({}) === 1);
  ok("off in Settings is silent", heard({ mute: true }) === 0);
  ok("less motion is silent too", heard({ calm: true }) === 0); }
ok("it starts in the dark the phone's icon screen ends in, then night, first bead, sunrise: one place, one shot", [...el(open({})).querySelectorAll(".v > i")].map((x) => x.className).join() === "night,glow,dawn" && /#gmOpen \.v>i\{opacity:0/.test(scene) && !el(open({})).querySelector("img"));
ok("a small night picture is in the page itself, so there is something to see before any file is read", /\.night\{background-image:url\(first-night\.webp\),url\(data:image\/webp/.test(scene));
ok("the screen size is set before the scene, so the sun lands in the right place on a phone", html.indexOf('name="viewport"') > 0 && html.indexOf('name="viewport"') < from && html.split('name="viewport"').length === 2);
const hello = (h, l) => { const w = open({ h, lang: l }); return el(w).querySelector(".hi").textContent; };
ok("it greets by the hour", hello(8) === "Good morning" && hello(14) === "Good afternoon" && hello(21) === "Good evening", hello(8));
ok("and in the app's language", hello(8, "mr") === "\u0928\u092e\u0938\u094d\u0915\u093e\u0930" && hello(8, "gu") === "\u0aa8\u0aae\u0ab8\u0acd\u0aa4\u0ac7");
{ const w = open({}), bar = () => w.document.querySelector("meta[name=theme-color]"); ok("the phone's bars are dark while it plays", bar() && bar().content === "#05070e" && w.document.documentElement.classList.contains("gm-opening"));
  el(w).click(); ok("and are given back when it ends", !bar() && !w.document.documentElement.classList.contains("gm-opening")); }
ok("three points always, none gold before anything is done", el(open({})).querySelectorAll(".lamp").length === 3 && lit(open({})) === 0);
ok("a point for each small thing done today, other habits not counted", lit(open({ done: ["ex", "fm", "read"] })) === 2);
ok("a locked app shows no point lit", lit(open({ done: ["ex", "mf", "fm"], lock: { v: 1 } })) === 0);
ok("a lock that is off does not hide them", lit(open({ done: ["ex"], lock: { off: true } })) === 1);
ok("damaged saved data still opens", !!el(open({ raw: "{not json" })));
ok("the home-screen colour and the first frame are the same", JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8")).background_color === "#05070e" && /background:#05070e/.test(scene));
const ready = (w) => { const n = w.document.createElement("div"); n.id = "gmNav"; w.document.body.appendChild(n); w.document.documentElement.classList.remove("gm-booting"); };
const first = open({});
ok("every open plays the same sunrise", el(open({ seen: "2026-12-25" })).className === el(open({})).className && !/\.again/.test(scene));
{ const w = open({}), R = w.document.documentElement; let drew = 0, sky = 0; w.requestAnimationFrame(() => drew++); w.gmAfterOpen(() => sky++);
  ok("while the film plays the page behind is not drawn", R.classList.contains("gm-film") && /html\.gm-film body>\*\{visibility:hidden!important\}/.test(scene));
  setTimeout(() => { ok("and the app's own drawing waits", drew === 0 && sky === 0, drew + "/" + sky); el(w).querySelector("video").dispatchEvent(new w.Event("ended"));
    ok("the page is drawn again once the sun is up", !R.classList.contains("gm-film")); setTimeout(() => ok("and everything that waited runs, once", drew === 1 && sky === 1, drew + "/" + sky), 120); }, 150); }
for (const f of ["materials", "sky", "gold", "rings", "water"]) ok(f + " starts after the film", /window\.gmAfterOpen \|\| function \(f\) \{ f\(\); \}\)\(function/.test(fs.readFileSync(path.join(__dirname, "..", "shared", f + ".js"), "utf8")));
ok("the points light on the three notes and then take turns, calmly", /\.lamp\{[^}]*animation:gmoLamp 1\.8s ease-in-out infinite/.test(scene) && /nth-child\(3\)/.test(scene));
ok("it melts into the app in about a second, never a cut", /#gmOpen\.out\{[^}]*gmoOut \.95s/.test(scene));
{ const snd = fs.readFileSync(path.join(__dirname, "..", "..", "tools", "first_light_score.py"), "utf8"), film = fs.readFileSync(path.join(__dirname, "..", "..", "tools", "first_light_film.py"), "utf8");
  const at = +(/R, SUN, LONG = 44100, ([\d.]+)/.exec(snd) || [])[1], n = +(/^FRAMES, W, H, SS = (\d+)/m.exec(film) || [])[1], [, end, start] = /^END, START = ([\d.]+), (-[\d.]+)/m.exec(film).map(Number), p = +(/\(1 - s\) \*\* ([\d.]+)/.exec(film) || [])[1];
  const sun = (n - 1) / 60 * (1 - Math.pow(end / (end - start), 1 / p));   // when the film's sun stands on the horizon
  ok("the orchestra comes in as the sun breaks", Math.abs(sun - at) < 0.03, sun.toFixed(3) + " / " + at);
  const dot = +(/var\(--n,([\d.]+)s\)/.exec(scene) || [])[1]; ok("the first point lights on its soft note", Math.abs(dot - at - 0.16) < 0.01 && /\(69, SUN \+ \.16, [^)]*\), \(74, SUN \+ \.46, [^)]*\), \(78, SUN \+ \.76, /.test(snd), dot);
  const pulse = +(/^PULSE = ([\d.]+)/m.exec(snd) || [])[1], kf = (/@keyframes gmoBeat\{(.*)\}\n/.exec(scene) || [])[1] || "", long = +(/gmoBeat ([\d.]+)s/.exec(scene) || [])[1];
  const steps = [...kf.matchAll(/([\d.]+)%\{opacity:([\d.]+)/g)].map((m) => [m[1] / 100 * long, +m[2]]), peaks = steps.filter((q, i) => i && i < steps.length - 1 && q[1] > steps[i - 1][1] && q[1] > steps[i + 1][1]).map((q) => q[0]);
  const heart = [at - pulse - .3, at - pulse, at - .3, at, at + pulse - .3, at + pulse, at + 2 * pulse - .3];
  ok("the light of the horizon beats with the heart in the sound", peaks.length === heart.length && heart.every((b, i) => peaks[i] > b && peaks[i] - b < 0.1), peaks.map((q) => q.toFixed(2)).join(" "));
  ok("a resting heart, and one beat is the sunrise", Math.round(60 / pulse) >= 55 && Math.round(60 / pulse) <= 70 && /\(SUN, 1\.\)/.test(snd)); }
{ // no sound engine is made before the film plays, one at most, and none is left behind (test169 holds the same promise for the whole app)
  let made = 0, shut = 0; const w = open({ early: (x) => { x.AudioContext = function () { made++; this.state = "suspended"; this.close = () => { shut++; }; }; x.OfflineAudioContext = function () { this.decodeAudioData = () => {}; }; } });
  ok("no sound engine before the film plays", made === 0); el(w).querySelector("video").dispatchEvent(new w.Event("playing")); ok("one when it does", made === 1);
  el(w).click(); setTimeout(() => ok("and it is closed when the scene has gone", shut === 1, shut), 1200); }
{ // one clock: light and letters are pinned to the film's own pictures; the first touch joins the heartbeat, the second skips
  const w = open({}), D = el(w), v = D.querySelector("video"), buzz = [], pins = []; let cb = null;
  v.requestVideoFrameCallback = (f) => { cb = f; }; w.navigator.vibrate = (x) => { buzz.push(x); return true; };
  D.getAnimations = () => [1, 2, 3].map(() => ({ effect: { target: { className: "x" } }, set startTime(x) { pins.push(x); } }));
  v.dispatchEvent(new w.Event("playing")); const now = w.performance.now(); cb(now, { mediaTime: .05, expectedDisplayTime: now });
  ok("light and letters start from the moment the film's first picture was shown", pins.length === 3 && pins.every((x) => Math.abs(x - (now - 50)) < .001), pins.join());
  const touch = () => { const e = new w.Event("click", { bubbles: true }); e.pointerType = "touch"; e.clientX = e.clientY = 100; D.dispatchEvent(e); };
  ok("nothing vibrates before a touch", buzz.length === 0); touch();
  ok("the first touch joins the heartbeat and does not skip", buzz.length === 1 && !D.classList.contains("out") && !!D.querySelector(".touch"));
  for (let i = 1; i <= 4; i++) cb(now + 300 + i * 17, { mediaTime: .05 + i * .017, expectedDisplayTime: now + 300 + i * 17 });
  ok("when a slow phone shows the film late, light and letters wait for it", pins.length === 6 && Math.abs(pins[5] - (now + 250)) < 1, pins.slice(3).join());
  setTimeout(() => { ok("the heart is felt after the touch", buzz.length >= 2, buzz.join()); touch(); ok("the second touch lets the person in", D.classList.contains("out")); }, 900);
  const q = open({}); w.localStorage.setItem("gm_haptics", "true"); q.localStorage.setItem("gm_haptics", "false"); q.navigator.vibrate = () => { throw new Error("off"); };
  const e2 = new q.Event("click"); e2.pointerType = "touch"; el(q).dispatchEvent(e2); ok("with vibration off in Settings a touch simply skips", el(q).classList.contains("out"));
  const js = +(/HOME=([\d.]+)/.exec(scene) || [])[1], beats = ((/BEATS=\[([^\]]*)\]/.exec(scene) || [])[1] || "").split(",").map(Number), T = fs.readFileSync(path.join(__dirname, "..", "..", "tools", "first_light_score.py"), "utf8"), SUN = 1.35, PU = +(/^PULSE = ([\d.]+)/m.exec(T) || [])[1];
  const want = [SUN - PU - .3, SUN - PU, SUN - .3, SUN, SUN + PU - .3, SUN + PU, SUN + 2 * PU - .3, SUN + 2 * PU, SUN + 3 * PU - .3, SUN + 3 * PU];
  ok("hand, ear and eye share the same beats, and the app arrives on one", beats.length === 10 && want.every((x, i) => Math.abs(x - beats[i]) < .001) && Math.abs(js - SUN - 2 * PU) < .001, beats.join());
  const L = [...el(open({})).querySelectorAll(".word i")], a = L.map((x) => +x.style.getPropertyValue("--a"));
  ok("the name opens from the middle, letter by letter, and lands on a beat", L.map((x) => x.textContent).join("") === "Guiding Map" && a[5] === 0 && a[0] === 1 && a[10] === 1 && /gmoLetter calc\(\.92s - var\(--a\)\*\.3s\)[^}]*calc\(1\.35s \+ var\(--a\)\*\.3s\)/.test(scene) && Math.abs(1.35 + .92 - SUN - PU) < .001); }
ok("less motion: no film, the sun is simply up", !el(open({ calm: true })).querySelector("video") && /prefers-reduced-motion:reduce\)\{#gmOpen,#gmOpen \*\{animation:none!important[^}]*\}#gmOpen \.v>i,#gmOpen \.name\{opacity:1\}/.test(scene));
ready(first);
const w = open({ seen: "2026-12-25" }), tap = open({});
tap.document.getElementById("gmOpen").click();
ok("a tap lets the person in", el(tap).classList.contains("out"));
setTimeout(() => {
  ok("it waits while the first screen is not ready", !!el(w) && !el(w).classList.contains("out"));
  ok("the first open waits for the sun even when the app is ready", !!el(first) && !el(first).classList.contains("out"));
  el(first).querySelector("video").dispatchEvent(new first.Event("ended"));
  ready(w);
  until(() => !el(w), () => {
    ok("a later open leaves once its short sunrise is over and the first screen is ready", !el(w));
    until(() => !el(first), () => ok("the first open leaves once the sun is up", !el(first)));
    const stuck = open({});   // the app never starts: the scene must not hide the boot guard's own message
    until(() => !el(stuck), () => { ok("it always leaves, even when the app cannot start", !el(stuck));
      console.log("test_opening_scene: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0); });
  });
}, 400);
