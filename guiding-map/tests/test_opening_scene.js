// test_opening_scene (owner 2026-12-24: the first seconds showed a still logo): the scene paints before the app exists, lets the
// sun rise once a day and adds no wait after that, lights a point for each small thing done today, tells nothing when the app is locked, and always leaves.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const from = html.indexOf("<style>#gmOpen"), scene = html.slice(from, html.indexOf("</script>", from) + 9);
const day = (h) => new Date(2026, 11, 25, h, 5).getTime();
function open(o) {   // the scene alone, as it is before the app has started
  return new JSDOM('<!doctype html><html class="gm-booting"><head>' + scene + "</head><body></body></html>", { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const R = w.Date, t = day(o.h || 10); let left = o.left || 0;
      w.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } };
      if (o.done) w.localStorage.setItem("sovS", JSON.stringify({ daily: { "2026-12-25": o.done, "2026-12-24": ["ex", "mf", "fm"] } }));
      if (o.raw) w.localStorage.setItem("sovS", o.raw);
      if (o.seen) w.localStorage.setItem("gm_open_day", JSON.stringify(o.seen));
      if (o.calm) w.matchMedia = () => ({ matches: true });
      if (o.lock) w.localStorage.setItem("gm_lock", JSON.stringify(o.lock));
    } }).window;
}
const el = (w) => w.document.getElementById("gmOpen"), lit = (w) => w.document.querySelectorAll("#gmOpen .lamp.on").length;
const until = (f, then, n) => { if (f() || (n || 0) > 200) return then(); setTimeout(() => until(f, then, (n || 0) + 1), 50); };
ok("it is small enough to paint at once", scene.length < 61000, scene.length);
ok("it comes before the app's own styles and code", from > 0 && from < 30000, from);
ok("it names no person and fetches only its own picture", !/fetch\(|https?:|sovP|url\((?!data:image\/webp|first-light\.webp)/.test(scene));
ok("only transform and opacity move, so it is smooth while the app loads", !/@keyframes[^}]*\{[^}]*(width|height|top|left|dashoffset|filter)/.test(scene));
ok("it is still for a person who asks for less motion", /prefers-reduced-motion:reduce\)\{#gmOpen/.test(scene));
ok("it starts from the icon's own picture, which flies to the sun of the full view", !!el(open({})).querySelector("img.orb + .v .dawn") && /px$/.test(el(open({})).style.getPropertyValue("--x")));
ok("no point is lit before anything is done", lit(open({})) === 0);
ok("a point for each small thing done today, other habits not counted", lit(open({ done: ["ex", "fm", "read"] })) === 2);
ok("a locked app shows no point lit", lit(open({ done: ["ex", "mf", "fm"], lock: { v: 1 } })) === 0);
ok("a lock that is off does not hide them", lit(open({ done: ["ex"], lock: { off: true } })) === 1);
ok("damaged saved data still opens", !!el(open({ raw: "{not json" })));
ok("the home-screen colour and the first frame are the same", JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.json"), "utf8")).background_color === "#05070e" && /background:#05070e/.test(scene));
const ready = (w) => { const n = w.document.createElement("div"); n.id = "gmNav"; w.document.body.appendChild(n); w.document.documentElement.classList.remove("gm-booting"); };
const first = open({}), stale = open({ seen: "2026-12-24" });
ok("the first open of a day plays the sunrise, and the day is remembered", !el(first).classList.contains("again") && JSON.parse(first.localStorage.getItem("gm_open_day")) === "2026-12-25");
ok("yesterday's does not count", !el(stale).classList.contains("again"));
ok("a later open that day has the sun up from the first frame", el(open({ seen: "2026-12-25" })).classList.contains("again") && /\.again \.orb\{animation:none\}#gmOpen\.again \.v[^{]*\{animation:gmoIn \.22s/.test(scene));
ok("less motion: the sun is simply up", el(open({ calm: true })).classList.contains("again"));
ready(first);
const w = open({ seen: "2026-12-25" }), tap = open({});
tap.document.getElementById("gmOpen").click();
ok("a tap lets the person in", el(tap).classList.contains("out"));
setTimeout(() => {
  ok("it waits while the first screen is not ready", !!el(w) && !el(w).classList.contains("out"));
  ok("the first open waits for the sun even when the app is ready", !!el(first) && !el(first).classList.contains("out"));
  el(first).querySelector(".name").dispatchEvent(new first.Event("animationend"));
  ready(w);
  until(() => !el(w), () => {
    ok("a later open leaves as soon as the first screen is ready", !el(w));
    until(() => !el(first), () => ok("the first open leaves once the sun is up", !el(first)));
    const stuck = open({});   // the app never starts: the scene must not hide the boot guard's own message
    until(() => !el(stuck), () => { ok("it always leaves, even when the app cannot start", !el(stuck));
      console.log("test_opening_scene: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0); });
  });
}, 400);
