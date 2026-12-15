// test250: on a laptop the Command Center uses the width instead of a 720px strip
// (owner 2026-12-02, hub-revamp, slice 4 of 6). At 1024px and wider .wrap widens and its two
// parts sit in two columns: the top card (posture and the one action) on the left, the three
// doors with More below on the right. Phones stay one column exactly as now, and the wide
// layout uses logical properties, so right-to-left works. Reads hub.html; no jsdom needed.
const fs = require("fs");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(__dirname + "/../hub.html", "utf8");
const style = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
const body = html.slice(html.indexOf("<body>"), html.indexOf("</body>"));

// The phone rule is unchanged: a 720px strip, one column.
const base = style.match(/\.wrap\{([^}]*)\}/);
ok("the base .wrap is still a 720px strip", !!base && /max-width:\s*720px/.test(base[1]), base && base[1].trim());

// Pull out a rule's body from a source, matching balanced braces.
function block(src, at){ let i = src.indexOf("{", at), depth = 0, j = i; for (; j < src.length; j++){ if (src[j] === "{") depth++; else if (src[j] === "}"){ depth--; if (!depth) break; } } return i < 0 ? "" : src.slice(i + 1, j); }
const mAt = style.indexOf("@media (min-width:1024px)");
ok("there is a @media (min-width:1024px) rule", mAt >= 0);
const wide = mAt >= 0 ? block(style, mAt) : "";
const wrapWide = wide.match(/\.wrap\{([^}]*)\}/);
const w = wrapWide ? (wrapWide[1].match(/max-width:\s*(\d+)px/) || [])[1] : null;
ok("at 1024px and wider .wrap widens to at least 1100px", w !== null && Number(w) >= 1100, w);

// Two columns on the wrapper, using the hub's own --gap.
const colsBase = style.match(/\.cols\{([^}]*)\}/);
ok("the wrapper is a grid and uses the hub's --gap token", !!colsBase && /display:\s*grid/.test(colsBase[1]) && /gap:\s*var\(--gap\)/.test(colsBase[1]), colsBase && colsBase[1].trim());
const cols = wide.match(/\.cols\{([^}]*)\}/);
const tracks = cols ? (cols[1].match(/grid-template-columns:\s*([^;}]+)/) || [])[1] : null;
// Split the track list on whitespace that is not inside parentheses (e.g. minmax(0,1fr)).
function trackList(v){ const out = []; let d = 0, cur = ""; for (const ch of (v || "")){ if (ch === "(") d++; if (ch === ")") d--; if (/\s/.test(ch) && d === 0){ if (cur) out.push(cur), cur = ""; } else cur += ch; } if (cur) out.push(cur); return out; }
ok("at wide widths the wrapper lays its two parts out in two columns", tracks !== null && trackList(tracks).length === 2, tracks);

// Logical properties only in the wide layout, so right-to-left works.
ok("the wide layout names no physical left/right",
  !!wide && !/(^|[;{]\s*)(margin|padding|border|inset)-(left|right)\s*:/.test(wide) && !/(^|[;{]\s*)(left|right)\s*:/.test(wide),
  wide && wide.replace(/\s+/g, " ").trim());

// The markup wraps the two parts: posture + needs in the first column, the doors + More in the second.
const colsAt = body.indexOf('class="cols"');
const colsCount = (body.match(/class="cols"/g) || []).length;
const colCount = (body.match(/class="col"/g) || []).length;
const iPosture = body.indexOf('class="posture"'), iNeeds = body.indexOf('id="needs"');
const iApps = body.indexOf('id="apps"'), iMore = body.indexOf('id="more"');
ok("the two parts sit in one wrapper in the markup", colsAt >= 0 && colsCount === 1, "cols=" + colsCount);
ok("the wrapper has exactly two columns", colCount === 2, colCount);
ok("posture and needs sit in the first column", iPosture > colsAt && iNeeds > iPosture && body.slice(colsAt, iPosture).indexOf('class="col"') >= 0);
ok("the doors and More sit in the second column, after the first", iApps > iNeeds && iMore > iApps && body.slice(iNeeds, iApps).indexOf('class="col"') >= 0);

console.log("test250 Command Center laptop layout: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
process.exit(F ? 1 : 0);
