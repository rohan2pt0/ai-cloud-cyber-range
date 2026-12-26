// test_immersive: the shared immersive engine (shared/immersive.js, owner 2026-12-26). It picks the viewer a phone already has, names only a public
// model file, gives any 3D scene the coach's own moment, and answers no quietly where there is nothing.
const fs = require("fs"), path = require("path"), vm = require("vm");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "shared", "immersive.js"), "utf8"), w = {}, nav = { userAgent: "" };
vm.runInNewContext(src, { window: w, document: { createElement: () => ({}) }, navigator: nav, Promise }); const I = w.SXImmersive, doc = yes => ({ createElement: () => ({ relList: { supports: x => yes && x === "ar" } }) });
(async () => {
  ok("an iPhone opens its own viewer", I.ar(doc(true)) === "quicklook");
  ok("a browser with no room view gets no button", I.ar(doc(false)) === "" && I.ar({ createElement: () => ({}) }) === "");
  ok("Apple's link: the public file, life size, not to be scaled", I.arLink("https://x.test/app/moves/3d/a") === "https://x.test/app/moves/3d/a.usdz#allowsContentScaling=0");
  ok("Google's Scene Viewer is not used: the Google app closes it as it opens (2026)", !/scene-viewer|intent:\/\//.test(src));
  ok("the page's own query never travels with it", /location\.origin \+ location\.pathname/.test(src) && !/location\.href/.test(src));
  for (const id of Object.keys(I.MODELS)) for (const e of I.NO_USDZ.includes(id) ? [".glb"] : [".glb", ".usdz"]) ok(id + e + " is there", fs.existsSync(path.join(__dirname, "..", I.MODELS[id] + e)));
  const f = u => I.frame({ id: "squat", u, k: "work", cue: "Stand up", big: "3", of: "of 15", tip: "t" });
  ok("a scene follows the coach's clock: start, middle, end", f(0).time === 0 && Math.abs(f(0.5).time - 1.5) < 0.01 && Math.abs(f(1).time - 3) < 0.01, [f(0), f(0.5), f(1)]);
  ok("with the same words and count", f(1).words === "Stand up" && f(1).count === "3" && f(1).model.endsWith("athlete-squat.glb"));
  let steps = []; for (let i = 0; i <= 60; i++) { const x = i / 60, u = x * x * (3 - 2 * x); steps.push(f(u).time); } const d = steps.slice(1).map((v, i) => v - steps[i]);
  ok("sixty frames of one squat are sixty even steps, so he never stutters", Math.max(...d) - Math.min(...d) < 0.0005, [Math.min(...d), Math.max(...d)]);
  const act = I.frame({ id: "squat", u: 0, k: "warm", act: "march", amp: 0.5 }); ok("a march or a shoulder roll travels with the moment", act.act === "march" && act.amp === 0.5 && f(0).act === "");
  ok("where 3D cannot run there is no stage, and no error", I.can3D() === false && (await I.stage({}, "std")) === null);
  let last = -1, up = true; for (let u = 0; u <= 1; u += 0.05) { const t = f(u).time; up = up && t >= last; last = t; } ok("and never runs backwards on the way", up);
  ok("a move with no model gives nothing", I.frame({ id: "none", u: 0 }) === null);
  const none = await I.xr(); ok("no headset: a quiet no", none.vr === false && none.ar === false);
  nav.xr = { isSessionSupported: m => m === "immersive-vr" ? Promise.resolve(true) : Promise.reject(new Error("blocked")) }; const x = await I.xr(); ok("a headset: yes, and a refusal is only a no", x.vr === true && x.ar === false);
  let asked = null; nav.xr = { isSessionSupported: m => Promise.resolve(m === "immersive-ar"), requestSession: (m, o) => { asked = [m, o]; return Promise.resolve({}); } }; const D0 = doc(false); w.D0 = D0;
  await I.askRoom(); ok("Android with a room view: the app's own", I.ar(D0) === "webxr");
  await I.openRoom("root"); ok("it asks only to find the floor and to keep our buttons on top, never for the camera's picture", asked[0] === "immersive-ar" && asked[1].requiredFeatures.join() === "hit-test" && asked[1].optionalFeatures.join() === "dom-overlay" && asked[1].domOverlay.root === "root");
  const snd = I.sound("off", true); snd.play("up", 1); snd.say("x"); snd.hush(); snd.end(); ok("silent sound does nothing and never throws", snd.mode === "off");
  console.log("test_immersive: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
