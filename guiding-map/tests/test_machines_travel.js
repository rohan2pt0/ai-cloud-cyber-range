// A machine one device knows, every synced device knows (owner 2026-12-27: "a live node must be added automatically"). The two lists are
// joined, never swapped; only a private-network address comes in this way; a machine removed here stays removed; health notes stay here.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(x) { x.scrollTo = () => {}; x.alert = () => {}; x.fetch = () => Promise.reject(new Error("offline")); } }).window;
const m = (n, net) => ({ name: n, url: `https://${n}.${net || "tail0000"}.ts.net/`, role: "primary" }), LIST = "securax-door-v1";
const set = (v) => w.localStorage.setItem(LIST, JSON.stringify(v)), names = () => (JSON.parse(w.localStorage.getItem(LIST)) || []).map(x => x.name).join();
setTimeout(() => {
  try {
    w.localStorage.removeItem(LIST);
    ok("a new phone learns the server with nothing tapped", w.gmDoorJoin(JSON.stringify([m("server-1")])) && names() === "server-1", names());
    ok("the same list again changes nothing, so two devices settle", w.gmDoorJoin(JSON.stringify([m("server-1")])) === false);
    set([m("laptop")]);
    ok("both sides' machines are kept", w.gmDoorJoin(JSON.stringify([m("server-1")])) && names() === "laptop,server-1", names());
    ok("a machine only this device knows is told to the others", w.gmDoorJoin("[]") === true);
    set([]); w.localStorage.setItem("securax-door-off-v1", JSON.stringify([m("old").url]));
    ok("one removed here stays removed", w.gmDoorJoin(JSON.stringify([m("old")])) === false && names() === "");
    const bad = ["http://a.tail0000.ts.net/", "https://evil.example/", "https://user" + String.fromCharCode(64) + "a.tail0000.ts.net/", "https://a.tail0000.ts.net.evil.example/", "javascript:alert(1)", 7, null];
    ok("nothing but a private-network address comes in", w.gmDoorJoin(JSON.stringify(bad.map(url => ({ name: "x", url })).concat([null, 3]))) === false && names() === "");
    ok("broken text does no harm", w.gmDoorJoin("{not json") === false && w.gmDoorJoin(undefined) === false);
    w.gmDoorJoin(JSON.stringify([{ name: "<b>s", url: m("s").url }])); ok("a name arrives as plain words", names() === "bs", names());
    set([]); w.gmDoorJoin(JSON.stringify(Array.from({ length: 30 }, (_, i) => m("n" + i)))); ok("at most eight", JSON.parse(w.localStorage.getItem(LIST)).length === 8);
    ok("what this device saw and removed stays on it", ["securax-door-off-v1", "securax-door-seen-v1", "securax-last-health-v1"].every(w.gmStaysHere) && !w.gmStaysHere(LIST));
  } catch (x) { ok("ran", false, x.message); }
  console.log("test_machines_travel " + P + "/" + (P + F)); e.forEach(x => console.log("  FAIL " + x)); process.exit(F ? 1 : 0);
}, 1500);
