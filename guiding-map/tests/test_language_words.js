// Marathi, Hindi and Gujarati as a person says them (owner's wording reviews, 2026-12-25). "Move" read हलवा (a dessert, or "shift it") and the hub said
// wheel, shield and commit, because only English passed the insider words through the plain ones first. Held here:
//  1. every language looks the plain English name up first; 2. a label with a count or the person's name is translated too;
//  3. the reviewed words stay; 4. English is unchanged; 5. an unknown text, and the person's own words, are never touched.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const bad = [];
const ok = (n, c, d) => { if (c) P++; else { F++; bad.push(n + (d !== undefined ? " :: " + d : "")); } };
const HTML = fs.readFileSync(process.env.INDEX || path.join(__dirname, "..", "index.html"), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function app(lang, name) {
  const w = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
    const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
    set("gm_lang", lang); set("gm_mine_done", true); set("gm_quick_done", true);
    set("sovP", { name: name || "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 90000, net: 90000, exp: 50000, sav: 120000, nw: 0, kids: [], loans: [], mine: { health: 1000000 }, example: false });
    w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} });
    w.alert = () => {}; w.confirm = () => false; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
  for (let i = 0; i < 200 && typeof w.goTab !== "function"; i++) await sleep(30);
  await sleep(300); w.goTab("today"); await sleep(300); return w;
}
(async () => {
  const m = await app("mr"), T = (s) => m.gmT(s);
  const want = { Move: "हालचाल", Wheel: "जीवन समतोल", Shield: "संरक्षण", Commit: "वचनं", Scorecard: "गुण", "Health Cal": "तपासण्या", Growth: "प्रगती", Playbook: "टप्पा योजना",
    Home: "घर", Notes: "नोंदी", Ops: "कामकाज", Systems: "प्रणाली", "Money Map": "पैसा", Archive: "संग्रहण" };
  const off = Object.keys(want).filter((k) => T(k) !== want[k]);
  ok("the hub and the bar say the reviewed words", !off.length, off.map((k) => k + "=" + T(k)).join(", "));
  ok("a label with a count is translated, its number in Marathi", T("Later (12)") === "नंतर (१२)" && T("Everything else (16)") === "बाकी सर्व (१६)", T("Later (12)"));
  ok("an unknown text stays as it is", T("Rent 4500 (12)") === "Rent 4500 (12)" && T("constructor") === "constructor" && T("My own words") === "My own words");
  const body = () => m.document.body.textContent;
  ok("Today greets by name in Marathi", /(सुप्रभात|नमस्कार|शुभ संध्याकाळ), Fake/.test(body()) || new Date().getHours() < 5);
  ok("Today says movement, never हलवा", body().includes("हालचाल") && !/(^|[^\u0900-\u097F])हलवा([^\u0900-\u097F]|$)/.test(m.document.querySelector("#sections").textContent));
  ok("the bottom bar has no English left", !/[A-Za-z]/.test(m.document.getElementById("gmNav").textContent), m.document.getElementById("gmNav").textContent);
  const h = await app("hi"), g = await app("gu"), e = await app("en");
  const same = (w, l, want) => { const o = Object.keys(want).filter((k) => w.gmT(k) !== want[k]); ok(l + ": the hub and the bar say the reviewed words", !o.length, o.map((k) => k + "=" + w.gmT(k)).join(", "));
    ok(l + ": the bottom bar has no English left", !/[A-Za-z]/.test(w.document.getElementById("gmNav").textContent), w.document.getElementById("gmNav").textContent); };
  same(h, "Hindi", { Move: "व्यायाम", Wheel: "जीवन संतुलन", Shield: "सुरक्षा", Commit: "वादे", "Health Cal": "जाँच", Home: "घर", Ops: "संचालन", Notes: "नोट्स", "Later (12)": "बाद में (१२)" });
  same(g, "Gujarati", { Move: "હલનચલન", Wheel: "જીવન સંતુલન", Shield: "રક્ષણ", Commit: "વચનો", "Health Cal": "તપાસ", Home: "ઘર", Ops: "કામકાજ", Notes: "નોંધો", "Later (12)": "પછી (૧૨)" });
  ok("an insider word with no translation shows its plain English name, never itself", h.gmT("Exposed") === "Not covered" || /[\u0900-\u097F]/.test(h.gmT("Exposed")), h.gmT("Exposed"));
  ok("English is as it was", e.gmT("Later (12)") === "Later (12)" && e.gmLocale() === undefined && /Three small things today/.test(e.document.body.textContent));
  // a sentence the language has is shown whole: the next step on Today is not cut by its glossary word
  const EN = "Password manager installed, every password unique and 16+ characters", MRS = "पासवर्ड मॅनेजर लावला, प्रत्येक पासवर्ड वेगळा आणि 16+ अक्षरांचा";
  const card = (w) => [...w.document.querySelectorAll("#sections .gm-t2-t")].map((e) => e.textContent.replace("?", "")).join("|");
  ok("the made-up person meets that step", card(e).includes(EN) && !!e.document.querySelector("#sections .gm-t2-t .gm-term"), card(e));
  m.GM_I18N.mr.strings[EN] = MRS; m.goTab("today"); await sleep(400);
  ok("a translated sentence is never cut by a glossary word", card(m).includes(MRS) && !m.document.querySelector("#sections .gm-t2-t .gm-term"), card(m));
  // the person's own amounts: one translation serves everyone's figures, and an amount is never changed or lost
  ok("a sentence with an amount is translated, crore and all", m.gmT("Your life cover is \u20b91.08 crore short") === "तुमचं जीवन विमा कवच \u20b91.08 कोटी ने कमी आहे", m.gmT("Your life cover is \u20b91.08 crore short"));
  ok("two amounts may change places, each keeps its value", h.gmT("You need \u20b98,40,000 a month take-home to cover essentials, EMIs and a 20% saving.").includes("20% बचत के लिए हर महीने हाथ में \u20b98,40,000"), h.gmT("You need \u20b98,40,000 a month take-home to cover essentials, EMIs and a 20% saving."));
  ok("a comma after an amount is not swallowed", /\u20b99,00,000 हैं;.*\u20b959,46,225 होने/.test(h.gmT("You have \u20b99,00,000; on track for your age is \u20b959,46,225, for you. What you save each month closes the gap, not chasing returns.")));
  ok("an unknown sentence with amounts, and the person's own words, stay as they are", g.gmT("Paid Ravi 4500 on 12 March") === "Paid Ravi 4500 on 12 March");
  const x = await app("mr", "$& <b>A</b>");
  ok("a name with odd characters is shown as text", !x.document.querySelector("#sections h2 b"));
  const mixed = [m, h, g].map((w) => [...w.document.querySelectorAll("#sections .gm-term")].filter((e) => /[^\x00-\x7F\u2010-\u2122]/.test(e.firstChild.textContent)
    && [e.previousSibling, e.nextSibling].some((s) => s && s.nodeType === 3 && /[A-Za-z]{2}/.test(s.textContent))).map((e) => e.parentElement.textContent)).flat();
  ok("no translated word is left inside an English sentence", !mixed.length, mixed.join(" | "));
  bad.forEach((b) => console.log("  ✗ " + b)); console.log("test_language_words: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
