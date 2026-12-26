// test_one_name: one global name, one meaning (2026-12-26: a new gmPlace silently replaced the one that knows the country, and 17 tests went red).
// A name set twice in ops.js or in a shared engine is a clash. The two that were there before may only go away.
const fs = require("fs"), path = require("path"), GM = path.join(__dirname, "..");
const KNOWN = ["gmReadOpen", "gmStackTg"], src = ["ops.js", ...fs.readdirSync(path.join(GM, "shared")).filter(f => f.endsWith(".js")).map(f => "shared/" + f)].map(f => fs.readFileSync(path.join(GM, f), "utf8")).join("\n"), n = {};
for (const m of src.matchAll(/^\s*window\.(gm\w+|GM_\w+|SX\w+) = (?:function\b|\{)/gm)) n[m[1]] = (n[m[1]] || 0) + 1;
const twice = Object.keys(n).filter(k => n[k] > 1 && !KNOWN.includes(k)), few = Object.keys(n).length < 300;
if (twice.length) console.log("FAIL set twice, so the second silently replaces the first: " + twice.join(", ")); if (few) console.log("FAIL the search found too few names to mean anything");
const bad = twice.length + (few ? 1 : 0); console.log("test_one_name: " + (2 - Math.min(2, bad)) + " passed, " + bad + " failed (" + Object.keys(n).length + " names)"); process.exit(bad ? 1 : 0);
