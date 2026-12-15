// test230: chosen, never gold (owner 2026-12-02). A selected, pressed or ticked state reads from the selection tokens
// (--sx-sel-bg, --sx-sel-solid, --sx-sel-ink), never a hard-coded gold, so a colour change reaches every screen. Real
// gold stays only on the named lit materials. This scans every CSS rule the Life OS and the kits ship.
const fs = require("fs"), path = require("path");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "ops.js"), "utf8") + "\n" + fs.readFileSync(path.join(root, "shared", "lux.css"), "utf8")
  + "\n" + fs.readFileSync(path.join(root, "index.html"), "utf8").split("sxLux")[0];
const GOLD = /gold-metal|#c9a84c|#d4af37|#b8902f|#e2c46e|#ddb94c|#1b1406|201,\s*168,\s*76|var\(--goldL\)/i;
const CHOSEN = /(\.on\b|\.sel\b|\.chosen\b|\.picked\b|aria-pressed=|aria-checked=|:checked)/;
// the lit materials, by name, that may stay gold when chosen: the done coin and the jade keycaps (signatures.json)
const ALLOW = [/\.gm-d3 \.tile\.on \.chk/, /\.sx-key\.on/, /\.ws-tap\.on/];
const rules = src.match(/[^{}"'+]+\{[^{}]*\}/g) || [];
const bad = rules.filter(r => { const sel = r.slice(0, r.indexOf("{")); return CHOSEN.test(sel) && GOLD.test(r.slice(r.indexOf("{"))) && !ALLOW.some(a => a.test(sel)); });
ok("no chosen state is a hard-coded gold", bad.length === 0, bad.map(r => r.trim().slice(0, 90)).join(" || "));
ok("the selection tokens exist for both themes", /--sx-sel-bg:rgba\(138,180,248/.test(src) && /html:not\(\[data-theme="dark"\]\)\{--sx-sel-bg:#d3e3fd/.test(src));
ok("the profile choices use the token", /\.gm-mine-btns button\.on\{[^}]*var\(--sx-sel-bg\)/.test(src));
ok("chips use the token", /\.chip\.on\{background:var\(--sx-sel-bg\)/.test(src));
ok("ticks use the solid token", /input\[type=checkbox\]:checked\{background:var\(--sx-sel-solid\)/.test(src) && /\.gm-tap\.gm-chk\.on::before\{[^}]*var\(--sx-sel-solid\)/.test(src));
console.log("test230 chosen never gold: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
process.exit(F ? 1 : 0);
