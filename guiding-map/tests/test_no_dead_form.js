// The owner met thirty questions and a last button that did nothing (2027-01-02): the public copy's main program had been refused. If that ever happens again, the
// app says so and offers a fresh copy. A newcomer whose app does start meets a working app with an example home, never a form.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(page, store) {
  const gone = []; const w = new JSDOM(page, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://site.example.test/app/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    for (const [k, v] of Object.entries(store || {})) w.localStorage.setItem(k, v);
    w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.HTMLCanvasElement.prototype.getContext = () => null;
    w.caches = { keys: () => Promise.resolve(["old"]), delete: k => { gone.push(k); return Promise.resolve(true); }, open: () => Promise.reject(new Error("no")), match: () => Promise.resolve() }; } }).window;
  await sleep(1300); return { w, gone, wiz: w.document.getElementById("wiz"), dash: w.document.getElementById("dash") };
}
(async () => {
  const at = html.indexOf("\nfunction buildDash(){"), a = html.lastIndexOf("<script", at), b = html.indexOf("</script>", at);
  ok("the main program was found", at > 0 && a > 0 && b > at);
  const [good, bad] = await Promise.all([open(html), open(html.slice(0, a) + html.slice(b + 9), { gm_private_note: "\"mine\"" })]);
  ok("a newcomer meets the app, not a form", good.wiz.style.display === "none" && good.dash.style.display === "block" && !!good.w.P && good.w.P.example === true);
  const t = bad.wiz.textContent.replace(/\s+/g, " "), go = bad.w.document.getElementById("gmStartAgain");
  ok("a program that did not run is said plainly", /could not start here/.test(t) && /fault is ours/.test(t), t); ok("no question is asked that leads nowhere", !bad.wiz.querySelector("input,select") && !/of \d+\. Leave any blank/.test(t));
  ok("one button", !!go); go.click(); await sleep(100);
  ok("it clears the saved copy of the program and nothing of the person's", bad.gone.join() === "old" && bad.w.localStorage.getItem("gm_private_note") === "\"mine\"", bad.gone.join());
  console.log("test_no_dead_form: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
