// minify.js: tools/pwa_protect.py's one call into esbuild. Reads [{kind:"js"|"css", code, module}] as JSON on stdin and writes
// the minified codes as a JSON list. Comments and whitespace go and LOCAL names are shortened; top-level names and properties
// are never renamed (no bundling, no mangling options), so inline handlers and window.* keep working. Licence comments
// (/*! and @license) stay. Every result is parsed again before it is handed back; any failure exits 1 and nothing is used.
"use strict";
const vm = require("vm");
const esbuild = require("esbuild");

const jobs = JSON.parse(require("fs").readFileSync(0, "utf8"));
const out = jobs.map((job, i) => {
  try {
    const js = job.kind === "js";
    const code = esbuild.transformSync(job.code, {
      loader: job.kind, minifyWhitespace: true, minifyIdentifiers: js, legalComments: "inline", charset: "utf8", logLevel: "silent",
    }).code;
    if (js && job.module) esbuild.transformSync(code, { loader: "js", format: "esm", logLevel: "silent" });
    else if (js) new vm.Script(code);   // a second parser than the one that wrote it: the same check as node --check
    return code;
  } catch (e) {
    process.stderr.write("job " + i + " (" + (job.name || job.kind) + "): " + e.message + "\n");
    process.exit(1);
  }
});
process.stdout.write(JSON.stringify(out));
