// test247: the Command Center wears the shared look (owner 2026-12-02, hub-revamp, slice 1 of 6).
// `node build.js` writes the one sxLux block into hub.html between the sx-lux markers, so the hub
// gets the shared sans and tokens; the hub header carries the shared aura layer; and the hub's own
// <style> no longer redefines body's font-family, so it inherits the shared sans.
const fs = require("fs"), path = require("path"), cp = require("child_process");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, "..");
// Build twice: the second run must replace the block, never duplicate it.
const run = () => cp.execFileSync(process.execPath, ["build.js"], { cwd: root, stdio: "pipe" });
run(); run();
const hub = fs.readFileSync(path.join(root, "hub.html"), "utf8");
const START = "<!-- sx-lux:start -->", END = "<!-- sx-lux:end -->";
ok("hub keeps exactly one sx-lux marker pair", hub.split(START).length === 2 && hub.split(END).length === 2,
  "start=" + hub.split(START).length + " end=" + hub.split(END).length);
const between = hub.slice(hub.indexOf(START) + START.length, hub.indexOf(END));
ok("the sxLux style block sits between the markers", /sxLux/.test(between) && /textContent/.test(between));
ok("re-running build.js does not duplicate the shared look", hub.split("sxLux").length === 2, "sxLux x" + (hub.split("sxLux").length - 1));
ok("the shared look runs as a script, never as bare text in the page", /^\s*<script>\s*\(function\(\)\{try\{var s=document\.createElement\('style'\);s\.id='sxLux'/.test(between) && /<\/script>\s*$/.test(between));
ok("the hub's aura is lit (data-aura on <html>)", /<html[^>]*\sdata-aura="calm"/.test(hub));
const head = hub.slice(hub.indexOf("<head>"), hub.indexOf("</head>"));
ok("the sx-lux block lives in <head>", head.includes(START) && head.includes(END));
const header = hub.slice(hub.indexOf("<header"), hub.indexOf("</header>"));
ok("the hub header carries the shared aura layer", /class="sx-aura-h"/.test(header));
const style = hub.slice(hub.indexOf("<style>"), hub.indexOf("</style>"));
const bodyRule = style.match(/(?:^|[}\s])body\{[^}]*\}/);
ok("the hub's own style never redefines body font-family", !!bodyRule && !/font-family|font\s*:/.test(bodyRule[0]),
  bodyRule ? bodyRule[0].trim() : "body rule not found");
console.log("test247 Command Center shared look: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
process.exit(F ? 1 : 0);
