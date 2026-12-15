// test264: the money picture swipes sideways, one view per earner (Household, You, Partner), so each person's
// leakage shows. The last view is remembered (gm_flowview). Bands fade from a source to a target --flow colour.
// Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const panels = () => [...d.querySelectorAll(".gm-swipe .gm-swipe-panel")];
  const labels = () => panels().map(p => (p.querySelector(".flowhead") || {}).textContent || "");
  w.goTab("life");
  const track = d.querySelector(".gm-swipe");
  ok("the money card has a swipe track", !!track, track ? "yes" : "none");
  const svgs = [...d.querySelectorAll(".gm-swipe svg.gmsankey")];
  ok("the track holds three sankey panels", svgs.length === 3, svgs.length);
  ok("panels read Household, You, Partner in that order", labels().join("|") === "Household|You|Partner", labels().join("|"));
  const dots = [...d.querySelectorAll(".gm-swipe-dot")];
  ok("three dots sit below the track", dots.length === 3, dots.length);
  ok("the first dot is pressed on a fresh card", dots.length === 3 && dots[0].getAttribute("aria-pressed") === "true"
    && dots[0].getAttribute("aria-label") === "Household", dots.map(x => x.getAttribute("aria-label") + ":" + x.getAttribute("aria-pressed")).join(", "));
  // a band fades from its source to its target colour, using only the flow tokens
  const defs = d.querySelector(".gm-swipe svg.gmsankey defs");
  ok("bands use an SVG linearGradient", !!defs && !!defs.querySelector("linearGradient"), defs ? defs.outerHTML.slice(0, 120) : "none");
  const stops = [...d.querySelectorAll(".gm-swipe svg.gmsankey linearGradient stop")].map(s => s.getAttribute("stop-color") || "");
  ok("gradient stops use only --flow tokens", stops.length >= 4 && stops.every(c => /^var\(--flow[1-4]\)$/.test(c)), stops.join(", "));
  const ptext = (i) => panels()[i] ? panels()[i].textContent : "";
  ok("the household already names the Home Loan EMI", /Home Loan/.test(ptext(0)), ptext(0).slice(0, 160));
  ok("Your view never shows the partner's Home Loan EMI", !/Home Loan/.test(ptext(1)), ptext(1).slice(0, 200));
  // the last view is remembered, and the shown panel is marked for a reader and for a finger
  let setErr = ""; try { if (typeof w.gmFlowSet === "function") w.gmFlowSet("me"); else setErr = "no gmFlowSet"; } catch (x) { setErr = String(x && x.message || x); }
  ok("gmFlowSet exists", !setErr, setErr);
  ok("gmFlowSet('me') shows the You panel", !!(panels()[1] && panels()[1].classList.contains("is-shown") && panels()[1].getAttribute("aria-hidden") === "false"),
    panels().map(p => p.getAttribute("data-view") + ":" + p.getAttribute("aria-hidden")).join(", "));
  ok("the other panels hide when You is shown", !!(panels()[0] && panels()[2] && !panels()[0].classList.contains("is-shown") && !panels()[2].classList.contains("is-shown")),
    panels().map(p => p.getAttribute("data-view") + ":" + p.className).join(", "));
  ok("the last view is stored in gm_flowview", JSON.parse(w.localStorage.getItem("gm_flowview")) === "me", w.localStorage.getItem("gm_flowview"));
  ok("the You dot is the pressed one after the swipe", !!(dots[1] && dots[0] && dots[1].getAttribute("aria-pressed") === "true" && dots[0].getAttribute("aria-pressed") === "false"),
    dots.map(x => x.getAttribute("aria-label") + ":" + x.getAttribute("aria-pressed")).join(", "));
  // one earner gets no empty Partner picture
  w.P.earners = 1; w.P.partner = {}; w.P.loans = [];
  w.goTab("life");
  ok("one earner sees only Household and You panels", labels().join("|") === "Household|You", labels().join("|"));
  ok("one earner sees only two dots", d.querySelectorAll(".gm-swipe-dot").length === 2, d.querySelectorAll(".gm-swipe-dot").length);
  console.log("test264 money swipe by earner: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
