// test_body_engine: the shared body engine (shared/body.js, owner 2026-12-26). Safety first: what may be done with what is there, who asks a
// doctor, when to stop; three cases everywhere; and one neutral record that other health systems understand. Pure, fake data only.
const fs = require("fs"), path = require("path"), vm = require("vm");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "shared", "body.js"), "utf8"), w = {}; vm.runInNewContext(src, { window: w }); const B = w.SXBody, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const all = ["well", "space", "mat", "band"], floor = Object.keys(B.MOVES).filter(k => B.MOVES[k].place === "floor");
ok("every floor move needs a mat", floor.length === 3 && floor.every(k => B.MOVES[k].needs.includes("mat")));
ok("no mat, no floor move", B.allowed(["well", "space", "band"], []).every(k => !floor.includes(k)) && B.allowed(["well", "space", "band"], []).length === 2);
ok("no band, no band move", eq(B.allowed(["well", "space", "mat"], []), ["pushup", "squat", "plank"]));
ok("not well, or no clear floor: nothing at all", !B.allowed(["space", "mat", "band"], []).length && !B.allowed(["well", "mat", "band"], []).length && !B.allowed([], []).length && !B.allowed(undefined).length);
ok("everything there: everything", B.allowed(all, []).length === 5);
// every combination of answers: a sign always wins, a condition always asks a doctor, and nothing gets riskier when more is true
const ids = B.ASK.map(a => a.id), rank = { stop: 2, ask: 1, yes: 0 };
for (let m = 0; m < 1 << ids.length; m++) { const on = ids.filter((_, i) => m >> i & 1), r = B.screen(on);
  if (on.includes("signs")) ok("a sign stops it: " + on, r.go === "stop" && r.avoid.length === 5); else if (["heart", "joint", "pregnant"].some(x => on.includes(x))) ok("a condition asks a doctor: " + on, r.go === "ask" && r.gentle && !!r.why); else ok("else go on: " + on, r.go === "yes" && r.gentle === on.includes("idle"));
  ids.forEach(x => { if (!on.includes(x)) ok("more true is never less careful", rank[B.screen(on.concat(x)).go] >= rank[r.go]); }); }
const now = Date.UTC(2027, 0, 20); ok("asked again after 90 days, when missing, and when the clock is wrong", !B.screenOld({ at: now - 80 * 864e5 }, now) && B.screenOld({ at: now - 91 * 864e5 }, now) && B.screenOld({}, now) && B.screenOld(null, now) && B.screenOld({ at: now + 9 * 864e5 }, now));
ok("emergency numbers only where they are certain", B.emergency("Asia/Kolkata") === "112" && B.emergency("Europe/London") === "112" && B.emergency("America/New_York") === "911" && B.emergency("Australia/Sydney") === "000" && B.emergency("America/Bogota") === "" && B.emergency("") === "" && B.emergency("Etc/UTC", true) === "112");
ok("three cases, in order", B.CASES.worst.reps < B.CASES.average.reps && B.CASES.average.reps < B.CASES.best.reps && B.CASES.worst.rest > B.CASES.average.rest && B.CASES.worst.met < B.CASES.average.met && B.CASES.average.met < B.CASES.best.met);
ok("the careful one first, and for as long as it is needed", B.pick(0) === "worst" && B.pick(2) === "worst" && B.pick(3) === "average" && B.pick(50, true) === "worst");
const e = B.energy(1800, 70); ok("energy is a range, never one number, and nothing without a real weight", e.worst < e.average && e.average < e.best && e.worst === 105 && B.energy(1800, 0) === null && B.energy(0, 70) === null);
const r = B.record({ id: "fake-1", start: now, end: now + 6e5, secs: 600, moves: [{ id: "squat", reps: 15, secs: 90 }, { id: "plank", secs: 45 }] });
ok("the neutral record says what was done and that the person reported it", r.schema === B.schema && r.moves.length === 2 && r.source === "self-reported" && r.secs === 600);
const hc = B.toHealthConnect(r), hk = B.toHealthKit(r), fh = B.toFHIR(r);
ok("Health Connect: a session with segments", hc.recordType === "ExerciseSessionRecord" && hc.segments[0].segmentType === "EXERCISE_SEGMENT_TYPE_SQUAT" && hc.segments[0].repetitions === 15 && hc.clientRecordId === "fake-1");
ok("HealthKit: a workout marked as entered by the person", hk.workoutActivityType === "functionalStrengthTraining" && hk.duration === 600 && hk.metadata.HKWasUserEntered === true);
ok("FHIR: LOINC-coded observations, ten minutes, and no name unless given", fh.entry.length === 2 && fh.entry[1].resource.code.coding[0].code === "55411-3" && fh.entry[1].resource.valueQuantity.value === 10 && !fh.entry[0].resource.subject && B.toFHIR(r, "Patient/fake").entry[0].resource.subject.reference === "Patient/fake");
const st = B.state([r, B.record({ id: "2", start: now - 2 * 864e5, end: now - 2 * 864e5 + 6e5, secs: 600, moves: [{ id: "row", reps: 8, secs: 40 }] }), B.record({ id: "3", start: now - 9 * 864e5, end: now - 9 * 864e5, moves: [{ id: "row" }] })], now + 1e6);
ok("the state of the body: strength days this week and each muscle's last work", st.days === 2 && st.last.thighs === now && st.last.back === now - 2 * 864e5 && B.state(null, now).days === 0);
ok("no screen, no network, no storage in the engine", !/document|fetch\(|localStorage|XMLHttp/.test(src.replace(/\/\*[\s\S]*?\*\//, "")));
ok("it says it is not a medical device", /What it is NOT: a medical device/.test(src));
console.log("test_body_engine: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
