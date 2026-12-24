// test_one_fact: onboarding and profile ask ONE fact at a time (queue one-fact, owner 2026-12-02): one input on screen,
// one tap per choice, never a form. Editing shows the facts as lines; tapping one asks only that one. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const shown = (el) => { for (let n = el; n && n.id !== "wiz"; n = n.parentElement) {
    if (n.classList.contains("gm-off") || n.style.display === "none") return false;
    if (n.parentElement && n.parentElement.tagName === "DETAILS" && !n.parentElement.open && n.tagName !== "SUMMARY") return false; } return true; };
  const fields = () => [...d.querySelectorAll("#wiz input, #wiz select")].filter(shown).map((x) => x.id);
  const next = () => d.getElementById("gmOneNext").click();
  try {
    w.localStorage.removeItem("sovP"); w.eval("P = null");
    d.getElementById("dash").style.display = "none"; d.getElementById("wiz").style.display = "block";
    w.editProfile();
    ok("onboarding opens with one input", fields().join() === "w_name", fields().join());
    d.getElementById("w_name").value = "Fake Person"; next();
    ok("Next shows only the date of birth", fields().join() === "w_dob", fields().join());
    let n = 0, most = 0, cur = false;
    while (d.getElementById("gmOneNext") && shown(d.getElementById("gmOneNext")) && n++ < 80) {
      most = Math.max(most, fields().length);
      const tap = [...d.querySelectorAll("#gmOneChoices button")].find((b) => b.textContent === "USD");
      if (tap) { tap.click(); cur = true; continue; }
      const i = d.getElementById(fields()[0]);
      if (i && i.id === "w_net") i.value = "90000";
      next();
    }
    ok("no step ever shows two inputs", most <= 1, most);
    ok("a choice is answered in one tap", cur && d.getElementById("w_cur").value === "USD");
    ok("the last step offers to build", shown(d.getElementById("w_go")));
    w.buildDash();
    const p = JSON.parse(w.localStorage.getItem("sovP"));
    ok("the answers are saved", p.name === "Fake Person" && p.net === 90000 && p.cur === "USD", JSON.stringify([p.name, p.net, p.cur]));
    ok("a skipped amount is not claimed as theirs", !JSON.parse(w.localStorage.getItem("gm_fact_at") || "{}").exp);
    w.eval("P.example = true"); w.editProfile();
    ok("over the worked example it asks from the start, empty", fields().join() === "w_name" && d.getElementById("w_name").value === "", fields().join());
    w.eval("P.example = false"); w.editProfile();
    ok("editing opens with no input, only the facts as lines", fields().length === 0 && d.querySelectorAll("#gmOneList button").length > 5, fields().join());
    [...d.querySelectorAll("#gmOneList button")].find((b) => /take-home/i.test(b.textContent)).click();
    ok("tapping a line asks only that fact", fields().join() === "w_net", fields().join());
    d.getElementById("w_net").value = "95000"; next();
    ok("saving one fact writes it", JSON.parse(w.localStorage.getItem("sovP")).net === 95000);
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test_one_fact: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
