// test_story_film (owner, 2026-12-27: "the startup sound again for each clip is really annoying"): the film under Help has one score that
// plays once from start to end, its picture and its music share one clock, and all of it is kept on the device.
const fs = require("fs"), path = require("path"), G = path.join(__dirname, ".."), read = (f) => fs.readFileSync(path.join(G, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const page = read("story.html"), sw = read("sw.js"), eng = read("studio/film.js"), notes = fs.readFileSync(path.join(G, "../tools/story_score.py"), "utf8"), pub = fs.readFileSync(path.join(G, "../tools/pwa_publish.py"), "utf8");
ok("the opening's sound is not used here and nothing loops", !/first-light\.mp3|\.loop\s*=/.test(page) && (page.match(/new Audio\(/g) || []).every((x, i, l) => l.length === 2) && /MIX=\{full:"story\/score\.mp3",small:"story\/score-phone\.mp3"\}/.test(page));
ok("a new scene never starts the music again", !/currentTime\s*=\s*0/.test((page.match(/function show\([\s\S]*?\n(?=\/\/)/) || [""])[0]) && !/\.play\(/.test((page.match(/function show\([\s\S]*?\n(?=\/\/)/) || ["x.play("])[0]));
ok("the score is held whole, so a jump lands on its beat with no signal too", /createObjectURL\(b\)/.test(page));
const kb = fs.statSync(path.join(G, "story/score.mp3")).size / 1000; ok("the score is a whole piece and light (72 s, 128 kbit/s)", kb > 1000 && kb < 1300, kb);
ok("page and score count the same beats", /BEAT=60\/84/.test(page) && /BEAT, BAR, SECS = 60 \/ 84, 240 \/ 84, 72/.test(notes) && /LEN=12\*BEAT/.test(page));
const files = ["story.html", "studio/fit.js", "studio/film.js", "story/score.mp3", "story/score-phone.mp3", "story/today.webp", "story/goals.webp", "story/rest.webp", "moves/3d/view.js", "moves/3d/athlete-squat.glb"];
ok("every file the film needs is kept for no signal", files.every((f) => sw.includes('"./' + f + '"') && fs.existsSync(path.join(G, f))), files.filter((f) => !sw.includes('"./' + f + '"')));
ok("the engine goes out with the app", pub.includes('"studio/film.js"'));
ok("the engine is small and calls nobody", eng.length < 26000 && !/https?:|fetch\(|XMLHttp/.test(eng), eng.length);
const shapes = [...eng.matchAll(/^    (\w+): function \(i, n, r/gm)].map((m) => m[1]), used = [...page.matchAll(/shape:"(\w+)"/g)].map((m) => m[1]);
ok("every scene has a shape, one for each part of the page", used.length === (page.match(/<section class="sc/g) || []).length && used.every((s) => shapes.includes(s)), used.join());
ok("still pictures for a person who asked for less motion", /prefers-reduced-motion:reduce/.test(page) && /still\?/.test(page));
// Fits by itself (owner, 2026-12-27): the same page on six devices, asked through the studio's one sense of place.
const { JSDOM, VirtualConsole } = require("jsdom"), fitSrc = read("studio/fit.js");
const on = (w, h, touch, ua, nav) => { const W = new JSDOM("<body></body>", { runScripts: "outside-only", virtualConsole: new VirtualConsole() }).window; W.innerWidth = w; W.innerHeight = h; W.matchMedia = (q) => ({ matches: /coarse/.test(q) ? touch : /hover: none/.test(q) ? touch : false }); Object.entries({ ...(ua ? { userAgent: ua } : {}), ...(nav || {}) }).forEach(([k, v]) => Object.defineProperty(W.navigator, k, { value: v })); W.eval(fitSrc); return W.SXFit(); };
const is = (f, form, size, sound) => f.form === form && f.size === size && f.sound === sound;
ok("phone, phone sideways, folding phone, tablet, laptop, television", is(on(390, 844, true), "tall", "phone", "small") && is(on(844, 390, true), "wide", "phone", "small") && is(on(720, 780, true), "square", "tablet", "full") && is(on(1024, 1366, true), "tall", "tablet", "full") && is(on(1366, 768, false), "wide", "desk", "full") && is(on(1920, 1080, false, "Mozilla/5.0 (SMART-TV; Tizen 7.0)"), "wide", "tv", "full"));
ok("a weak phone or a slow line gets a lighter picture", on(390, 844, true, "", { deviceMemory: 2 }).quality === 1 && on(390, 844, true, "", { connection: { saveData: true } }).quality === 1 && on(390, 844, true, "", { deviceMemory: 8, hardwareConcurrency: 8 }).quality === 2);
ok("a change of mix keeps its place in the music", /a\.currentTime=pos/.test(page) && Math.abs(fs.statSync(path.join(G, "story/score-phone.mp3")).size / 14000 - 72) < 1);
ok("the engine asks the one sense of place", /SXFit\(\)/.test(eng) && page.indexOf("studio/fit.js") < page.indexOf("studio/film.js"));
ok("it asks no permission and sends nothing", !/getUserMedia|enumerateDevices|fetch\(|localStorage|https?:/.test(fitSrc));
// Open and close strong (owner, 2026-12-27): a strike at the first second, a held breath before the last arrival, one last word on the beat.
ok("the first and the last beat are struck, in the music and in the light", /"first word"/.test(notes) && /"last word"/.test(notes) && /HIT=\[\];\[\[0,2\.4\]/.test(page) && /\[96,1\.9\]/.test(page));
ok("sound and light hold one breath before the last arrival", /def hush\(x\)/.test(notes) && /at\(20, 2\.9\), at\(21\)/.test(notes) && /dark:\[\[IDLE\+82\.9\*BEAT,IDLE\+84\*BEAT/.test(page));
ok("a television gets true 4K and a master without bands", /tv: \[1920, 1080, 2\]/.test(fs.readFileSync(path.join(G, "../tools/studio_render.js"), "utf8")) && /yuv420p10le/.test(fs.readFileSync(path.join(G, "../tools/studio_render.js"), "utf8")));
console.log("test_story_film: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
