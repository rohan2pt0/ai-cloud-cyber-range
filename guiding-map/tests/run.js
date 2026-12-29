// run.js: the Life OS suite runner (npm test). Usage: node tests/run.js test test2 kit1 ...
// A red test must make npm test, and so CI, red: never a silent green (queue npm-test-silent-fails, 2026-12-16).
// Each name runs as its own `node tests/<name>.js`, one after another, with the caller's environment; the tests in ZONES
// get their own clock. They are all named in ONE call: a second call chained with && never ran after a red first one.
// A test counts as failed when ANY of these is true, and every one is reported at the end:
//   - it exits non-zero (or is killed);
//   - it prints a summary with a non-zero fail count ("3 failed", "FAIL 2") even though it exits 0;
//   - its file does not exist (a typo in the list once hid test186 behind "test185 test186.js").
// Every test still runs when an earlier one fails, so one run shows the whole picture; the exit code is 1 if any failed.
"use strict";
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");

const STUCK_MS = 300000;   // one that never ends fails by name, not after an hour of silence (2026-12-27)
const FAILED_COUNT = /\b[1-9]\d*\s+failed\b|\bFAIL\s+[1-9]\d*\b/;

// Tests written for the India clock: they run with this TZ whatever the caller's is.
const ZONES = Object.fromEntries(["test317", "test353", "test354", "test356", "test365", "test366", "test367", "test_essentials_first", "test_life_balance_value", "test_app_lock_idle", "test_lock_keep", "test_calm_map", "test_one_fact", "test_contradiction_guard", "test_calendar_subscribe", "test_calendar_personal_feed", "test_today_calm", "test_life_moments", "test_smart_folds"].map(n => [n, "Asia/Kolkata"]));

function runOne(dir, name) {
  const file = path.join(dir, name + ".js");
  if (!/^[\w-]+$/.test(name) || !fs.existsSync(file)) return { name, why: "no such test file: tests/" + name + ".js" };
  const r = spawnSync(process.execPath, [file], { cwd: path.dirname(dir), env: ZONES[name] ? { ...process.env, TZ: ZONES[name] } : process.env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: STUCK_MS, killSignal: "SIGKILL" });
  const out = (r.stdout || "") + (r.stderr || "");
  process.stdout.write(r.stdout || ""); process.stderr.write(r.stderr || "");
  if (r.error && r.error.code === "ETIMEDOUT") return { name, why: "stuck: still running after " + STUCK_MS / 1000 + " s (a timer that never stops keeps the page open)" };
  if (r.error) return { name, why: "could not run: " + r.error.message };
  if (r.status !== 0) return { name, why: r.status === null ? "killed by " + r.signal : "exit code " + r.status };
  const m = FAILED_COUNT.exec(out);
  if (m) return { name, why: "exit code 0 but it printed \"" + m[0] + "\"" };
  return null;
}

// SX_PART=2/4 runs the second of four parts, so CI can run them side by side: one long line took 33 minutes, and 80 on a slow machine, where tests that
// wait a moment for the page ran out of time (2026-12-29). Every test is in exactly one part; a part that is empty or misspelt is an error, never a green.
function part(names, spec) {
  if (!spec) return names;
  const m = /^([1-9]\d?)\/([1-9]\d?)$/.exec(spec), i = m && +m[1], n = m && +m[2];
  if (!m || i > n) throw new Error("SX_PART must look like 2/4, not \"" + spec + "\"");
  const mine = names.filter((_, k) => k % n === i - 1);
  if (!mine.length) throw new Error("part " + spec + " has no test in it");
  return mine;
}

function main(argv) {
  let names = argv.filter(Boolean);
  if (!names.length) { console.error("run.js: name at least one test, e.g. node tests/run.js test test2"); return 2; }
  try { names = part(names, process.env.SX_PART); } catch (e) { console.error("run.js: " + e.message); return 2; }
  const dir = __dirname, failures = [];
  for (const n of names) { const f = runOne(dir, n); if (f) failures.push(f); }
  if (failures.length) {
    console.error("\nLife OS suite: " + failures.length + " of " + names.length + " test files FAILED:");
    failures.forEach(f => console.error("  " + f.name + ": " + f.why));
    return 1;
  }
  console.log("Life OS suite: all " + names.length + " test files" + (process.env.SX_PART ? " of part " + process.env.SX_PART : "") + " passed.");
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main, part, FAILED_COUNT };
