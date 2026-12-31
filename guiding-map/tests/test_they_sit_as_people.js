// test_they_sit_as_people (owner 2026-12-30: "need more realistic things"): around a table no two people rest their hands alike and nobody keeps one way for long,
// the hands lie on the table, and no thread ties a cuff to the other cuff or to the front of a kurta.
const fs = require("fs"), path = require("path"), M = path.join(__dirname, "..", "moves"), SRC = fs.readFileSync(path.join(__dirname, "../../tools/figures/room3d.js"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const SEAT = [...SRC.matchAll(/rest: (\[\[[^\]]*\], \[[^\]]*\]\])/g)].map(m => JSON.parse(m[1])), SITS = eval(SRC.match(/const SITS = (\[\[\[.*\]\]\]);/)[1]);
ok("the seat's own way and three more, each with a left and a right", SEAT.length === 3 && SITS.length === 3 && SITS.every(s => s.length === 2 && s.every(h => h.length === 5)));
ok("no way is a mirror of itself", SITS.every(([l, r]) => Math.abs(l[0] + r[0]) + Math.abs(l[1] - r[1]) + Math.abs(l[4] - r[4]) > 0.01));
ok("no two ways are the same", new Set([...SITS, ...SEAT].map(s => JSON.stringify(s))).size === 6);
ok("a left hand never lies to the right of the right hand", SITS.every(([l, r]) => l[0] > r[0]));
ok("three people begin in three ways: one count, the same for all, plus the seat", /sit: \(i \+ \(WHO\[1\]\.seed \| 0\)\) % 4/.test(SRC));
ok("each moves on after a while, and never into the way another has", /do P\.sit = \(P\.sit \+ 1\) % 4; while \(people\.some\(o => o && o !== P && o\.sit === P\.sit\)\)/.test(SRC) && /P\.stay = 16 \+/.test(SRC));
const read = f => { const b = fs.readFileSync(path.join(M, "people/wear", f + ".bin")), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)); let o = 4 + n; const take = (T, c) => { const a = new T(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + c * T.BYTES_PER_ELEMENT)); o += a.byteLength; o += -o & 3; return a; };
  return { h, at: take(Int16Array, h.n * 3), turn: take(Int8Array, h.n * 4), bone: take(Uint8Array, h.n * 4), w: take(Uint8Array, h.n * 4), uv: take(Int16Array, h.n * 2), mark: take(Uint8Array, h.n * 4), tri: take(Uint16Array, h.t), end: o, size: b.length }; };
for (const f of ["kurta", "jacket", "saree", "suit"]) {
  const d = read(f); ok(f + ": the file is whole", d.end >= d.size && d.end - d.size < 4 && Math.max(...d.tri) < d.h.n, d.end + " " + d.size);
  const limb = d.h.bones.map(b => /Forearm|Hand|Finger/.test(b) ? (b.includes("_L_") ? 1 : 2) : 0), side = i => { let s = [0, 0, 0]; for (let k = 0; k < 4; k++) s[limb[d.bone[i * 4 + k]]] += d.w[i * 4 + k]; return s[1] > 150 ? 1 : s[2] > 150 ? 2 : s[0] > 230 ? 3 : 0; };
  let cuffs = 0, front = 0; for (let i = 0; i < d.tri.length; i += 3) { if (d.mark[d.tri[i] * 4 + 2] !== 0) continue; const s = [0, 1, 2].map(k => side(d.tri[i + k])); if (s.includes(1) && s.includes(2)) cuffs++; else if (s.includes(3) && (s.includes(1) || s.includes(2))) front++; }
  // each sleeve ends in one clean, level ring around the wrist: no torn edge and no second hole near it
  const [el, wr] = f === "kurta" || f === "jacket" ? [[.416, 1.23, -.019], [.588, 1.046, .081]] : [[.359, 1.21, -.063], [.524, 1.063, .031]], len = Math.hypot(...wr.map((x, k) => x - el[k])), dir = wr.map((x, k) => (x - el[k]) / len);
  for (const sg of [1, -1]) { const id = i => d.at[i * 3] + "," + d.at[i * 3 + 1] + "," + d.at[i * 3 + 2], along = q => { const p = q.split(",").map(x => x / 20000); return p[0] * sg < .3 ? -1 : [p[0] * sg, p[1], p[2]].reduce((t, x, k) => t + (x - wr[k]) * dir[k], 0); }, edge = new Map();
    for (let i = 0; i < d.tri.length; i += 3) { if (d.mark[d.tri[i] * 4 + 2] !== 0) continue; const q = [0, 1, 2].map(k => id(d.tri[i + k])); for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3]; if (a === b) continue; const e = a < b ? a + "|" + b : b + "|" + a; edge.set(e, (edge.get(e) || 0) + 1); } }
    const open = [...edge].filter(([, n]) => n === 1).map(([e]) => e.split("|").map(along)).filter(z => Math.max(...z) > -.1), z = open.flat(); ok(f + (sg > 0 ? ", left" : ", right") + ": the cuff is one level ring, with nothing torn near it", open.length >= 20 && open.length <= 44 && Math.max(...z) - Math.min(...z) < .001, open.length + " " + Math.min(...z) + " " + Math.max(...z)); }
  ok(f + ": no thread from one cuff to the other", cuffs === 0, cuffs); ok(f + ": no thread from a cuff to the front", front === 0, front);
}
const WEARS = fs.readFileSync(path.join(__dirname, "../../tools/figures/wardrobe.js"), "utf8"), blouse = JSON.parse(WEARS.match(/w4: \["saree", (\[[^\]]*\])/)[1]);
ok("the blouse is matte cotton, not leather", blouse[4] <= .1 && blouse[5] >= .9 && /material\.specularColor \*= mix\(\.25, 1\., max\(gold_/.test(WEARS));
ok("the office cuff is told from the hand by where the skin is in the picture", /const bare = |bare = i => /.test(WEARS) && /!bare\(i\)/.test(WEARS));
const room = fs.readFileSync(path.join(M, "3d/room.js"), "utf8"); ok("the room carries it, and is still small", room.length < 700000 && !room.includes("__sit"), room.length);
console.log("test_they_sit_as_people: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
