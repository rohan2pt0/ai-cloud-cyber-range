// test_screens_calm (owner 2026-12-27: mend every flaw a person would see): Plan opens the nearest stage and folds what comes after; Growth folds the
// boxes for bringing numbers in and stays as it was left; the Playbook speaks plainly; and only one page is called Command Center. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const errs = [], vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
const boot = prof => new JSDOM(fs.readFileSync(path.join(M, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: vc, beforeParse(w) { w.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true"); if (prof) { w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("sovP", JSON.stringify(Object.assign({ name: "Fake", kids: [], ret: 67, tsav: 10, example: false }, prof))); } } });
const dom = boot(), away = boot({ country: "United Kingdom", cur: "GBP", dob: "1986-05-15", gross: 3500, net: 3000, exp: 1000, sav: 500, nw: 500, loans: [{ type: "Card <b>x</b>", remaining: 900, rate: 30, emi: 40, tenure: 24 }] });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections"), show = t => { w.goTab(t); w.renderAll(); return sec(); };
  let s = show("plan"); const open = s.querySelectorAll(".road > .road-col"), later = s.querySelector("details.gm-plan-later");
  ok("Plan: the later stages are in one fold, closed", later && !later.open, later && later.outerHTML.slice(0, 120));
  ok("Plan: one stage is in the open, three wait", open.length === 4 && later.querySelectorAll(".road-col").length === 3, open.length);
  ok("Plan: the fold says what is in it", /^After the first 30 days$/.test(later.querySelector("summary").textContent.trim()), later.querySelector("summary").textContent);
  ok("Plan: the quarter still stands beside it, not inside it", !later.querySelector(".gm-quarter") && !!s.querySelector(".gm-quarter"));
  s = show("growth"); let bring = s.querySelector("details.gm-bring");
  ok("Growth: the boxes to fill are one closed line", bring && !bring.open && /Bring your numbers in/.test(bring.querySelector("summary").textContent) && /not live connections/.test(bring.querySelector("summary").textContent));
  ok("Growth: the paste box and every source are in it", bring.querySelector(".gm-reader textarea") && bring.querySelectorAll(".kc button").length >= 5 && !s.querySelector(".gm-reader:not(.gm-bring .gm-reader)"), bring.querySelectorAll(".kc button").length);
  ok("Growth: the forecast and the routine are not", !bring.querySelector("#routine-progress") && !!s.querySelector("#routine-progress"));
  w.gmFoldKeep("_gmBring", true); s = show("growth"); ok("Growth: open, it stays open when the page is drawn again", s.querySelector("details.gm-bring").open);
  s = show("book"); const open_ = s.querySelector(".gm-pb").cloneNode(true); open_.querySelectorAll("details > :not(summary)").forEach(x => x.remove()); const said = open_.textContent, next = s.querySelector(".gm-pb-next");
  ok("Playbook: one next step, with an amount or a plain ask, and one door", next && next.querySelectorAll("button").length === 1 && next.querySelector(".road-i").textContent.length > 20 && s.querySelectorAll(".gm-pb-bar [aria-current]").length === 1, next && next.textContent);
  ok("Playbook: none of the words that hid it", !/\bS[1-5]\b|next gate|Systemi|Multiply|Avalanche|kaizen|SOP\b|drawdown|satellite|investable|ruin risk/i.test(said), (said.match(/.{20}(\bS[1-5]\b|next gate|Systemi|Multiply|Avalanche|kaizen|SOP\b|drawdown|satellite|investable|ruin risk).{10}/i) || [""])[0]);
  ok("Playbook: five steps, folded, each with its number", [...s.querySelectorAll(".gm-pb > details.okr-card > summary, .gm-pb details.okr-card > summary")].filter(x => /^[1-5]\. /.test(x.textContent.trim())).length === 5);
  away.window.goTab("book"); away.window.renderAll(); s = away.window.document.getElementById("sections"); const uk = s.textContent;
  ok("Playbook: a costly loan comes first, and outside India nothing is only true in India", /Pay off the loans/.test(s.querySelector(".gm-pb-next").textContent) && !/GST|SEBI|old and the new tax/.test(uk) && !s.querySelector(".gm-pb details b b"), s.querySelector(".gm-pb-next").textContent);
  // one fact, one figure: the Playbook says the cushion Money says, for a real profile too
  const W = away.window, open2 = t => { W.goTab(t); W.renderAll(); return W.document.getElementById("sections"); }, money = W.gmMoneyView("household").liquid, cu = W.gmCushion("household");
  ok("Playbook: the emergency money is the one Money shows", cu && cu.liquid === money && open2("book").textContent.includes("You have " + W.eval("money(" + money + ")")), money + " " + open2("book").querySelector(".road").textContent.slice(0, 200));
  { const x = W.gmLifeNext({}); ok("Life: nothing typed asks for it", x[0].id === "inputs"); }
  s = show("life"); { const t = s.textContent; ok("Life: it never says on track above a map that is not drawn", !(/Add your age and income to draw your map/.test((s.querySelector(".gm-hero") || {}).textContent || "") && /Your map is on track/.test(t)), t.slice(0, 200)); }
  s = show("cal"); ok("Check-ups: the next one is open, the others wait in one line", s.querySelectorAll(".section > .cal-q").length === 1 && s.querySelectorAll(".gm-cal-rest .cal-q").length === 3 && !s.querySelector(".gm-cal-rest").open, s.querySelectorAll(".cal-q").length);
  ok("Check-ups: plain words and no company's name", !/Thyrocare|Healthians|USPSTF|percentile/i.test(s.textContent));   // the names a lab knows are back, in a list of their own (the owner's word, 2027-01-01; test_lab_names)
  ok("Check-ups: no children's visit for someone without children", !/children/i.test([...s.querySelectorAll(".cal-qt")].map(x => x.textContent).join()), [...s.querySelectorAll(".cal-qt")].map(x => x.textContent).join(" | "));
  s = show("score"); const card = s.cloneNode(true); card.querySelectorAll("details > :not(summary)").forEach(x => x.remove()); ok("Scorecard: goals anyone could have, in plain words", !/VO.max|second residency|Ikigai|antifragil|optionality|redundancy|roll-up|quartile/i.test(card.textContent) && /is your lowest part/.test(card.textContent), card.textContent.slice(0, 400));
  s = show("kids"); ok("Kids: never 0 of 0", !/0\s*\/\s*0/.test(s.textContent));
  { const fam = boot({ country: "India", cur: "INR", dob: "1986-05-15", pname: "Ravi", gross: 180000, net: 140000, exp: 85000, sav: 300000, nw: 2800000, loans: [{ type: "Home loan", remaining: 3200000, rate: 8.6, emi: 31000, tenure: 180 }, { type: "Credit card", remaining: 60000, rate: 36, emi: 5000, tenure: 14 }] }).window;
    const page = t => { fam.goTab(t); fam.renderAll(); if (fam.gmTranslate) fam.gmTranslate(); return fam.document.getElementById("sections").textContent; };
    fam.gmSetLang("en"); ok("Ask once: a partner's name and a home loan are answers", !/I share life with a partner|We run a home of our own/.test([...(page("systems"), fam.document.querySelectorAll("#sections *"))].filter(x => x.querySelector && x.children.length === 0 && !x.closest("details:not([open])")).map(x => x.textContent).join("|")));
    const T = l => { fam.gmSetLang(l); return ["Your next step \u00b7 the biggest risk first", "Clear the credit card first: about \u20b91,800 a month goes in interest", "Pay off the loans that cost 9% a year or more. \u20b960K is left.", "\u20b92.16Cr to \u20b93.24Cr, 10 to 15 years of pay", "Vital IDs \u00b7 0 of 26 done", "Having more choices is your lowest part, at 14 out of 100. Raise it and the whole score follows."].filter(x => { const y = fam.gmT(x); return y === x || /\{\w\}/.test(y); }); };
    ["hi", "mr", "gu"].forEach(l => { const left = T(l); ok(l + ": the first lines a person reads, amounts and all", !left.length, left.join(" | ")); }); }
  { const css = [...d.querySelectorAll("style")].map(x => x.textContent).join("\n"); ok("a bar is as long as its number on a wide screen, and a lone card fills its row", /#sections div:empty\{max-width:none\}/.test(css) && /\.road:has\(>\.road-col:only-child\)\{grid-template-columns:1fr/.test(css)); }
  const title = f => fs.readFileSync(path.join(M, f), "utf8").match(/<title>([^<]*)/)[1];
  ok("one page is called Command Center, the other All apps", /Command Center/.test(title("command/index.html")) && !/Command Center/.test(title("hub.html")) && /All apps/.test(title("hub.html")), title("hub.html"));
  ok("no page errors", !errs.length, errs.join(" | "));
  console.log("test_screens_calm: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1200);
