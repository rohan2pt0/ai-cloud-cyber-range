// test_muscle_card: a tap on a muscle says in plain words what it does and how hard it works, never a bare percentage, and never a number no study gave.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0; function ok(m, c, x) { if (c) pass++; else { fail++; console.log("FAIL " + m + (x !== undefined ? " :: " + String(x).slice(0, 300) : "")); } }
const b = fs.readFileSync(path.join(__dirname, "..", "moves/3d/figure.glb")), X = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12))).extras;
(async () => {
  const w = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html", beforeParse(w) { w.scrollTo = () => {}; w.fetch = async () => { throw new Error("offline"); }; } }).window; await new Promise((r) => setTimeout(r, 900));
  const M = Object.fromEntries(X.muscles.map((m) => [m.id, m])), say = (id, mv) => { const d = w.document.createElement("div"); d.innerHTML = w.gmMuscleHTML({ ...M[id], effort: X.effort[mv][id] }); return d; };
  const t = say("triceps_lat", "pushup").textContent; ok("the name, what it does, and the effort in words", /Triceps brachii, lateral head/.test(t) && /three quarters of its full strength/.test(t) && /Snarr/.test(t), t);
  ok("half is called half", /about half/.test(say("vast_lat", "squat").textContent)); ok("two fifths", /two fifths/.test(say("plank" && "rectus_abd", "plank").textContent));
  ok("no study, no number", /No study we trust/.test(say("glut_max", "squat").textContent) && !/about/.test(say("glut_max", "squat").querySelectorAll("p")[1].textContent)); ok("a muscle at rest says so", /rests/.test(say("biceps_long", "squat").textContent));
  let bare = 0, long = 0; for (const mv in X.effort) for (const m of X.muscles) { const d = say(m.id, mv); if (/%|\d\.\d/.test(d.textContent.replace(/4\.0/, "").replace(/0\.\d\d to 0\.\d\d|from 0\.\d+ to 0\.\d+|up to 0\.\d+/, "").replace(/Measured in[^]*/, ""))) bare++; if (d.querySelector("b").textContent.length > 48) long++; } ok("never a bare percentage", bare === 0, bare); ok("every name fits one line or two", long === 0, long);
  ok("the clinician's detail is one tap away, with the credit", /From/.test(t) && /Nerve/.test(t) && /BodyParts3D/.test(t) && say("lat", "row").querySelector("details:not([open])"));
  const hard = X.muscles.filter((m) => { const d = say(m.id, "squat"), p = d.querySelector("p").textContent; return /duct|flexes|extends|scapula|patella|humeral|femoral|lumbar|hyoid|tract/i.test(p) || (d.querySelector("details").textContent.includes("Action") !== (p.toLowerCase() !== m.action.toLowerCase() + ".")); }).map((m) => m.id);
  ok("the first words need no medical training, and the exact action is kept for those who have it", hard.length === 0, hard); ok("the thigh, in plain words", /Pulls the thigh in\./.test(say("add_long", "squat").textContent) && /adducts the hip/.test(say("add_long", "squat").querySelector("details").textContent));
  ok("nothing in it can be code", !/<img/.test(w.gmMuscleHTML({ name: "<img src=x>", action: "a" })));
  console.log("test_muscle_card: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
