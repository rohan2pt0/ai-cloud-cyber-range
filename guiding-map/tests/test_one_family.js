// test_one_family (31 Dec 2026, the photo walk of the pages beside the app): the scanner, the clock, presence, the TV's pages, the phone remote, the story and All apps
// are one family. What the photographs showed, held in the source. No network.
const fs = require("fs"), path = require("path"), M = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(M, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
for (const f of ["clock/clock.css", "scan/scan.css", "wall/wall.css", "story.html"]) { const m = /@font-face\{font-family:"Google Sans Flex"[^}]*url\("([^"]+)"\)/.exec(rd(f));
  ok(f + ": brings the letters it names, so no phone puts its own in their place", !!m && fs.existsSync(path.join(M, path.dirname(f), m[1])), m && m[1]); }
for (const f of ["clock.html", "presence.html", "wall/index.html", "wall/wand.html", "wall/hands.html"]) ok(f + ": and its rule lets them in", /font-src 'self'/.test(rd(f)));
for (const f of ["clock/clock.css", "scan/scan.css"]) ok(f + ": a dark page says so, or the date box draws its calendar black on black", /html\{color-scheme:dark/.test(rd(f)));
for (const f of ["clock.html", "presence.html", "scan.html", "wall/index.html", "wall/hands.html"]) ok(f + ": one way out, in one place", /<a class="ic" id="x" href="[./]+" aria-label="Close"/.test(rd(f)));
ok("but never under a hand that is keeping someone alive", /\.hands\.live>\.ic\{display:none\}/.test(rd("wall/wall.css")));
const w = rd("wall/wand.js"); ok("the remote opened without a code says what to type on the TV, and leads back", /location\.host \+ "\/tv"/.test(w) && /Back to My SecuRAX/.test(w));
const h = rd("hub.html"); ok("All apps begins with what it is, not with what is missing", /"postureText", "Your apps, without a laptop"/.test(h) && !/Works without a laptop/.test(h) && !/"hosted"/.test(h));
ok("cards on Presence never touch", /#p>\.b\+\.group,#p>\.group\+\.group\{margin-top:16px\}/.test(rd("presence/presence.css")));
console.log("test_one_family: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
