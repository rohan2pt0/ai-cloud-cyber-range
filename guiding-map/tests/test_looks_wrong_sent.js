// "Something looks wrong here", slice 2 (owner 2026-12-07, queue device-self-report): signed in at your own address, the same few names and sizes go to your own machine, so nobody has to describe the fault.
// Anywhere else nothing is sent, and when the machine cannot take it the person is told what is true. Invented data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, ".."), html = fs.readFileSync(path.join(root, "index.html"), "utf8"), wait = ms => new Promise(r => setTimeout(r, ms));
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const open = async (door, answer) => { const sent = [], w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://home.example/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  if (door) w.document.cookie = "sx_door=1"; w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.scrollTo = () => {}; w.alert = () => {};
  w.fetch = (u, o) => { if (/looks-wrong/.test(u)) { sent.push([u, o]); return answer(); } return Promise.reject(new Error("offline")); }; } }).window; await wait(1200); w.gmLooksWrong(); await wait(60);
  const said = (w.document.getElementById("gmToast") || {}).textContent || "", rows = JSON.parse(w.localStorage.getItem("gm_looks_wrong") || "[]"); w.close(); return { sent, said, rows }; };
(async () => {
  const yes = () => Promise.resolve({ ok: true }), at = await open(true, yes), [u, o] = at.sent[0] || ["", {}];
  ok("signed in at your own address, it goes there, once", at.sent.length === 1 && u === "/door/looks-wrong" && o.method === "POST" && o.credentials === "same-origin", JSON.stringify(at.sent));
  ok("exactly the row that is kept here, nothing more", o.body === JSON.stringify(at.rows[0]) && Object.keys(at.rows[0]).sort().join() === "d,dpr,engine,h,off,tab,w", o.body); ok("and the person hears that it arrived", /your own server/.test(at.said), at.said);
  const py = fs.readFileSync(path.join(root, "../apps/front-door/doorsvc/main.py"), "utf8"); ok("the server takes the same keys", Object.keys(at.rows[0]).every(k => /\{"d", "tab", "engine", "w", "h", "dpr", "off"\}/.exec(py)[0].includes('"' + k + '"')));
  const no = await open(true, () => Promise.resolve({ ok: false })), off = await open(true, () => Promise.reject(new Error("offline"))); ok("when it did not arrive, that is said, and it is kept", [no, off].every(x => /Kept on this device/.test(x.said) && x.rows.length === 1), no.said + off.said);
  const away = await open(false, yes); ok("anywhere else nothing leaves the device", away.sent.length === 0 && away.rows.length === 1 && /Kept on this device/.test(away.said), JSON.stringify(away.sent));
  console.log("test_looks_wrong_sent: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
