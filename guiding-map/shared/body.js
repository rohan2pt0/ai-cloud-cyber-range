/* SecuRAX shared body engine (owner 2026-12-26: "rails for Apple Health, fitness apps and XR ... do not assume ... no harm to a human being").
   ONE place that knows about the moving body, for every app: what each move needs and loads, who should not do it, what to check before,
   when to stop, and how to say what was done in the words other systems use. Pure functions and data: no screen, no network, no storage,
   so any app, a watch, a headset or a later digital twin can use the same rules. The workout coach is its first user.

   What it is: general wellness guidance from published sources. What it is NOT: a medical device. It never diagnoses, treats or clears anyone;
   anyone with a sign or a condition is sent to a doctor. Medical-grade claims need clinical validation and, in India, the Medical Devices
   Rules 2017 (CDSCO software guidance of July 2026: the intended use decides). Keep every new rule on this side of that line.

   Three cases, always: every plan and estimate has a worst, an average and a best case (CASES), and the app starts from the careful one.
   A number without a source does not go in. Sources: governance/immersive.json. Held by tests/test_body_engine.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXBody) return;
  var B = window.SXBody = { schema: "securax.body.session/1" };

  // Each move: what must be there, where it is done, what it loads, and its name in other systems.
  // bones: the humanoid names of VRM 1.0 (a glTF standard), so one motion can drive any avatar.
  B.MOVES = {
    pushup: { name: "Push-ups", needs: ["mat"], place: "floor", facing: "down", muscles: ["chest", "triceps", "shoulders"], bones: ["leftUpperArm", "leftLowerArm", "rightUpperArm", "rightLowerArm"], healthConnect: "EXERCISE_SEGMENT_TYPE_OTHER_WORKOUT" },
    row: { name: "Band rows", needs: ["mat", "band"], place: "floor", facing: "up", muscles: ["back", "biceps"], bones: ["leftUpperArm", "leftLowerArm", "rightUpperArm", "rightLowerArm"], healthConnect: "EXERCISE_SEGMENT_TYPE_OTHER_WORKOUT" },
    squat: { name: "Squats", needs: [], place: "standing", facing: "up", muscles: ["thighs", "seat"], bones: ["hips", "leftUpperLeg", "leftLowerLeg", "rightUpperLeg", "rightLowerLeg"], healthConnect: "EXERCISE_SEGMENT_TYPE_SQUAT" },
    press: { name: "Band press", needs: ["band"], place: "standing", facing: "up", muscles: ["chest", "triceps", "shoulders"], bones: ["leftUpperArm", "leftLowerArm", "rightUpperArm", "rightLowerArm"], healthConnect: "EXERCISE_SEGMENT_TYPE_OTHER_WORKOUT" },
    plank: { name: "Plank", needs: ["mat"], place: "floor", facing: "down", muscles: ["stomach"], bones: ["spine", "chest", "hips"], healthConnect: "EXERCISE_SEGMENT_TYPE_PLANK" }
  };

  // ── Before the first workout, and again every 90 days. Our own words; the logic follows the ACSM pre-exercise screening
  //    (active now? a known heart, kidney or metabolic condition? any sign?). Signs always win. ──
  B.ASK = [
    { id: "signs", t: "Chest pain, fainting, dizzy spells or unusual breathlessness" },
    { id: "heart", t: "A heart or kidney condition, diabetes, or high blood pressure" },
    { id: "joint", t: "A recent injury or operation, or bones that break easily" },
    { id: "pregnant", t: "Pregnant, or gave birth in the last three months" },
    { id: "idle", t: "Not active at the moment" }
  ];
  B.VALID_DAYS = 90;
  // go: "stop" (see a doctor first), "ask" (only after a doctor agrees), "yes". gentle: the careful plan. avoid: moves left out.
  B.screen = function (ids) {
    var has = function (x) { return (ids || []).indexOf(x) >= 0; }, r = { go: "yes", gentle: false, avoid: [] };
    if (has("signs")) return { go: "stop", gentle: true, avoid: Object.keys(B.MOVES), why: "These can be signs from the heart. See a doctor before you exercise." };
    if (has("heart") || has("joint") || has("pregnant")) { r.go = "ask"; r.why = "Exercise is often good for you here, but ask your doctor first, and ask which moves to leave out."; }
    if (r.go === "ask" || has("idle")) r.gentle = true;
    if (has("pregnant")) r.avoid = Object.keys(B.MOVES).filter(function (k) { return B.MOVES[k].facing === "down"; });
    return r;
  };
  B.screenOld = function (saved, now) { return !saved || !saved.at || !(now - saved.at < B.VALID_DAYS * 864e5) || saved.at > now + 864e5; };

  // ── Before EVERY workout: said by the person, never assumed and never remembered. must: nothing starts without it. ──
  B.READY = [
    { id: "well", must: true, t: "I feel well today", d: "No fever, chest pain or dizziness" },
    { id: "space", must: true, t: "The floor is dry and clear", d: "An arm\u2019s length all round. No loose rug" },
    { id: "mat", t: "My exercise mat is down", d: "It does not slip. Needed for every floor move" },
    { id: "band", t: "I checked my band", d: "No cuts or thin spots. The anchor is firm. Keep it below your eyes. Not if you react to latex" }
  ];
  // What may be done with what is there: a floor move without a mat is left out, never allowed "just this once". Pure.
  B.allowed = function (have, avoid) {
    var ok = {}; (have || []).forEach(function (x) { ok[x] = 1; });
    if (!B.READY.every(function (r) { return !r.must || ok[r.id]; })) return [];
    return Object.keys(B.MOVES).filter(function (k) { return (avoid || []).indexOf(k) < 0 && B.MOVES[k].needs.every(function (n) { return ok[n]; }); });
  };

  // ── When to stop, and whom to call. Where the number is not certain, none is shown: a wrong one costs time. ──
  B.STOP = "Stop and sit down. Chest pain or tightness, pain in an arm or the jaw, fainting, or breath that does not settle: call for help now. Do not wait and do not drive yourself.";
  B.emergency = function (tz, india) {
    tz = String(tz || ""); if (india || /^Asia\/(Kolkata|Calcutta)$/.test(tz) || /^Europe\//.test(tz)) return "112";
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Toronto|Vancouver|Edmonton|Winnipeg|Halifax)$/.test(tz)) return "911";
    if (/^Australia\//.test(tz)) return "000"; return tz === "Pacific/Auckland" ? "111" : "";
  };

  // ── Three cases. reps: added to the usual count; rest: seconds added; met: energy cost, from the 2024 Compendium of Physical Activities
  //    (02056 body-weight work 3.0, 02054 several exercises 3.5, 02055 circuit 5.8). ──
  B.CASES = { worst: { reps: -4, rest: 15, met: 3.0 }, average: { reps: 0, rest: 0, met: 3.5 }, best: { reps: 4, rest: 0, met: 5.8 } };
  // The careful case until three workouts are behind you, whatever the person feels: soreness arrives a day late.
  B.pick = function (done, gentle) { return gentle || (+done || 0) < 3 ? "worst" : "average"; };
  B.energy = function (secs, kg) { if (!(kg > 20 && kg < 350) || !(secs > 0)) return null; var o = {}; Object.keys(B.CASES).forEach(function (c) { o[c] = Math.round(B.CASES[c].met * kg * secs / 3600); }); return o; };

  // ── What was done, in our own neutral record, and in the words of other systems. Saved from the first day, so a link made later has a past. ──
  B.record = function (o) {
    return { schema: B.schema, id: String(o.id || ""), start: new Date(o.start).toISOString(), end: new Date(o.end).toISOString(), secs: Math.round(o.secs || 0), feel: o.feel === undefined ? null : o.feel,
      moves: (o.moves || []).map(function (m) { return { id: m.id, reps: m.reps || 0, secs: Math.round(m.secs || 0) }; }), source: "self-reported" };
  };
  // Android Health Connect: an ExerciseSessionRecord with its segments
  B.toHealthConnect = function (r) { return { recordType: "ExerciseSessionRecord", exerciseType: "EXERCISE_TYPE_STRENGTH_TRAINING", startTime: r.start, endTime: r.end, title: "Follow along", clientRecordId: r.id, segments: r.moves.map(function (m) { return { segmentType: (B.MOVES[m.id] || {}).healthConnect || "EXERCISE_SEGMENT_TYPE_OTHER_WORKOUT", repetitions: m.reps, seconds: m.secs }; }) }; };
  // Apple HealthKit: an HKWorkout. The body works against its own weight and a band: Apple's word for that is functional strength training.
  B.toHealthKit = function (r) { return { type: "HKWorkout", workoutActivityType: "functionalStrengthTraining", startDate: r.start, endDate: r.end, duration: r.secs, metadata: { HKExternalUUID: r.id, HKWasUserEntered: true } }; };
  // Hospitals and clinics: HL7 FHIR R4 Observations with LOINC codes (exercise activity, exercise duration), as in the Physical Activity guide
  B.toFHIR = function (r, subject) {
    var ob = function (code, display, value) { var x = { resourceType: "Observation", status: "final", category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: "activity" }] }], code: { coding: [{ system: "http://loinc.org", code: code, display: display }] }, effectivePeriod: { start: r.start, end: r.end } }; if (subject) x.subject = { reference: subject }; Object.keys(value).forEach(function (k) { x[k] = value[k]; }); return { resource: x }; };
    return { resourceType: "Bundle", type: "collection", entry: [ob("73985-4", "Exercise activity", { valueCodeableConcept: { text: "Strength training" } }), ob("55411-3", "Exercise duration", { valueQuantity: { value: Math.round(r.secs / 6) / 10, unit: "min", system: "http://unitsofmeasure.org", code: "min" } })] };
  };
  // The seed of a digital twin: what the record says about this body now. Strength days in the last seven, and each muscle's last work.
  B.state = function (log, now) {
    var days = {}, last = {}; (log || []).forEach(function (r) { var t = +new Date(r.start); if (!(t <= now) || !(r.moves || []).length) return; if (now - t < 7 * 864e5) days[new Date(t).toDateString()] = 1; r.moves.forEach(function (m) { ((B.MOVES[m.id] || {}).muscles || []).forEach(function (u) { last[u] = Math.max(last[u] || 0, t); }); }); });
    return { days: Object.keys(days).length, aim: 2, last: last };
  };
})();
