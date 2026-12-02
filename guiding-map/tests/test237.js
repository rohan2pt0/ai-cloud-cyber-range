// test237: the big tiles are frosted, tinted glass with a living aura (owner 2026-12-02: the More sheet tiles and every
// bigger tile should look stunning, like Gemini). The built CSS gives the More sheet grid (#gmMoreSheet .gm-more-g
// button) and the Menu tiles (.sx-tile) a translucent fill over a backdrop blur, a soft hue of their own behind the
// icon that drifts slowly on the shared keyframes, a hairline edge, a .96 press, and it stills under reduced motion
// and while the app is hidden.
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
function rulesFor(needle, before) {
  const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(html))) {
    if (before && m[1].indexOf("::before") === -1) continue;
    if (m[1].split(",").some(s => s.indexOf(needle) !== -1)) out.push(m[1].trim() + "{" + m[2] + "}");
  }
  return out.join("\n");
}
function mediaBlocks(q) {
  const out = []; let i = 0;
  while ((i = html.indexOf(q, i)) !== -1) {
    const j = html.indexOf("{", i); let depth = 0, k = j;
    for (; k < html.length; k++) { if (html[k] === "{") depth++; else if (html[k] === "}") { depth--; if (!depth) break; } }
    out.push(html.slice(j + 1, k)); i = k + 1;
  }
  return out;
}
const more = rulesFor(".gm-more-g"), tile = rulesFor(".sx-tile");
const moreBefore = rulesFor(".gm-more-g", true), tileBefore = rulesFor(".sx-tile", true);
ok(/backdrop-filter:blur\(16px\) saturate\(1\.4\)/.test(more), "the More tiles frost what is behind them");
ok(/-webkit-backdrop-filter:blur\(16px\)/.test(more), "the More tiles carry the -webkit- prefix for Safari");
ok(/backdrop-filter:blur\(16px\) saturate\(1\.4\)/.test(tile), "the Menu tiles frost what is behind them");
ok(/rgba\(255,255,255,\.55\)/.test(more) && /rgba\(40,44,56,\.55\)/.test(more), "the More tiles have a translucent fill in both themes");
ok(/border:1px solid rgba\(255,255,255,\.18\)/.test(more), "a 1 px hairline edges the More tiles");
ok(/border-radius:20px/.test(more), "the More tiles are a 20 px radius");
ok(/radial-gradient\(/.test(moreBefore) && /radial-gradient\(/.test(tileBefore), "a soft radial hue sits behind each icon");
ok(/rgba\(66,133,244/.test(moreBefore) && /rgba\(155,114,203/.test(moreBefore) && /rgba\(217,101,112/.test(moreBefore) && /rgba\(13,148,136/.test(moreBefore), "the hues cycle blue, violet, rose and teal");
ok(/animation:sx-drift 14s/.test(moreBefore) && /sx-hue 22s/.test(moreBefore), "the hue drifts slowly on the shared keyframes");
ok(/isolation:isolate/.test(more) && /isolation:isolate/.test(tile), "the hue stays under the icon and label");
ok(/:active\{[^}]*transform:scale\(\.96\)/.test(more) && /\.sx-tile:active\{[^}]*transform:scale\(\.96\)/.test(tile), "a press scales the tile to .96");
ok(/html\.gm-hidden[^{}]*::before\{animation-play-state:paused\}/.test(html), "a hidden app pauses the drift");
const rm = mediaBlocks("@media (prefers-reduced-motion:reduce)");
ok(rm.some(b => /\.gm-more-g/.test(b) && /\.sx-tile::before/.test(b) && /animation:none/.test(b)), "reduced motion stills the hue");
console.log("test237 frosted tinted glass tiles: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
