// test229: the button order (owner, 2026-12-02: a Material 3 order, 80/20). Three kinds live in the one shared look —
// filled (.sx-b-fill), tonal (.sx-b-tone) and text (.sx-b-text) — each a finger-tall control, so the main step reads at a
// glance; the small button (.btn-sm) is tonal by default with no keycap line under it, and the primary (.btn-p) stays filled.
// jsdom and the browser audits hold the rendered look; this test holds the source of truth (shared/lux.css). Fake data only.
const fs = require('fs'), path = require('path');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const css = fs.readFileSync(path.join(__dirname, '..', 'shared', 'lux.css'), 'utf8');
const block = (sel) => { const i = css.indexOf(sel + "{"); if (i < 0) return ""; return css.slice(i, css.indexOf("}", i) + 1); };
ok("filled, tonal and text kinds exist", /\.sx-b-fill\{/.test(css) && /\.sx-b-tone\{/.test(css) && /\.sx-b-text\{/.test(css));
[".sx-b-fill", ".sx-b-tone", ".sx-b-text"].forEach((s) => {
  const b = block(s);
  ok(s + " is at least a finger tall (min-height 44px)", /min-height:\s*44px/.test(b), b);
  ok(s + " has no keycap shadow", /box-shadow:\s*none/.test(b), b);
});
const sm = block(".btn-sm");
ok(".btn-sm is tonal by default", /background:\s*rgba\(138,180,248,\.16\)/.test(sm) && /color:\s*var\(--text\)/.test(sm), sm);
ok(".btn-sm has no box-shadow and no bottom border", /box-shadow:\s*none/.test(sm) && /border-bottom:\s*0/.test(sm), sm);
console.log("test229 button order: " + P + " passed, " + F + " failed");
if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); }
process.exit(0);
