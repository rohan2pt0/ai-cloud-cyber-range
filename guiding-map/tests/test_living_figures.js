// test_living_figures: the strength guide's sculpted figures (owner 2026-12-26). The pictures are complete and light enough for a phone, the
// drawing stays wherever they cannot load, and the movement keeps the tempo the card teaches.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(m, c, x) { if (c) pass++; else { fail++; console.log("FAIL " + m + (x !== undefined ? " :: " + String(x).slice(0, 200) : "")); } }
const GM = path.join(__dirname, "..");
function size(b) { const k = b.toString("latin1", 12, 16); return k === "VP8X" ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : k === "VP8L" ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [0, 0]; }
(async () => {
  const dom = new JSDOM(fs.readFileSync(path.join(GM, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html", beforeParse(w) { w.scrollTo = () => {}; w.fetch = async () => { throw new Error("offline"); }; } });
  await new Promise((r) => setTimeout(r, 900));
  const w = dom.window, d = w.document, M = w.gmMoves; let all = 0;
  for (const id of ["pushup", "row", "squat", "press", "plank"]) {
    const f = path.join(GM, "moves", id + ".webp"), b = fs.readFileSync(f), [W, H] = size(b); all += b.length;
    ok(id + ": every frame is in the picture", W === M[id].w * 4 && H === M[id].h * Math.ceil(M[id].n / 4), [W, H]); ok(id + ": light enough for a phone (700 KB)", b.length < 700e3, b.length); ok(id + ": says where to feel it", M[id].feel.length > 8);
    const T = w.gmTempo[id]; ok(id + ": starts at the start", w.gmMoveAt(id, 0).u === 0);
    if (!T.secs) { ok(id + ": reaches the end on the beat", w.gmMoveAt(id, T.down).u === 1 && Math.abs(w.gmMoveAt(id, T.down + T.up + 2 * T.hold - 0.001).u) < 0.001); ok(id + ": counts", w.gmMoveAt(id, 0).label === "rep 1 / " + T.reps && w.gmMoveAt(id, T.down + T.up + 2 * T.hold + 0.01).label === "rep 2 / " + T.reps); }
    else ok(id + ": counts down", w.gmMoveAt(id, 10).label === T.secs - 10 + " s");
  }
  ok("all five together stay under 2.5 MB", all < 2.5e6, all);
  // The workout coach's views: the second camera and the walk between the two, in the ordinary size and the sharper one
  let std = 0, hi = 0;
  for (const id of ["pushup", "row", "squat", "press", "plank"]) for (const v of ["", "-b", "-turn"]) {
    const rows = Math.ceil((v === "-turn" ? 10 : M[id].n) / 4), one = (dir, k) => { const f = path.join(GM, "moves", dir, id + v + ".webp"); if (!fs.existsSync(f)) return ok(dir + id + v + ": there", false); const b = fs.readFileSync(f), [W, H] = size(b), r = (x) => Math.round(x * k / 4) * 4; ok(dir + id + v + ": every frame is in the picture", W === r(M[id].w) * 4 && H === r(M[id].h) * rows, [W, H]); ok(dir + id + v + ": light enough", b.length < (dir ? 1.2e6 : 700e3), b.length); return b.length; };
    std += one("", 1) || 0; hi += one("hi/", 1.4) || 0;
  }
  ok("a whole workout in the ordinary size stays under 5.5 MB", std < 5.5e6, std); ok("and in the sharper size under 11 MB", hi < 11e6, hi);
  w.goTab("guide"); d.querySelectorAll("#sections details").forEach((x) => { x.open = true; }); await new Promise((r) => setTimeout(r, 80));
  const st = [...d.querySelectorAll(".gm-stage[data-mv]")]; ok("five stages, and the drawing is there until the picture is", st.length === 5 && st.every((s) => s.querySelector("svg.gm-fig")));
  ok("no picture is asked for before its card is on screen", !d.querySelector('img[src*="moves/"]') && !/moves\/\w+\.webp/.test(d.getElementById("sections").innerHTML));
  ok("published with the app", /LIFE_OS_DIRS = \[[^\]]*"moves"/.test(fs.readFileSync(path.join(GM, "..", "tools", "pwa_publish.py"), "utf8")));
  console.log("test_living_figures: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
