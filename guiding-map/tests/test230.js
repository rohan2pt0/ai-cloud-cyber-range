// test230: chosen, never gold (owner 2026-12-02). A selected, pressed or ticked state reads from the selection tokens
// (--sx-sel-bg, --sx-sel-solid, --sx-sel-ink), never a hard-coded gold, so a colour change reaches every screen. Real
// gold stays only on the named lit materials. This scans every CSS rule the Life OS and the kits ship.
const fs = require("fs"), path = require("path");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "ops.js"), "utf8") + "\n" + fs.readFileSync(path.join(root, "shared", "lux.css"), "utf8")
  + "\n" + fs.readFileSync(path.join(root, "index.html"), "utf8").split("sxLux")[0];
const GOLD = /gold-metal|#c9a84c|#d4af37|#b8902f|#e2c46e|#ddb94c|#1b1406|201,\s*168,\s*76|var\(--goldL\)|--sx-nav-chosen/i;
const CHOSEN = /(\.on\b|\.sel\b|\.chosen\b|\.picked\b|aria-pressed=|aria-checked=|:checked)/;
// the lit materials, by name, that may stay gold when chosen: the done coin and the jade keycaps (signatures.json)
const ALLOW = [/\.gm-d3 \.tile\.on \.chk/, /\.sx-key\.on/, /\.ws-tap\.on/];
// one owner decision (2026-12-22, from the mockup): the wide-screen sidebar's open door is gold, through its own token
// (--sx-nav-chosen), on exactly these two selectors. Any other chosen state that reaches for that token still fails.
const NAV_GOLD = [/^\s*html:root body #gmSide \.sx-side-b\.on\s*$/, /^\s*#gmSide \.sx-side-b\.on \.sx-side-i\s*$/];
const rules = src.match(/[^{}"'+]+\{[^{}]*\}/g) || [];
const bad = rules.filter(r => { const sel = r.slice(0, r.indexOf("{")); return CHOSEN.test(sel) && GOLD.test(r.slice(r.indexOf("{"))) && !ALLOW.some(a => a.test(sel)) && !NAV_GOLD.some(a => a.test(sel)); });
ok("no chosen state is a hard-coded gold", bad.length === 0, bad.map(r => r.trim().slice(0, 90)).join(" || "));
ok("the selection tokens exist for both themes", /--sx-sel-bg:rgba\(138,180,248/.test(src) && /html:not\(\[data-theme="dark"\]\)\{--sx-sel-bg:#d3e3fd/.test(src));
ok("the profile choices use the token", /\.gm-mine-btns button\.on\{[^}]*var\(--sx-sel-bg\)/.test(src));
ok("chips use the token", /\.chip\.on\{background:var\(--sx-sel-bg\)/.test(src));
ok("ticks use the solid token", /input\[type=checkbox\]:checked\{background:var\(--sx-sel-solid\)/.test(src) && /\.gm-tap\.gm-chk\.on::before\{[^}]*var\(--sx-sel-solid\)/.test(src));
const navRules = rules.filter(r => /var\(--sx-nav-chosen/.test(r.slice(r.indexOf("{"))));
ok("the sidebar's gold token is used only on the sidebar's open door", navRules.length === 2 && navRules.every(r => NAV_GOLD.some(a => a.test(r.slice(0, r.indexOf("{"))))), navRules.map(r => r.trim().slice(0, 90)).join(" || "));
ok("the sidebar's gold token exists for both themes", /:root\{--sx-nav-chosen:#/.test(src) && /html:not\(\[data-theme="dark"\]\)\{--sx-nav-chosen:#/.test(src));
console.log("test230 chosen never gold: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
process.exit(F ? 1 : 0);
