// test222: the Ops page moves to the calm, Google-style look (owner 2026-12-01). Section titles use the text face, not the
// editorial serif; the Privacy lock's Sky/Sea choice is a quiet segmented control and both halves are real radios; the page's
// outlined pills carry a hairline edge and wrap their label instead of cutting it. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const grab = (re) => (ops.match(re) || [])[1] || "";
const prof = { name: "Fake", dob: "1989-05-05", country: "India", cur: "INR", gross: 180000, net: 120000, exp: 80000, sav: 500000, ret: 60, tsav: 20, example: false, earners: 1 };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = mm; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });

// 1. section titles: the text face, weight 500, 22px, upright tracking, never the editorial serif
const catT = grab(/#sections \.cat-t\{([^}]*)\}/);
ok("the section-title rule is still generated", !!catT);
ok("section titles no longer name the editorial serif", !!catT && !/--sx-serif/.test(catT), catT);
ok("section titles use the text face", /font-family:var\(--font\)/.test(catT), catT);
ok("section titles are weight 500 at 22px with no tracking", /font-weight:500/.test(catT) && /font-size:22px/.test(catT) && /letter-spacing:0(?![.\d])/.test(catT), catT);
ok("the text-face token is defined", /--font:var\(--font-ui\)/.test(ops) || /--font:var\(--sx-sans\)/.test(ops));

// 2. the Privacy lock scene choice is quiet: a card-alt track, a soft blue chosen half, muted text on the other, 44px tall
const seg = grab(/\.gm-lock-set \.sx-seg\{([^}]*)\}/);
ok("the scene control sits on a --cardAlt track", /background:var\(--cardAlt\)/.test(seg), seg);
const segBtn = grab(/\.gm-lock-set \.sx-seg button\{([^}]*)\}/);
ok("the unchosen half is transparent with muted text", /background:transparent/.test(segBtn) && /color:var\(--muted\)/.test(segBtn), segBtn);
ok("both halves are at least 44px tall", /min-height:44px/.test(segBtn), segBtn);
const segOn = grab(/\.gm-lock-set \.sx-seg button\[aria-checked[^\]]*true[^\]]*\]\{([^}]*)\}/);
ok("the chosen half is a soft blue fill with ink text", /rgba\(138,180,248,\.18\)/.test(segOn) && /color:var\(--text\)/.test(segOn) && /font-weight:600/.test(segOn), segOn);

// 3. the Ops page's outlined pills: a hairline --border edge and a label that wraps inside
const pill = grab(/#sections \.gm-ops-pill\{([^}]*)\}/);
ok("the Ops pills have a 1px border in --border", /border:1px solid var\(--border\)/.test(pill), pill);
ok("the Ops pill label wraps inside, never cut", /white-space:normal/.test(pill), pill);

setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    w.goTab("ops"); w.renderAll();
    const card = d.querySelector(".gm-lock-set");
    const radios = card ? [...card.querySelectorAll("[data-scene]")] : [];
    ok("the scene choice is two radios", radios.length === 2 && radios.every((r) => r.getAttribute("role") === "radio"));
    ok("both scene radios carry aria-checked", radios.length === 2 && radios.every((r) => r.hasAttribute("aria-checked")) && radios.filter((r) => r.getAttribute("aria-checked") === "true").length === 1, radios.map((r) => r.getAttribute("aria-checked")).join("|"));
    const pills = [...d.querySelectorAll("#sections .section.active .gm-ops-pill")];
    ok("Quarterly check-in and Add the rhythm are the quiet pills", pills.length >= 2 && pills.some((b) => /Quarterly check-in/.test(b.textContent)) && pills.some((b) => /Add the rhythm/.test(b.textContent)), pills.length + "");
    console.log("test222 ops page look: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x)); process.exit(F ? 1 : 0);
  } catch (err) { console.log("test222 threw " + err.message); process.exit(1); }
}, 800);
