// Hands and hairlines (owner 2026-12-31: "continue with the hands and hairlines"): hands as sharp as they were photographed, lying on the table side by side instead of passing through each other, and hair
// that thins out at the temple instead of ending in a square corner. Read from the source and from the files the app carries; how it looks was judged on pictures.
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), W = path.join(D, "moves/people"), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
const src = rd("../tools/figures/room3d.js"), eye = rd("../tools/figures/eye.js"), py = rd("../tools/figures/depth.py"), room = rd("moves/3d/room.js"), who = fs.readdirSync(W).filter(f => /^[wm]\d+\.glb$/.test(f)).map(f => f.slice(0, -4));
const files = who.flatMap(w => ["hand", "hand-n"].map(k => w + "-" + k + ".webp")), gone = files.filter(f => !fs.existsSync(path.join(W, f))); ok("everybody has hands", who.length > 18 && !gone.length, gone);
if (!gone.length) ok("and they cost next to nothing", files.every(f => fs.statSync(path.join(W, f)).size < 40000));
const tool = k => new RegExp('"' + k + '": \\(([^)]+)\\)').exec(py)[1].split(",").map(Number).join(), app = k => new RegExp(k + ": \\[([^\\]]+)\\]").exec(/HAND = (\{[^}]+\})/.exec(eye)[1])[1].split(",").map(Number).join(); ok("the tool and the room agree on where a hand is", ["w", "m"].every(k => tool(k) === app(k)));
const seats = [...src.matchAll(/rest: \[\[(-?[\d.]+), [\d.]+\], \[(-?[\d.]+), [\d.]+\]\]/g)].map(m => m[1] - m[2]); ok("two hands lie side by side: no finger passes through another", seats.length === 3 && seats.every(x => x > 0.22), seats);
ok("not fetched where nobody sees them: the news shows a face, a small device keeps the light picture", /c\.near \|\| lite \? null/.test(src) && /-hand-n\.webp"\)\]\)\.catch\(\(\) => null\)/.test(src));
ok("the right hand is the left in a mirror, its bumps too", /handN\.x = 1\. - handN\.x/.test(eye) && /min\(vMapUv\.x, 1\. - vMapUv\.x\)/.test(eye));
ok("a hairline is drawn hair by hair, and no box cuts it", /jag = grain/.test(src) && !/step\(\.20, abs\(vMapUv\.x - \.5\)\) \* step\(vMapUv\.y, \.27\)/.test(src) && !/step\(vMapUv\.y, \.235\)/.test(src));
const door = new RegExp(/location ~ "(\^\/\(\?:moves\/3d\/room[^"]+)"/.exec(rd("../local/compose/front-door.conf.template"))[1]); ok("the TV may fetch them, and nothing else", door.test("/moves/people/m1-hand.webp") && door.test("/moves/people/m1-hand-n.webp") && !door.test("/moves/people/m1-hand-ao.webp"));
ok("it is in what the app carries, and still light", room.includes("-hand.webp") && room.includes("inHand") && room.length < 700000, room.length);
console.log("test_hands_and_hairlines: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
