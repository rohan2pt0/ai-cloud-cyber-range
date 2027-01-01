// test_exact_terms (2027-01-01, after the owner missed the lab names): a plain screen never loses the exact word a person needs. Each Playbook step keeps its terms one tap away, in every
// language as a bank writes them; what is true only in India is shown only there; the check-ups and the sheet that joins a second device read in the person's language. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, ".."), html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 500) : "")); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const boot = async (lang, p) => { const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://a.example/", virtualConsole: new VirtualConsole(), beforeParse(w) { const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("gm_lang", lang); put("sovP", Object.assign({ name: "Fake", pname: "Partner", dob: "1975-01-01", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, parents: true, kids: [{ name: "<i>Kid</i>", dob: "2018-03-01" }], example: false }, p));
  w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {}; } }).window; await wait(900); return w; };
const show = async (w, t) => { w.goTab(t); await wait(200); return w.document.getElementById("sections"); }, terms = s => [...s.querySelectorAll(".gm-terms")].map(d => [...d.querySelectorAll("li > b")].map(b => b.textContent));
const english = el => { const w = el.ownerDocument.createTreeWalker(el, 4), out = []; let n; while ((n = w.nextNode())) if (/[A-Za-z]{3,}/.test(n.nodeValue) && !/[\u0900-\u0aff]/.test(n.nodeValue) && !n.parentElement.closest("[translate=no],[data-own],style,script")) out.push(n.nodeValue.trim()); return out; };
(async () => {
  let w = await boot("en", {}), s = await show(w, "book"), t = terms(s);
  ok("every step has its terms, folded", t.length === 5 && t.every(l => l.length >= 4) && [...s.querySelectorAll(".gm-terms")].every(d => !d.open && d.closest("details.okr-card")), JSON.stringify(t));
  ok("the words a bank, an adviser and a tax filer use", ["Sweep-in FD", "Liquid fund", "Super top-up", "Pure term plan", "50/30/20 rule", "Old or new tax regime", "GST registration", "Advance tax", "Accredited investor"].every(x => t.flat().includes(x)), t.flat().join());
  ok("each term says what it means", [...s.querySelectorAll(".gm-terms li")].every(l => l.querySelector("span") && l.querySelector("span").textContent.length > 8));
  ok("the tax section is today's, and no old entry sum for angel funds", t.flat().some(x => /^Section 22/.test(x)) && !/25 ?L|25 lakh/.test(s.textContent));
  s = await show(w, "cal"); ok("a name in the profile is text, never code", !s.querySelector("i") && /Kid/.test(s.textContent));
  w = await boot("en", { country: "United Kingdom", cur: "GBP" }); w.localStorage.setItem("gm_region", JSON.stringify("global")); t = terms(await show(w, "book")).flat();
  ok("outside India nothing that is only true in India", t.length >= 15 && !t.some(x => /SIP|GST|NPS|regime|Section|FD|Super top-up|Accredited|Advance tax/.test(x)), t.join());
  for (const l of ["hi", "mr", "gu"]) { w = await boot(l, {}); s = await show(w, "book"); const d = [...s.querySelectorAll(".gm-terms")];
    ok(l + ": the terms stay as a bank writes them, their meaning is turned", d.length === 5 && terms(s)[0][0] === "Sweep-in FD" && d.every(x => !english(x).length), d.map(english).flat().join(" | "));
    s = await show(w, "cal"); ok(l + ": no English sentence on Check-ups", !english(s.querySelector(".section")).length, english(s.querySelector(".section")).join(" | "));
    w.gmFromYes(); await wait(150); ok(l + ": joining a second device", !english(w.document.getElementById("gmMineSheet")).length, english(w.document.getElementById("gmMineSheet")).join(" | "));
    w.gmFromPaste(); await wait(150); ok(l + ": and when there is nothing to paste", w.document.getElementById("gmFromLink") && !english(w.document.getElementById("gmMineSheet")).length, english(w.document.getElementById("gmMineSheet")).join(" | ")); }
  console.log("test_exact_terms: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
