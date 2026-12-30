// Shader programs travel inside the script as text, so the minifier leaves their notes and their indentation in. This takes both out (only lines that are nothing but a note) and nothing else; the licences at the end stay.
//   node tools/figures/slim.mjs guiding-map/moves/3d/room.js
import fs from "fs";
const f = process.argv[2], s = fs.readFileSync(f, "utf8"), end = s.search(/\n\/\*! /), cut = end < 0 ? s.length : end;
fs.writeFileSync(f, s.slice(0, cut).replace(/\n[ \t]*\/\/[^\n`]*(?=\n)/g, "").replace(/\n[ \t]+/g, "\n") + s.slice(cut));
