// test217: tap to complete. In any text field, what is typed so far is completed in one tap from what that same field held
// before, then from words already in the person's data; a secret field (a PIN, a password, a card, an account, a long run of
// digits) is never learned from and never offered; a damaged store does not crash; nothing under two characters.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.localStorage.setItem("gm_inbox", JSON.stringify([{ id: "fakeA", t: "Pay the electricity bill", kind: "note", created: Date.now() }])); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    const field = (id, extra) => { const i = d.createElement("input"); i.type = "text"; i.id = id; Object.assign(i, extra || {}); d.body.appendChild(i); return i; };
    const type = (el, v) => { el.focus(); el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); };
    // 1. learned from the same field
    const g = field("fakeGoalTitle");
    g.focus(); g.value = "Emergency fund"; g.dispatchEvent(new w.Event("change", { bubbles: true })); g.blur();
    g.value = ""; type(g, "eme");
    const bar = d.getElementById("gmComplete");
    const chips = bar ? [...bar.querySelectorAll(".sx-ac-chip")] : [];
    ok("typing eme offers the value this field held before", chips.length >= 1 && chips[0].textContent === "Emergency fund", chips.map(c => c.textContent).join(" | "));
    ok("each chip is a finger-sized button", chips.every(c => c.tagName === "BUTTON"));
    chips[0] && chips[0].click();
    ok("one tap fills the field", g.value === "Emergency fund", g.value);
    // 2. from the person's own data: the last word completes from a word they already use
    const n = field("fakeOther");
    type(n, "pay the ele");
    const c2 = d.getElementById("gmComplete") ? [...d.querySelectorAll("#gmComplete .sx-ac-chip")].map(c => c.textContent) : [];
    ok("a word already in their notes completes the last word", c2.indexOf("pay the electricity") >= 0 || c2.indexOf("Pay the electricity bill") >= 0, c2.join(" | "));
    // 3. under two characters, nothing
    type(n, "p");
    ok("one character offers nothing", w.gmCompleteFor(n, "p").length === 0);
    // 4. a secret field never learns and never offers
    const pin = field("fakePin", { name: "pin" });
    pin.focus(); pin.value = "Emergency fund"; pin.dispatchEvent(new w.Event("change", { bubbles: true }));
    ok("a PIN field offers nothing", w.gmCompleteFor(pin, "eme").length === 0);
    const st = JSON.parse(w.localStorage.getItem("gm_complete") || "{}");
    ok("a PIN field learns nothing", !Object.keys(st).some(k => /pin/i.test(k)) && !JSON.stringify(st).includes('"fakePin"'), Object.keys(st).join(","));
    const pw = field("fakePw"); pw.type = "password";
    ok("a password field offers nothing", w.gmCompleteFor(pw, "eme").length === 0);
    const digits = field("fakeDigits"); digits.value = "4111 2222 3333";
    ok("a long run of digits is treated as secret", w.gmCompleteFor(digits, "41").length === 0);
    const kr = field("fakeKr", { placeholder: "Key result" });
    kr.focus(); kr.value = "Emergency fund"; kr.dispatchEvent(new w.Event("change", { bubbles: true }));
    ok("a key result field is not mistaken for a secret", w.gmCompleteFor(kr, "eme").length >= 1);
    // 5. a damaged store does not crash
    w.localStorage.setItem("gm_complete", "{not json");
    let threw = false; try { w.gmCompleteFor(g, "eme"); type(g, "em"); } catch (x) { threw = true; }
    ok("a damaged gm_complete does not crash", !threw);
    w.localStorage.setItem("gm_complete", JSON.stringify({ fakeGoalTitle: [1, "x", null, ["Ok value", 2, 1]] }));
    ok("wrong-typed entries are skipped", JSON.stringify(w.gmCompleteFor(g, "ok")) === '["Ok value"]', JSON.stringify(w.gmCompleteFor(g, "ok")));
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test217 tap to complete: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
