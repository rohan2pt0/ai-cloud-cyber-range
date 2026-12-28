// test_reading_sign (threats ib-i3, bm-i3: a phone or mailbox set up by somebody else): while bank messages are read, every screen says so, with one tap
// to stop; with nothing read there is no such line; and Ask teaches about money, tax and law, it never names a product. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function app(set) {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example.net/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
    for (const k in set) w.localStorage.setItem(k, JSON.stringify(set[k])); w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("off")); } }).window;
  await sleep(900); w.renderAll(); return w;
}
(async () => {
  const sign = w => w.document.getElementById("gmReading");
  let w = await app({}); ok("nothing is read: no line", !sign(w)); w.close();
  w = await app({ gm_sms_done: Date.now() - 864e5 });
  for (const t of ["today", "ops", "life"]) { w.goTab(t); ok("it shows on " + t, sign(w) && /bank SMS are being read on this device/.test(sign(w).textContent), t); }
  w.gmFoldFine && w.gmFoldFine(w.document.getElementById("sections")); ok("and no fold can hide it", !sign(w).closest("details,[hidden]"));
  w.localStorage.setItem("gm_sms_inbox", JSON.stringify([{ t: "Rs 500 debited from a/c XX12 at SHOP", at: Date.now() }]));
  sign(w).querySelector("button").click(); await sleep(30);
  ok("one tap stops it, and what waited is thrown away unread", !sign(w) && w.localStorage.getItem("gm_sms_inbox") === "[]");
  w.localStorage.setItem("gm_sms_inbox", JSON.stringify([{ t: "Rs 700 debited from a/c XX12 at SHOP", at: Date.now() + 5 }]));
  ok("what still arrives is never read", w.gmInboxDrain() === 0 && w.localStorage.getItem("gm_sms_inbox") === "[]" && !/700/.test(w.localStorage.getItem("gm_spend") || ""));
  ok("it can be started again, where money is", /Read my bank SMS again/.test(w.gmMailLineHTML())); w.gmReadingStart(); ok("and then it says so again", !!sign(w)); w.close();
  const roles = [...html.matchAll(/\{ k: "(finance|insurance|tax|legal|realestate|estate|eldercare)", n: "[^"]*", role: "([^"]*)"/g)].map(m => m[2]);
  ok("the money and law voices are guides", roles.length >= 7 && roles.every(r => /guide/.test(r)), roles); ok("and are told to name no product", /name no specific security, fund, policy/.test(html));
  console.log("test_reading_sign: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
