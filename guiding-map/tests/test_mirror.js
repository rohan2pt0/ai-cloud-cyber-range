// The Mirror (threat model interview-mirror): measured on made-up faces, and held to keeping and sending nothing.
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d ? " " + d : "")); } };
(async () => {
  const C = await import(path.join(D, "presence/mirror-core.js"));
  const face = (gap, nose, brow) => { const p = []; p[61] = { x: .4, y: .6 }; p[291] = { x: .6, y: .6 }; p[234] = { x: .2, y: .5 }; p[454] = { x: .8, y: .5 }; p[1] = { x: nose || .5, y: .5 }; p[13] = { x: .5, y: .6 }; p[14] = { x: .5, y: .6 + gap }; return C.measure(p, brow || [], 100, 100); };
  ok("lips and a straight look are measured", Math.abs(face(.06).open - .3) < 1e-9 && !face(.06).away); ok("a turned head or eyes are away", face(.06, .65).away && face(.06, .5, [{ categoryName: "eyeLookOutLeft", score: .9 }]).away && !face(.06, .5, [{ categoryName: "eyeLookDownLeft", score: .9 }]).away);
  const voice = parts => parts.flatMap(([s, v]) => Array(Math.round(s / C.STEP)).fill(v)), seen = (n, o) => Array.from({ length: n }, () => ({ faces: 1, loud: .1, open: .3, away: false, ...o })), full = voice([[.5, .001], [6, .1], [.6, .001], [6, .1], [.6, .001], [6, .1], [.5, .001]]);
  ok("steady is said and changes nothing", C.reading(seen(50), full).key === "good" && !C.reading(seen(50), full).fix); ok("shut lips", C.reading(seen(50, { open: .05 }), full).key === "lips"); ok("looked away comes first", C.reading(seen(50, { open: .05, away: true }), full).key === "away");
  ok("an end that ran together", C.reading(seen(50), voice([[.5, .001], [4, .1], [.6, .001], [4, .1], [.6, .001], [12, .1]])).key === "tail"); ok("stops are placed", C.stops(full).out.length === 2);
  ok("with no microphone, lips are not judged", C.reading(seen(50, { open: .05 }), null).key === "good"); ok("no face, no judgement", C.reading(seen(50, { faces: 0 }), full).key === "gone" && C.reading(seen(3), full).key === "none");
  ok("another face: nothing is read", C.reading([...seen(50), { faces: 2 }], full).key === "others" && !C.reading([{ faces: 2 }], full).fix);
  const page = rd("presence/mirror.js"), core = rd("presence/mirror-core.js");
  ok("the picture is never kept, written to a file or sent", !/toBlob|toDataURL|MediaRecorder|XMLHttp|sendBeacon|WebSocket|indexedDB|captureStream|ImageCapture|createObjectURL/.test(page) && !/https?:\/\//.test(page + core) && (page.match(/fetch\([^)]*/g) || []).every(f => /^fetch\(PACKS/.test(f))); ok("only a size is remembered", (page.match(/setItem\([^)]*/g) || []).join() === 'setItem("gm_private_mirror", String(mb' && !/fetch|document|navigator|localStorage/.test(core));
  ok("no sound is asked for here", /getUserMedia\(\{ audio: false/.test(page)); ok("let go at the end and when the page is put away", /visibilitychange[^;]*off\(\)/.test(page) && /pagehide", off/.test(page) && /me\.end = levels => \{ shut\(\)/.test(page));
  ok("after someone else was seen, no later picture is kept either", /if \(n > 1\) other = true, wipe\(\)/.test(page) && /else if \(m && !other\) \{ shots\.push/.test(page));
  const room = rd("presence/room.js"); ok("off until tapped, and only on film", /glass = false/.test(room) && /if \(R\.film\) import\("\.\/mirror\.js"\)/.test(room) && /R\.film && glass && M \? M\.turn\(\)/.test(room)); ok("leaving the room drops it", /const quiet = \(\) => \{ if \(M\) M\.off\(\)/.test(room));
  ok("it says so on the screen", /Nothing is recorded, kept or sent/.test(room) && /Only on this device/.test(page)); ok("the public repository holds no model", !fs.existsSync(path.join(D, "see/face.task")) && /MediaPipe|Face Mesh V2/.test(rd("see/NOTICE.txt")));
  console.log("test_mirror: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
