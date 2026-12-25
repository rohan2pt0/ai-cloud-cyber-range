// test_earned_moments (principle masterpiece, owner 2026-12-25): a sunrise when the daily three are done, a rainbow when a goal is reached: rare, silent,
// true to nature, never in the way.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "shared", "moment.js"), "utf8"), html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const page = (o) => { const w = new JSDOM('<!doctype html><html><body><div id="c"></div></body></html>', { runScripts: "outside-only", pretendToBeVisual: true, url: "http://localhost/" }).window;
  w.anims = []; w.Element.prototype.animate = function (k, t) { const a = { k, t }; w.anims.push(a); return a; }; w.matchMedia = () => ({ matches: !!(o && o.calm) }); w.eval(src); return w; };
const w = page(), M = w.SXMoment, c = w.document.getElementById("c");
ok("it is one shared piece, built into the Life OS and Vantage", /SXMoment/.test(html) && /window\.SXMoment = /.test(fs.readFileSync(path.join(__dirname, "..", "vantage", "index.html"), "utf8")));
ok("the sunrise plays inside the card", M.play("sunrise", c) === true && !!c.querySelector(".sx-moment"));
ok("it takes no touch and says nothing to a screen reader", /pointer-events: ?none/.test(c.querySelector(".sx-moment").style.cssText) && c.querySelector(".sx-moment").getAttribute("aria-hidden") === "true");
ok("only opacity and transform move", w.anims.length === 2 && w.anims.every((a) => a.k.every((f) => Object.keys(f).every((x) => ["opacity", "transform", "offset"].includes(x)))));
ok("it is short: under four seconds", w.anims.every((a) => a.t.duration <= 4000));
{ const s = w.anims[0].k.filter((f, i, all) => i && i < all.length - 1 && f.opacity === 1).map((f) => f.offset * w.anims[0].t.duration); ok("the light beats twice, 0.3 s apart at most a picture or two, like the hand", s.length === 2 && Math.abs(s[1] - s[0] - 300) < 40 && M.beat[0] + M.beat[1] === 300, s.join()); }
ok("two never play at once", M.play("rainbow") === false);
ok("an unknown kind does nothing", M.play("fireworks") === false);
{ const q = page({ calm: true }); ok("less motion: nothing is drawn, and it says so", q.SXMoment.play("sunrise", q.document.getElementById("c")) === false && !q.document.querySelector(".sx-moment")); }
ok("silent: no sound of any kind", !/Audio|\.mp3/.test(src));
{ const at = (rgb, from) => { const s = M.bow(), i = s.indexOf(rgb, from || 0); return +/ ([\d.]+)%/.exec(s.slice(s.indexOf(")", i)))[1] / 100 * 56; }, red = "232,84,72", violet = "122,92,214", s = M.bow();
  ok("a true rainbow: red outside at 42 degrees, violet inside at 40.5", Math.abs(at(red) - 42.4) < .2 && Math.abs(at(violet) - 40.5) < .2, at(red) + " " + at(violet));
  const r2 = at(red, s.indexOf(red) + 5), v2 = at(violet, s.indexOf(violet) + 5); ok("the second bow is wider, fainter and the other way round", r2 > 49 && v2 > r2 && v2 < 54.5, r2 + " " + v2); }
setTimeout(() => { ok("it leaves nothing behind", !c.querySelector(".sx-moment")); ok("once a day for each kind", M.play("sunrise", c) === false); ok("another kind may still come", M.play("rainbow") === true);
  // in the app: a goal reached in full, once, and nothing for what was reached before
  const plays = [], a = new JSDOM(html, { runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true, beforeParse(x) { x.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {} }); x.scrollTo = () => {}; x.fetch = () => Promise.reject(new Error("offline")); x.navigator.vibrate = () => true; } }).window;
  setTimeout(() => { a.SXMoment.play = (k) => { plays.push(k); return true; };
    a.eval('S.okrs=[{o:"Learn to swim",krs:[{t:"lengths",v:1}],at:1}];localStorage.removeItem("gm_goals_reached");renderAll()'); ok("a goal reached before this was built is not celebrated late", plays.length === 0, plays.join());
    a.eval('S.okrs.push({o:"Walk the coast",krs:[{t:"days",v:.5},{t:"km",v:1}],at:2});renderAll()'); ok("half a goal is not a rainbow", plays.length === 0);
    a.eval('S.okrs[1].krs[0].v=1;renderAll();renderAll()'); ok("a goal reached in full gets its rainbow, once", plays.filter((k) => k === "rainbow").length === 1, plays.join());
    console.log("test_earned_moments: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0); }, 1500);
}, 2500);
