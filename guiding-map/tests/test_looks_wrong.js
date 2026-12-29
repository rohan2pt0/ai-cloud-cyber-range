// test_looks_wrong (owner 2026-12-07, queue device-self-report): one tap "Something looks wrong here" in the Report a problem
// sheet keeps what the next check needs (the tab, the browser engine, the screen size and which things run off the edge) on
// this device only, so a fault on an iPad or iPhone is caught without a long message. Invented data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {};
} }).window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), rows = () => JSON.parse(w.localStorage.getItem("gm_looks_wrong") || "[]"), $ = i => d.getElementById(i), btn = () => d.querySelector('#gmOverlay [data-gm="gmLooksWrong"]');
(async () => {
  await wait(1500);
  ok("gmLooksWrong is a function", typeof w.gmLooksWrong === "function");
  // jsdom has no layout: a card that runs off the right edge, and a tall one that only runs below the fold (normal scrolling).
  w.Element.prototype.getBoundingClientRect = function () {
    if (this.classList && this.classList.contains("gm-card")) return { right: w.innerWidth + 50, left: 0, width: 100, height: 20, top: 0, bottom: 20 };
    if (this.classList && this.classList.contains("gm-tall")) return { right: 0, left: 0, width: 100, height: 20, top: 0, bottom: w.innerHeight + 50 };
    return { right: 0, left: 0, width: 0, height: 0, top: 0, bottom: 0 };
  };
  const host = $("sections") || d.body, card = d.createElement("div"); card.className = "gm-card"; host.appendChild(card);
  const tall = d.createElement("div"); tall.className = "gm-tall"; host.appendChild(tall);
  w.P.name = "Example Person"; const leak = d.createElement("span"); leak.textContent = "1,23,456"; host.appendChild(leak);
  w.gmReport(null); await wait(50);
  const b = btn(); ok("the report shows one Something looks wrong here button", !!b && b.textContent === "Something looks wrong here", b && b.textContent);
  if (b) b.click(); await wait(20);
  const a = rows(), r = a[0] || {};
  ok("a tap keeps one row on this device", a.length === 1, JSON.stringify(a));
  ok("the row has exactly the keys d, tab, engine, w, h, dpr, off", Object.keys(r).sort().join(",") === "d,dpr,engine,h,off,tab,w", Object.keys(r).join(","));
  ok("d is a YYYY-MM-DD day", /^\d{4}-\d{2}-\d{2}$/.test(r.d), r.d);
  ok("tab is a string", typeof r.tab === "string", typeof r.tab);
  ok("engine is a non-empty string", typeof r.engine === "string" && r.engine.length > 0, r.engine);
  ok("w, h and dpr are numbers", typeof r.w === "number" && typeof r.h === "number" && typeof r.dpr === "number", [r.w, r.h, r.dpr]);
  ok("off is an array", Array.isArray(r.off), typeof r.off);
  ok("a thing running off the edge is named by tag and class", (r.off || []).indexOf("div.gm-card") >= 0, JSON.stringify(r.off));
  ok("a thing only below the fold is not recorded", (r.off || []).indexOf("div.gm-tall") < 0, JSON.stringify(r.off));
  ok("at most ten things are named", (r.off || []).length <= 10, (r.off || []).length);
  ok("every name is a tag and class names only", (r.off || []).every(x => /^[a-z0-9]+(\.[A-Za-z0-9_-]+)*$/.test(x)), JSON.stringify(r.off));
  ok("the row holds no name and no amount from the page", !/Example Person/.test(JSON.stringify(r)) && !/1,23,456/.test(JSON.stringify(r)), JSON.stringify(r));
  ok("a toast says it was kept on this device", !!$("gmToast") && /kept on this device/i.test($("gmToast").textContent), $("gmToast") && $("gmToast").textContent);
  ok("Copy the details carries it at once, and again the next time", ["gmDiag"].every(i => $(i).value.includes("Seen on this device:") && $(i).value.includes("div.gm-card")) && $("gmDiag").value.split("Seen on this device:").length === 2);
  ok("the report sheet itself is never blamed", !(r.off || []).some(x => /btn-sm|textarea/.test(x)));
  ok("the row really stays here: not synced, not backed up, not restored", w.gmStaysHere("gm_looks_wrong") === true, "gmStaysHere said " + w.gmStaysHere("gm_looks_wrong"));
  // newest first: a fresh report goes to the top, the older one stays below
  w.localStorage.setItem("gm_looks_wrong", JSON.stringify([{ d: "2000-01-01", tab: "old", engine: "x", w: 1, h: 1, dpr: 1, off: [] }]));
  w.gmReport(null); await wait(50); if (btn()) btn().click(); await wait(20);
  const a2 = rows(); ok("a new report goes to the top, the older one stays below", a2.length === 2 && a2[1].tab === "old" && a2[0].tab !== "old", JSON.stringify(a2.map(x => x.tab)));
  // at most twenty: the oldest falls off the tail
  const seed = []; for (let i = 0; i < 20; i++) seed.push({ d: "2000-01-01", tab: "t" + i, engine: "seed", w: 1, h: 1, dpr: 1, off: [] });
  w.localStorage.setItem("gm_looks_wrong", JSON.stringify(seed));
  w.gmReport(null); await wait(50); if (btn()) btn().click(); await wait(20);
  const a3 = rows(); ok("at most twenty are kept, the oldest falls off", a3.length === 20 && a3[0].engine !== "seed" && !a3.some(x => x.tab === "t19"), a3.length + " " + JSON.stringify(a3.map(x => x.tab)));
  console.log("test_looks_wrong: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
