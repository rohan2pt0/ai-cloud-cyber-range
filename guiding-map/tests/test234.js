// test234: the + is a frosted, see-through square, like Gemini's (owner 2026-12-02: "too solid, make it lighter").
// The built CSS gives #gmNoteFab a soft Gemini gradient at low strength over a backdrop blur and a hairline, keeps its
// 48 px rounded-square size and place, drifts slowly, and rests under reduced motion and while the app is hidden.
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const rules = [];
const re = /#gmNoteFab[^{]*\{([^}]*)\}/g;
let m; while ((m = re.exec(html))) rules.push(m[1]);
const fab = rules.join(";");
ok(/backdrop-filter:blur\(14px\) saturate\(1\.3\)/.test(fab), "the + frosts what is behind it");
ok(/-webkit-backdrop-filter:blur\(14px\)/.test(fab), "the frost carries the -webkit- prefix for Safari");
ok(/linear-gradient\(135deg/.test(fab), "the + wears a soft gradient, not a flat fill");
ok(/rgba\(66,133,244/.test(fab) && /rgba\(155,114,203/.test(fab) && /rgba\(217,101,112/.test(fab), "the gradient is Gemini's blue, violet and rose");
ok(/border:1px solid rgba\(255,255,255,\.22\)/.test(fab), "a 1 px hairline edges it");
ok(/width:48px!important/.test(fab) && /height:48px!important/.test(fab) && /border-radius:16px!important/.test(fab), "its size and shape are unchanged (48 px, 16 px)");
ok(/bottom:calc\(112px \+ env\(safe-area-inset-bottom\)\)/.test(fab), "it stands well clear of the tab bar, so a tap meant for More never lands on it (owner, 2026-12-29)");
ok(/#gmNoteFab\.gm-fab-away\{transform:translateY/.test(html), "it still slips away on scroll");
ok(/animation:sx-hue 22s/.test(fab), "the gradient drifts slowly");
const rm = html.match(/@media \(prefers-reduced-motion:reduce\)\{#gmNoteFab\{([^}]*)\}\}/);
ok(rm && /transition:none/.test(rm[1]) && /animation:none/.test(rm[1]), "reduced motion stills it");
ok(/html\.gm-hidden #gmNoteFab\{animation-play-state:paused\}/.test(html), "a hidden app pauses the drift");
ok(/html\.gm-locked #gmNoteFab/.test(html) && /#gmNoteEditor\) #gmNoteFab/.test(html), "it still hides behind a lock or a dialog");
console.log("test234 frosted + button: " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
