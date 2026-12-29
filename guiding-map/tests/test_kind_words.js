// Kind when something goes wrong (principle kind-in-trouble, owner 2026-12-29): a person never meets the machine's own words, and hears what is safe.
const fs = require("fs"), path = require("path"), vm = require("vm");
let P = 0, F = 0; const bad = []; const ok = (n, c, d) => { c ? P++ : (F++, bad.push(n + (d === undefined ? "" : " :: " + d))); };
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
const src = ops.slice(ops.indexOf("window.gmWhy = function"), ops.indexOf("\n};", ops.indexOf("window.gmWhy = function")) + 3);
const w = {}; vm.runInNewContext(src, { window: w, navigator: { onLine: true } });
const err = (name, message) => ({ name, message });
const raw = [["the connection", err("TypeError", "Failed to fetch")], ["the connection", err("TypeError", "Load failed")], ["complete", err("SyntaxError", "Unexpected token '<', \"<!DOCTYPE\"... is not valid JSON")],
  ["said no", err("NotAllowedError", "The request is not allowed by the user agent")], ["no room", err("QuotaExceededError", "exceeded the quota")], ["sign in", err("Error", "HTTP 401")],
  ["not there", err("Error", "HTTP 404")], ["busy or asleep", err("Error", "HTTP 503")], ["not as expected", err("TypeError", "Cannot read properties of undefined (reading 'x')")], ["not as expected", null]];
raw.forEach(([want, e]) => { const s = w.gmWhy(e); ok("plain words for " + (e && e.message), s.includes(want) && !/HTTP|JSON|undefined|token|\d{3}/.test(s), s); });
ok("a reason this app wrote itself passes as it is", w.gmWhy(new Error("this link is for another device.")) === "this link is for another device");
const off = {}; vm.runInNewContext(src, { window: off, navigator: { onLine: false } }); ok("with no connection, it says so whatever the machine said", off.gmWhy(err("Error", "x")).includes("connection"));
const said = ops.split("\n").filter(l => /(alert|gmToast|textContent = )\(?"[^\n]*\+ \(?e(rr)?(\.message| && e(rr)?\.message)/.test(l) && !/^\s*(\/\/|\*)/.test(l));
ok("no message ends in the machine's own words", said.length === 0, said.map(l => l.trim().slice(0, 140)).join(" | "));
const uses = ops.match(/"[^"\n]*" \+ (window\.)?gmWhy\(e\) \+ "[^"]*"/g) || [];
ok("each says what is safe or what to do", uses.length >= 15 && uses.every(u => /safe|changed|as it was|as they were|untouched|unchanged|without them|too|again|written/i.test(u)), uses.length + " " + uses.filter(u => !/safe|changed|as it was|as they were|untouched|unchanged|without them|too|again|written/i.test(u)).join(" | "));
bad.forEach(b => console.log("  ✗ " + b)); console.log("test_kind_words: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
