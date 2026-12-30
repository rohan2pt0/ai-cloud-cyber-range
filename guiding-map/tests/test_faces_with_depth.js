// Faces with depth (owner 2026-12-30: "need more realistic things especially faces"): shade that lies in an eye socket and under a chin, skin as sharp as it was photographed, hair that ends softly, and
// white light, so skin keeps its own colour. Read from the source and from the files the app carries; how it looks was judged on pictures.
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), W = path.join(D, "moves/people"), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
const src = rd("../tools/figures/room3d.js"), eye = rd("../tools/figures/eye.js"), py = rd("../tools/figures/depth.py"), room = rd("moves/3d/room.js"), who = fs.readdirSync(W).filter(f => /^[wm]\d+\.glb$/.test(f)).map(f => f.slice(0, -4));
const NEW = ["face", "face-n", "head-ao", "body-ao"], size = f => { const b = fs.readFileSync(path.join(W, f)), i = b.indexOf("VP8 "); return i > 0 ? [b.readUInt16LE(i + 14) & 16383, b.readUInt16LE(i + 16) & 16383] : null; };
const gone = who.flatMap(w => NEW.map(k => w + "-" + k + ".webp")).filter(f => !fs.existsSync(path.join(W, f))); ok("everybody has it, not only the two it was tried on", who.length > 18 && !gone.length, gone);
if (!gone.length) {
  const heavy = who.map(w => [w, NEW.reduce((n, k) => n + fs.statSync(path.join(W, w + "-" + k + ".webp")).size, 0)]).filter(x => x[1] > 190000); ok("and it stays light: under 190 KB a person for all four", !heavy.length, heavy);
  const wrong = who.map(w => [w, size(w + "-face.webp"), size(w + "-head-ao.webp")]).filter(([, f, a]) => !f || !a || f[0] < 780 || a[0] !== 512); ok("the face is as sharp as the maker's own picture", !wrong.length, JSON.stringify(wrong));
}
const box = /BOX = \(([^)]+)\)/.exec(py)[1].split(",").map(Number), js = (/BOX = \[([^\]]+)\]/.exec(eye) || [, ""])[1].split(",").map(Number); ok("the tool and the room agree on where the face is", box.length === 4 && box.join() === js.join(), box + " / " + js);
ok("a missing file never leaves a hole: the old skin stays", /-ao\.webp"\)\.catch\(\(\) => null\)/.test(src) && /-face-n\.webp"\)\]\)\.catch\(\(\) => null\)/.test(src));
ok("soft hair ends only where the device can carry them", /kind === "hair" && !lite\) ends\(/.test(src) && /transparent: true, depthWrite: false/.test(src));
ok("whoever tells you the day stands in white light: skin keeps its own colour", /sun\.color\.set\(0xf6f6ff\)/.test(src) && /DirectionalLight\(0xffd9b4, 0\.7\)/.test(src));
const door = new RegExp(/location ~ "(\^\/\(\?:moves\/3d\/room[^"]+)"/.exec(rd("../local/compose/front-door.conf.template"))[1]), at = f => door.test("/moves/people/" + f);
ok("the TV may fetch them for the news without a sign-in", NEW.every(k => at("w4-" + k + ".webp")) && at("w4-head-n.webp") && at("w4.glb")); ok("and nothing else opens with them", !at("w4-hair-ao.webp") && !at("w4-notes.webp") && !at("../w4-face.webp") && !at("w4-face.webp.bak") && !at("w4-face.html"));
ok("it is in what the app carries, and still light", ["uFaceN", "-ao.webp", "-face.webp"].every(x => room.includes(x)) && room.length < 700000, room.length);
console.log("test_faces_with_depth: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
