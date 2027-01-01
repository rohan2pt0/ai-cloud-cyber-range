// A TV has a large picture and a small engine (owner 2027-01-01: "The news and all 3D items like earth is too much slow on TV"). Everything drawn in 3D there starts light, and gives up dots before it gives up movement.
const fs = require("fs"), os = require("os"), path = require("path"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
(async () => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "tv-")); fs.writeFileSync(path.join(t, "core.mjs"), rd("wall/core.js")); const { pacer } = await import("file://" + path.join(t, "core.mjs")); fs.rmSync(t, { recursive: true });
  const run = (p, gap, ms) => { let n = 0; for (let s = 0; s < ms; s += gap) if (p.tell(gap)) n++; return n; };
  let p = pacer(0.72, 0.4); ok("a screen that keeps up keeps its sharpness", run(p, 33, 20000) === 0 && p.q === 0.72);
  p = pacer(0.72, 0.4); run(p, 120, 2000); ok("one that is late is lighter within two seconds", p.q < 0.6, p.q); run(p, 400, 20000); ok("and never below its floor", p.q === 0.4, p.q);
  const q = p.q; run(p, 16, 20000); ok("it never swings back and forth", p.q === q); p = pacer(0.72, 0.4); ok("a pause is not lateness", !p.tell(5000) && !p.tell(0) && !p.tell(NaN) && p.q === 0.72);
  global.window = {}; Object.defineProperty(global, "navigator", { value: { userAgent: "Mozilla/5.0 (SMART-TV; LINUX; Tizen 10.0) AppleWebKit/537.36 TV Safari/537.36", hardwareConcurrency: 8, deviceMemory: 8 }, configurable: true }); global.innerWidth = 1920; global.innerHeight = 1080;
  new Function("window", "self", "globalThis", rd("shared/immersive.js")).call(window, window, window, window); const I = window.SXImmersive || global.SXImmersive;
  ok("a TV gets the light model, whatever it says of itself", I.tier(I.device()) === "lite", JSON.stringify(I.device())); ok("a strong phone still gets the sharp one", I.tier({ mem: 8, cores: 8, px: 1080 }) === "hi");
  for (const ua of ["Mozilla/5.0 (Linux; Android 14; CPH2411) Chrome/130", "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)", "Mozilla/5.0 (Windows NT 10.0)"]) ok("not taken for a TV: " + ua.slice(12, 40), !I.TV.test(ua));
  const wall = rd("wall/wall.js"), day = rd("wall/morning.js"), globe = rd("../tools/globe/globe.js");
  ok("the earth on a TV is the light one", /lite: tv \|\|/.test(wall) && !/lite: !tv/.test(wall)); ok("it steps back while a person speaks", /G\.busy\(/.test(wall) && /busy\(/.test(globe)); ok("the person is drawn small and laid large there, and keeps up", /tv \? pacer\(/.test(day) && /pace\.tell\(gap\)/.test(day));
  ok("the trainer gives up dots there, and never stops", /if \(live && onTv\) \{[^\n]*view3\.sharp\(/.test(rd("ops.js"))); ok("and the heart is light there", /SMART-TV[^\n]*0\.66/.test(rd("living/heart.js")));
  console.log("test_tv_keeps_up: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
