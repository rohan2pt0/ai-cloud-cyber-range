// run.js: the Life OS suite runner (npm test). Usage: node tests/run.js test test2 kit1 ...
// A red test must make npm test, and so CI, red: never a silent green (queue npm-test-silent-fails, 2026-12-16).
// Each name runs as its own `node tests/<name>.js`, one after another, with the caller's environment (TZ included).
// A test counts as failed when ANY of these is true, and every one is reported at the end:
//   - it exits non-zero (or is killed);
//   - it prints a summary with a non-zero fail count ("3 failed", "FAIL 2") even though it exits 0;
//   - its file does not exist (a typo in the list once hid test186 behind "test185 test186.js").
// Every test still runs when an earlier one fails, so one run shows the whole picture; the exit code is 1 if any failed.
"use strict";
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");

const FAILED_COUNT = /\b[1-9]\d*\s+failed\b|\bFAIL\s+[1-9]\d*\b/;

function runOne(dir, name) {
  const file = path.join(dir, name + ".js");
  if (!/^[\w-]+$/.test(name) || !fs.existsSync(file)) return { name, why: "no such test file: tests/" + name + ".js" };
  const r = spawnSync(process.execPath, [file], { cwd: path.dirname(dir), env: process.env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || "");
  process.stdout.write(r.stdout || ""); process.stderr.write(r.stderr || "");
  if (r.error) return { name, why: "could not run: " + r.error.message };
  if (r.status !== 0) return { name, why: r.status === null ? "killed by " + r.signal : "exit code " + r.status };
  const m = FAILED_COUNT.exec(out);
  if (m) return { name, why: "exit code 0 but it printed \"" + m[0] + "\"" };
  return null;
}

function main(argv) {
  const names = argv.filter(Boolean);
  if (!names.length) { console.error("run.js: name at least one test, e.g. node tests/run.js test test2"); return 2; }
  const dir = __dirname, failures = [];
  for (const n of names) { const f = runOne(dir, n); if (f) failures.push(f); }
  if (failures.length) {
    console.error("\nLife OS suite: " + failures.length + " of " + names.length + " test files FAILED:");
    failures.forEach(f => console.error("  " + f.name + ": " + f.why));
    return 1;
  }
  console.log("Life OS suite: all " + names.length + " test files passed.");
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main, FAILED_COUNT };
