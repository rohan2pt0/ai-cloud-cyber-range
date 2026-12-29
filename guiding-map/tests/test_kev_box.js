// test_kev_box (queue kev-on-phone, slice 2): the Govern page reads, offline, whether attackers use a CVE or a product.
// Type a CVE number or a product name; the answer comes from kev.json, a CISA known-exploited snapshot baked beside the
// page (made date, and rows of [CVE, vendor, product, date added, used in ransomware]). Fake data only: the fetch is
// stubbed, so no network. A known hit answers Yes with the vendor, product, date and ransomware use; an unknown CVE says
// plainly it is not on the list and that this does not mean it is safe; a list that will not open says so, never "No";
// a name that carries markup is shown as text, never run.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + String(d).slice(0, 300) : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, "..", "govern.html"), "utf8");
// Ten rows match "mailer" (nine real products plus one with markup product "Widget"), so the eight-row cap is exercised.
const ROWS = [
  ["CVE-2000-1111", "Fake", "Mailer", "2026-12-20", 1],
  ["CVE-2000-1112", "Fake", "Mailer Two", "2026-12-20", 0],
  ["CVE-2000-1113", "Fake", "Mailer Three", "2026-12-20", 0],
  ["CVE-2000-1114", "Fake", "Mailer Four", "2026-12-20", 0],
  ["CVE-2000-1115", "Fake", "Mailer Five", "2026-12-20", 0],
  ["CVE-2000-1116", "Fake", "Mailer Six", "2026-12-20", 0],
  ["CVE-2000-1117", "Fake", "Mailer Seven", "2026-12-20", 0],
  ["CVE-2000-1118", "Fake", "Mailer Eight", "2026-12-20", 0],
  ["CVE-2000-1119", "Fake", "Mailer Nine", "2026-12-20", 0],
  ["CVE-2000-3333", "Acme", "<b>Widget</b>", "2026-12-21", 0]
];
const DATA = { made: "2026-12-28", rows: ROWS };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function makeDom(fetchImpl) {
  return new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://someone.github.io/repo/app/govern.html",
    beforeParse(w) { w.scrollTo = () => {}; w.fetch = fetchImpl; } });
}
async function type(w, q) {
  const i = w.document.getElementById("kevIn");
  if (!i) return null;
  i.value = q; i.dispatchEvent(new w.Event("input", { bubbles: true }));
  await sleep(40);
  return w.document.getElementById("kevOut");
}
(async () => {
  try {
    const good = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(DATA) });
    const dom = makeDom(good), w = dom.window, d = w.document;
    // 1. One labelled search field near the top.
    const inp = d.getElementById("kevIn");
    ok("the Govern page has one search field for this", !!inp);
    ok("the field is labelled", !!d.querySelector('label[for="kevIn"]'));
    ok("the field is a search field", !!inp && inp.getAttribute("type") === "search");
    // 2. A known CVE answers with everything the person needs.
    let out = await type(w, "CVE-2000-1111");
    const t1 = out ? out.textContent : "";
    ok("a known CVE answers Yes", /Yes/.test(t1), t1);
    ok("it names the vendor", /Fake/.test(t1), t1);
    ok("it names the product", /Mailer/.test(t1), t1);
    ok("it gives the date added", /2026-12-20/.test(t1), t1);
    ok("it says it is used in ransomware", /used in ransomware/.test(t1), t1);
    // 3. A product name finds the same entry, capped at eight rows.
    out = await type(w, "mailer");
    ok("typing a product name finds the entry too", /CVE-2000-1111/.test(out.textContent), out.textContent);
    const shown = out.querySelectorAll("[data-cve]").length;
    ok("at most eight results are shown", shown <= 8 && shown >= 2, shown);
    // 4. An unknown CVE is plain about it, and honest about what that means.
    out = await type(w, "CVE-2000-2222");
    ok("an unknown CVE says it is not on the list, and not that it is safe",
      out.textContent.includes("Not on the list of 2026-12-28. That does not mean it is safe."), out.textContent);
    // 5. Markup in the data is shown as text, never run.
    out = await type(w, "widget");
    ok("a product name with markup is shown as text", out.textContent.includes("<b>Widget</b>"), out.textContent);
    ok("the markup is not turned into an element", out.querySelector("b") === null, out.innerHTML);
    // Review fixes: a whole number matches only itself, fast typing answers once, a failed try is tried again.
    out = await type(w, "CVE-2000-111"); ok("a number half typed is a search", out.querySelectorAll("[data-cve]").length === 8);
    out = await type(w, "CVE-2000-11111"); ok("a longer number is not a shorter one", /Not on the list/.test(out.textContent), out.textContent);
    out = await type(w, "fake nine"); ok("two words find the one that has both", out.querySelectorAll("[data-cve]").length === 1, out.textContent);
    let calls = 0; const slow = makeDom(() => { calls++; return calls === 1 ? Promise.reject(new Error("offline")) : new Promise(r => setTimeout(() => r({ ok: true, json: () => Promise.resolve(DATA) }), 60)); }), sw = slow.window;
    await type(sw, "mailer two"); ok("the first try failed and says so", /could not be opened/.test(sw.document.getElementById("kevOut").textContent)); const si = sw.document.getElementById("kevIn");
    for (const q of ["mail", "maile", "mailer three"]) { si.value = q; si.dispatchEvent(new sw.Event("input", { bubbles: true })); } await sleep(160);
    ok("it asks again, once, and only the last question is answered", calls === 2 && sw.document.querySelectorAll("#kevOut [data-cve]").length === 1, calls + sw.document.getElementById("kevOut").textContent);
    // 6. A list that will not open says so, and never reads as No.
    const dead = makeDom(u => String(u).indexOf("kev.json") >= 0 ? Promise.reject(new Error("offline")) : Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) }));
    const dout = await type(dead.window, "CVE-2000-1111");
    ok("a list that cannot be opened says so", /could not be opened/.test(dout.textContent), dout.textContent);
    ok("a failed fetch never reads as No", !/\bNo\b/.test(dout.textContent) && !/Yes/.test(dout.textContent), dout.textContent);
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test_kev_box govern known-exploited check: " + P + " passed, " + F + " failed");
  e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
})();
