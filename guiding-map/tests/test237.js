// test237: the big tiles are frosted glass with ONE aura behind the whole grid (owner 2026-12-02: the More sheet tiles
// and every bigger tile should look stunning, like Gemini; owner 2026-12-03: the aura goes BEHIND the tiles, not inside
// each one, because a coloured blob at the top of every tile looked unprofessional). The More sheet grids
// (#gmMoreSheet .sh, #gmMoreSheet .gm-more-g) and the Menu tile grid (.sx-tiles) get a translucent fill, a hairline edge,
// a .96 press and one drifting aura behind them; it stills under reduced motion and while the app is hidden or scrolling.
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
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
const more = rulesFor(".gm-more-g"), tile = rulesFor(".sx-tile"), tiles = rulesFor(".sx-tiles");
const gridBefore = rulesFor(".sx-tiles", true);
ok(/backdrop-filter:none!important/.test(css), "tiles stay smooth: no per-tile blur");
ok(!/\.sx-tile::before\{/.test(css) && !/\.gm-more-g button::before\{/.test(css) && !/\.sh>button::before\{/.test(css), "no coloured blob behind an individual tile any more");
ok(/rgba\(255,255,255,\.55\)/.test(more) && /rgba\(40,44,56,\.55\)/.test(more), "the More tiles have a translucent fill in both themes");
ok(/border:1px solid rgba\(255,255,255,\.18\)/.test(more), "a 1 px hairline edges the More tiles");
ok(/border-radius:20px/.test(more), "the More tiles are a 20 px radius");
ok(/isolation:isolate/.test(more) && /isolation:isolate/.test(tile), "the tile content stays above the grid aura");
ok(/position:relative/.test(tiles) && /isolation:isolate/.test(tiles), "the tile grid anchors its own aura");
ok(/radial-gradient\(/.test(gridBefore) && /rgba\(66,133,244/.test(gridBefore) && /rgba\(155,114,203/.test(gridBefore) && /rgba\(217,101,112/.test(gridBefore) && /rgba\(13,148,136/.test(gridBefore), "one aura behind the whole grid carries blue, violet, rose and teal");
ok(/inset:-12px/.test(gridBefore) && /z-index:-1/.test(gridBefore) && /pointer-events:none/.test(gridBefore) && /border-radius:24px/.test(gridBefore), "the grid aura sits 12 px behind the tiles, out of the way");
ok(/animation:sx-drift/.test(gridBefore) && !/sx-hue/.test(gridBefore), "the grid aura drifts by transform only, on the shared keyframes");
ok(/:active\{[^}]*transform:scale\(\.96\)/.test(more) && /\.sx-tile:active\{[^}]*transform:scale\(\.96\)/.test(tile), "a press scales the tile to .96");
ok(/html\.gm-scrolling[^{}]*\.sx-tiles::before\{[^}]*animation-play-state:paused/.test(css), "scrolling pauses the drift");
ok(/html\.gm-hidden[^{}]*\.sx-tiles::before\{[^}]*animation-play-state:paused/.test(css), "a hidden app pauses the drift");
const rm = mediaBlocks("@media (prefers-reduced-motion:reduce)");
ok(rm.some(b => /\.sx-tiles::before/.test(b) && /animation:none/.test(b)), "reduced motion stills the aura");
console.log("test237 frosted glass tiles: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
