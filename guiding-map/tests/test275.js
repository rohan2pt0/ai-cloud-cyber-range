// test275: on a laptop the Life OS pictures keep their real size (560px), the reading column uses more width (1180px),
// and the fixed bottom strip no longer hides the last content. Owner 2026-12-05 (queue laptop-fit). Fake data only.
const fs = require('fs'), path = require('path');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

ok("the laptop rule widens the reading column to 1180px",
  /@media\s*\(min-width:1024px\)\s*\{[^}]*#sections[^}]*max-width:1180px/.test(html));
ok("the laptop rule clears the fixed bottom strip",
  /@media\s*\(min-width:1024px\)\s*\{[^}]*#sections[^}]*padding-bottom/.test(html));
ok("the sankey picture keeps its real size (560px)",
  /\.gmsankey\{[^}]*max-width:560px/.test(html));
ok("the Life vitals picture keeps its real size (560px)",
  /\.gm-vital-bars\{[^}]*max-width:560px/.test(html));
ok("the 820px reading column still holds for 900-1023px",
  /@media\s*\(min-width:900px\)\s*and\s*\(max-width:1023px\)\s*\{[^}]*#sections[^}]*max-width:820px/.test(html));
ok("no bare 900px rule is left to widen the column too early",
  !/@media\s*\(min-width:900px\)\s*\{[^}]*#sections[^}]*max-width:820px/.test(html));

console.log("test275 laptop fit: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
process.exit(F ? 1 : 0);
