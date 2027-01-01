// Shader programs travel inside the script as text, so the minifier leaves their notes and their indentation in. This takes both out (only lines that are nothing but a note) and nothing else; the licences at the end stay.
//   node tools/figures/slim.mjs guiding-map/moves/3d/room.js
import fs from "fs";
const f = process.argv[2], s = fs.readFileSync(f, "utf8"), end = s.search(/\n\/\*! /), cut = end < 0 ? s.length : end;
const tight = t => t.replace(/[ \t]+\/\/ [^\n`"']*(?=\n)/g, "").replace(/\n+/g, "\n").split("\n").map(l => (/reflectedLight|BRDF|normalMap|dotNL/.test(l) ? l : l.replace(/([(]) (?=\S)/g, "$1").replace(/(?<=\S) (?=[)])/g, ""))).join("\n");   // "( x )" is "(x)" to a shader; the lines we hook our own light into keep their exact words
fs.writeFileSync(f, tight(s.slice(0, cut)).replace(/\n[ \t]*\/\/[^\n`]*(?=\n)/g, "").replace(/\n[ \t]+/g, "\n") + s.slice(cut));
