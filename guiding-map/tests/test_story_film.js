// test_story_film (owner, 2026-12-27: "the startup sound again for each clip is really annoying"): the film under Help has one score that
// plays once from start to end, its picture and its music share one clock, and all of it is kept on the device.
const fs = require("fs"), path = require("path"), G = path.join(__dirname, ".."), read = (f) => fs.readFileSync(path.join(G, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const page = read("story.html"), sw = read("sw.js"), eng = read("studio/film.js"), notes = fs.readFileSync(path.join(G, "../tools/story_score.py"), "utf8"), pub = fs.readFileSync(path.join(G, "../tools/pwa_publish.py"), "utf8");
ok("the opening's sound is not used here and nothing loops", !/first-light\.mp3|\.loop\s*=/.test(page) && (page.match(/new Audio\(/g) || []).length === 1 && /score="story\/score\.mp3"/.test(page));
ok("a new scene never starts the music again", !/currentTime\s*=\s*0/.test((page.match(/function show\([\s\S]*?\n(?=\/\/)/) || [""])[0]) && !/\.play\(/.test((page.match(/function show\([\s\S]*?\n(?=\/\/)/) || ["x.play("])[0]));
ok("the score is held whole, so a jump lands on its beat with no signal too", /createObjectURL\(b\)/.test(page));
const kb = fs.statSync(path.join(G, "story/score.mp3")).size / 1000; ok("the score is a whole piece and light (72 s, 128 kbit/s)", kb > 1000 && kb < 1300, kb);
ok("page and score count the same beats", /BEAT=60\/84/.test(page) && /BEAT, BAR, SECS = 60 \/ 84, 240 \/ 84, 72/.test(notes) && /LEN=12\*BEAT/.test(page));
const files = ["story.html", "studio/film.js", "story/score.mp3", "story/today.webp", "story/goals.webp", "story/rest.webp", "moves/3d/view.js", "moves/3d/athlete-squat.glb"];
ok("every file the film needs is kept for no signal", files.every((f) => sw.includes('"./' + f + '"') && fs.existsSync(path.join(G, f))), files.filter((f) => !sw.includes('"./' + f + '"')));
ok("the engine goes out with the app", pub.includes('"studio/film.js"'));
ok("the engine is small and calls nobody", eng.length < 26000 && !/https?:|fetch\(|XMLHttp/.test(eng), eng.length);
const shapes = [...eng.matchAll(/^    (\w+): function \(i, n, r/gm)].map((m) => m[1]), used = [...page.matchAll(/shape:"(\w+)"/g)].map((m) => m[1]);
ok("every scene has a shape, one for each part of the page", used.length === (page.match(/<section class="sc/g) || []).length && used.every((s) => shapes.includes(s)), used.join());
ok("still pictures for a person who asked for less motion", /prefers-reduced-motion:reduce/.test(page) && /still\?/.test(page));
console.log("test_story_film: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
