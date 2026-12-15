// test271: the Wheel tab opens on "Where your week goes": 168 hours as a flow picture, each band tied to a wheel area,
// numbers one tap away. Owner 2026-12-04 (queue picture-week). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 1, ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const m = w.gmWeekModel ? w.gmWeekModel() : null;
  ok("gmWeekModel is exposed", typeof w.gmWeekModel === "function");
  ok("gmWeekCardHTML is exposed", typeof w.gmWeekCardHTML === "function");
  if (m) {
    const bands = (m.nodes || []).filter(n => n.col === 2);
    const free = bands.find(n => /Free \/ unplanned/.test(n.label));
    const total = bands.reduce((a, n) => a + n.value, 0);
    ok("defaults fill the whole week (bands plus free equal 168)", total === 168, total);
    ok("free time is shown and never negative", !!free && free.value === 168 - 152, free && free.value);
    ok("the model names the week", m.title === "Where your week goes", m.title);
    ok("hours are formatted as time, not money", m.fmt && m.fmt(14) === "14 h", m.fmt && m.fmt(14));
    const sleep = bands.find(n => /^Sleep/.test(n.label)), partner = bands.find(n => /^Partner/.test(n.label)), home = bands.find(n => /^Home/.test(n.label));
    ok("sleep is tied to the health area", !!sleep && sleep.wheel === "health", sleep && sleep.wheel);
    ok("partner is tied to the love area", !!partner && partner.wheel === "love", partner && partner.wheel);
    ok("home is tied to the environment area", !!home && home.wheel === "env", home && home.wheel);
  }
  const over = w.gmWeekModel ? w.gmWeekModel({ sleep: 200, work: 100 }) : null;
  const overFree = over && over.nodes.filter(n => /Free \/ unplanned/.test(n.label))[0];
  ok("free time never goes negative when hours exceed 168", !!overFree && overFree.value === 0, overFree && overFree.value);

  try { w.localStorage.setItem("gm_week", JSON.stringify({ family: 8 })); w.goTab("wheel"); } catch (x) { ok("goTab wheel runs", false, x.message); }
  setTimeout(() => {
    const card = d.getElementById("gmWeekCard");
    ok("the Wheel tab opens on Where your week goes", !!card && /Where your week goes/.test(card.textContent));
    ok("the week is drawn as a flow picture", !!(card && card.querySelector("svg.gmsankey")));
    ok("the floor line names the area that is short", /Give Family & Friends 2 more hours a week/.test(card ? card.textContent : ""));
    // review fix: sleep is not exercise, so a week of sleep and no exercise still asks for Health hours
    w.localStorage.setItem("gm_week", JSON.stringify({ health: 0, family: 20, partner: 8, growth: 5, fun: 10 }));
    const tmp = d.createElement("div"); tmp.innerHTML = w.gmWeekCardHTML();
    ok("sleep never counts toward the Health floor", /Give Health 5 more hours a week/.test(tmp.textContent), tmp.textContent.slice(0, 200));
    w.localStorage.removeItem("gm_week");
    const inputs = card ? Array.from(card.querySelectorAll('input[type="number"]')) : [];
    ok("every band has a one-tap number input", inputs.length === 9);
    ok("the inputs are finger-sized", inputs.every(i => /min-height:\s*44px/.test(i.getAttribute("style") || "")));

    try { w.gmWeekSet("family", 20); } catch (x) { ok("gmWeekSet runs", false, x.message); }
    let saved = {}; try { saved = JSON.parse(w.localStorage.getItem("gm_week")); } catch (x) {}
    ok("gmWeekSet saves the hours", saved.family === 20, saved.family);
    const again = d.getElementById("gmWeekCard");
    ok("gmWeekSet re-renders the card in place", !!again && /Family & Friends 20 h/.test(again.textContent));

    const money = w.gmSankey ? w.gmSankey({ nodes: [{ id: "you", col: 0, label: "Take-home", value: 1000 },
      { id: "food", col: 2, label: "Food", value: 200 }], links: [{ from: "you", to: "food", value: 200 }],
      gross: 1000, net: 1000 }) : "";
    ok("money sankey still shows rupees", money.indexOf("\u20b9") >= 0);
    ok("money sankey keeps its own title", money.indexOf("Where the money goes") >= 0);

    console.log("test271 Where your week goes: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(F ? 1 : 0);
  }, 400);
}, 1500);
