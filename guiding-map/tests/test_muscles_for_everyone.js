// test_muscles_for_everyone (owner 2026-12-29: "less intimidating or eerie for a common man but very useful for the medical professionals"): the working
// muscles are shown on the same person in a training suit, with no warning because nothing in it can upset; a clinician finds muscles by nerve or by root.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0; function ok(m, c, x) { if (c) pass++; else { fail++; console.log("FAIL " + m + (x !== undefined ? " :: " + JSON.stringify(x).slice(0, 300) : "")); } }
const glb = (f) => { const b = fs.readFileSync(path.join(__dirname, "..", "moves/3d", f)); return JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12))); };
(async () => {
  const w = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html", beforeParse(w) { w.scrollTo = () => {}; w.fetch = async () => { throw new Error("offline"); }; } }).window; await new Promise((r) => setTimeout(r, 400));
  const M = glb("figure.glb").extras.muscles, n = (s) => w.gmNerveOf(s), map = w.gmNerveMap(M), get = (k) => (map.nerves.concat(map.roots).find((x) => x.k === k) || { ids: [] }).ids;
  ok("a range of roots is read whole, also across a border", n("tibial (L4-S1)").roots.join() === "L4,L5,S1" && n("medial pectoral (C8-T1)").roots.join() === "C8,T1", n("tibial (L4-S1)"));
  ok("two nerves in one line are two nerves", n("medial and lateral pectoral (C6-T1)").nerves.join() === "lateral pectoral,medial pectoral" && n("radial, posterior interosseous (C6-C8)").nerves.join() === "posterior interosseous,radial");
  ok("a name inside another name is not that nerve", !n("suprascapular (C5-C6)").nerves.includes("subscapular") && n("").nerves.length === 0 && n(null).roots.length === 0);
  ok("the femoral nerve finds the quadriceps", ["rectus_fem", "vast_lat", "vast_med", "vast_int"].every((k) => get("femoral").includes(k)), get("femoral"));
  ok("the axillary nerve finds the deltoid and teres minor, and nothing else", get("axillary").slice().sort().join() === "delt_ant,delt_mid,delt_post,teres_minor", get("axillary"));
  ok("root L4 lifts the foot, root S1 pushes it down", get("L4").includes("tib_ant") && get("S1").includes("gastroc_med") && !get("S1").includes("tib_ant"), [get("L4"), get("S1")]);
  ok("every muscle that has a nerve can be found by one", M.filter((m) => m.nerve).every((m) => { const x = n(m.nerve); return x.nerves.length + x.roots.length > 0; }), M.filter((m) => m.nerve && !(n(m.nerve).nerves.length + n(m.nerve).roots.length)).map((m) => m.nerve));
  const p = glb("person.glb"), at = p.meshes[0].primitives[0].attributes; ok("the person carries the drawing of his muscles with him, so nothing more is fetched", p.materials[0].occlusionTexture && p.images.length === 2 && at._PART !== undefined);
  const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"); ok("three to choose from, the ordinary person first", ops.includes('[["", "Person"], ["suit", "Muscles"], ["1", "Anatomy"]]'));
  ok("only the body without skin asks first", /if \(fg === "1"\) \{ if \(!pro\) notice\(\); \} else wear\(fg === "suit"\)/.test(ops)); ok("it says that no clinician has checked it yet", ops.includes("not yet reviewed by a clinician here"));
  console.log("test_muscles_for_everyone: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
