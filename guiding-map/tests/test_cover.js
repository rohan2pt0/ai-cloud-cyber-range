// Cover a number (owner 2026-12-29, queue share-safely-everywhere): what is covered is gone from the picture, in the right place whichever way the page is
// turned, and what is saved, shared or read is always the covered picture.
const fs = require("fs"), path = require("path"), js = fs.readFileSync(path.join(__dirname, "../scan/scan.js"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("FAIL " + n + (d === undefined ? "" : " :: " + d))); };
const unturn = new Function("return " + /const unturn = (.*?);   \/\//.exec(js)[1])(), near = (a, b) => ["x", "y", "w", "h"].every(k => Math.abs(a[k] - b[k]) < 1e-9);
const b = { x: 0.1, y: 0.4, w: 0.45, h: 0.15 };
// the page turned a quarter clockwise r times: where a part of it is then seen
const seen = (q, r) => { for (let i = 0; i < r; i++) q = { x: 1 - q.y - q.h, y: q.x, w: q.h, h: q.w }; return q; };
for (const r of [0, 1, 2, 3]) { ok("turned " + r + ": a cover drawn on what is seen lands on the same part of the page", near(unturn(seen(b, r), r), b), JSON.stringify(unturn(seen(b, r), r))); ok("turned " + r + ": a cover already there is shown where it is", near(unturn(b, (4 - r) % 4), seen(b, r))); }
const cover = new Function("return " + js.slice(js.indexOf("const cover = ") + 14, js.indexOf(";\n", js.indexOf("const cover = ")) ))(), did = [];
cover({ width: 1000, height: 500, getContext: () => ({ set fillStyle(v) { did.push(v); }, fillRect: (...a) => did.push(a) }) }, [b]);
ok("it is solid black and leaves no edge", did[0] === "#000" && did[1][0] <= 100 && did[1][1] <= 200 && did[1][0] + did[1][2] >= 550 && did[1][1] + did[1][3] >= 275, JSON.stringify(did));
const r = js.slice(js.indexOf("async function render("), js.indexOf("async function add("));
ok("it is put on after the cleaning and before the picture is kept", r.indexOf("clean(") < r.indexOf("cover(c, p.cover)") && r.indexOf("cover(c, p.cover)") < r.indexOf("blobOf("));
const after = js.slice(js.indexOf("// ---- the file ----")); ok("the file, the share and the reading take only the finished picture", !/\.src\b(?!\s*=)/.test(after.replace(/s\.src = new URL[^;]*;/g, "")) && /pages\[0\]\.out/.test(after) && /p\.out/.test(after));
ok("the corners cannot be moved from under a cover", /\$\("crop"\)\.hidden = p\.cover\.length > 0/.test(js));
console.log("test_cover: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
