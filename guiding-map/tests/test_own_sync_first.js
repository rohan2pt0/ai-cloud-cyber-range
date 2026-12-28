// test_own_sync_first (queue sovereign-fewer-parts): a person whose devices are already in step through their own machine is not advised to add a cloud
// company. OneDrive stays there as a spare route under one line; with no machine of their own nothing changes. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(own) {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://x.test/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    w.fetch = () => Promise.reject(new Error("offline")); w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, addListener() {} }));
    w.localStorage.setItem("gm_ms_cfg", JSON.stringify({ id: "test-client-id" })); w.localStorage.setItem("gm_ms_tok", JSON.stringify({ access_token: "t", refresh_token: "r", expires_at: Date.now() + 36e5 }));
    if (own) w.localStorage.setItem("gm_sync_cfg", JSON.stringify({ url: "https://home.test/sync", key: "fake", user: "me" })); } }).window;
  await sleep(700); w.goTab("ops"); await sleep(100); const d = w.document, i = d.getElementById("odPass"), box = i && i.parentNode; return { fold: d.getElementById("odSpare"), pass: i, text: box ? box.textContent : "" };
}
(async () => {
  const [mine, none] = await Promise.all([open(true), open(false)]);
  ok("with a machine of your own, OneDrive is one closed line", mine.fold && !mine.fold.open && /optional/.test(mine.fold.querySelector("summary").textContent) && mine.fold.contains(mine.pass));
  ok("and it is not recommended, nor the filled button", !/recommended/.test(mine.text) && mine.fold && !mine.fold.querySelector(".btn-p"), mine.text);
  ok("with none, it is offered as before", none.pass && !none.fold && /recommended/.test(none.text), none.text);
  console.log("test_own_sync_first: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
