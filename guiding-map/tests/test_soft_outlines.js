// soft-outlines: no card on the Goals check-in uses a border wider than 1px (a heavy outline reads as a warning).
// The check-in card, due and done. A side accent (one edge only) is not an outline. Fake data only.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000,
  exp: 90000, sav: 400000, nw: 2500000, rent1: 0, rent2: 0, pname: "", pdob: "", psal: 0,
  parents: false, kids: [], loans: [], ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  try {
    const w = dom.window, d = w.document;
    // widest width in an outline: every edge drawn the same way counts, a single accent edge does not
    function outline(el) {
      const s = w.getComputedStyle(el);
      const px = ["top", "right", "bottom", "left"].map((k) => {
        const style = s.getPropertyValue("border-" + k + "-style");
        return !style || style === "none" ? 0 : parseFloat(s.getPropertyValue("border-" + k + "-width")) || 0;
      });
      const inline = /border(?:-width)?\s*:\s*([\d.]+)px/.exec(el.getAttribute("style") || "");
      return Math.max(Math.min(...px), inline ? +inline[1] : 0);
    }
    function check(state) {
      w.goTab("okr");
      const cards = [...d.querySelectorAll("#sections .gm-qcard, #sections .okr-card, #sections .road-col, #sections .gm-calm-fold, #sections .gm-calm-next, #sections .info")];
      ok(cards.some((c) => c.classList.contains("gm-qcard")), state + ": the check-in card is on the Goals tab");
      cards.forEach((c) => ok(outline(c) <= 1, state + ": ." + c.className + " has a " + outline(c) + "px outline"));
    }
    w.S.okrs = [{ o: "Fake objective", krs: [{ t: "Fake key result", v: 0, at: Date.now() }], at: Date.now() }];
    check("due");
    const qd = new Date(), key = qd.getFullYear() + "-Q" + (Math.floor(qd.getMonth() / 3) + 1);
    w.localStorage.setItem("gm_quarter_done", JSON.stringify({ [key]: "2026-01-01" }));
    check("done");
  } catch (e) { fail++; console.log("FAIL " + e.stack); }
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 300);
