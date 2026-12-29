// My emergency page (owner 2026-12-28, queue one-emergency-page): it knows which codes exist, says the one thing to put right, proves a saved copy by having
// it typed back, and never holds, prints or syncs a code. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 260)))); };
const W = new Function("window", fs.readFileSync(path.join(D, "ways.js"), "utf8") + ";return window.SXWays")({}), now = Date.parse("2026-12-29T12:00:00"), v = W.WAYS.find(w => w.id === "vault"), pw = W.WAYS.find(w => w.id === "pw"), pr = (w, k) => W.problem(w, k, now);
ok("a code nobody kept comes first", pr(pw, {}).p === 0); ok("a password manager's own password kept only inside it does not count", /inside what it opens/.test(pr(pw, { at: ["pw"], ok: "2026-12-01" }).t));
ok("three codes want three places", pr(v, { at: ["home", "locker"], ok: "2026-12-01" }).p === 1 && !pr(v, { at: ["home", "locker", "person"], ok: "2026-12-01" }));
ok("kept is not the same as tried", pr(pw, { at: ["home"] }).a === "try"); ok("a try grows old", /months ago/.test(pr(pw, { at: ["home"], ok: "2026-05-01" }).t) && pr(pw, { at: ["home"], ok: "2026-12-01" }) === null); ok("what is not used asks for nothing", pr(pw, { off: 1 }) === null);
const rs = W.rows({ backup: true }, { ways: { mail: { at: ["home"] }, pw: { at: ["home"] }, backup: { at: ["home"], w: "Blue folder" } }, own: [{ id: "own1", n: "Fake safe <b>", o: "Fake papers" }] }, now);
ok("only what exists is asked about", rs.map(r => r.w.id).join() === "mail,pw,backup,own1", rs.map(r => r.w.id).join()); ok("the first to put right is what is kept nowhere", W.next(rs).w.id === "own1");
ok("everything in one place is said aloud", W.basket(rs.slice(0, 3)) === "home" && W.basket(rs.slice(0, 2)) === "");
const page = W.paper(rs, "2026-12-29"); ok("the paper says where, and is plain text", /Blue folder/.test(page) && /holds no code/.test(page) && !/Fake safe <b>/.test(page)); ok("the paper leaves a line to fill where a place is not known", /_{10}/.test(page));
for (const c of ["ABCD-EFGH-JKLM", "abcd1234efgh", "my pin 998877"]) ok("refused as a place: " + c, W.codeLike(c)); for (const c of ["Blue folder, second shelf", "With my sister in Pune", "Locker 42, State Bank"]) ok("a place is a place: " + c, !W.codeLike(c));
const ops = fs.readFileSync(path.join(D, "ops.js"), "utf8"); ok("it stays on the device (gm_private_ never syncs)", /S_\("gm_private_ways"/.test(ops)); ok("the part itself reads no code and calls nobody", !/localStorage|fetch\(|XMLHttp/.test(fs.readFileSync(path.join(D, "ways.js"), "utf8")));
const dom = new JSDOM(fs.readFileSync(path.join(D, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://own.example/", beforeParse(w) { w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_sync_od_bkphrase", JSON.stringify("FAKE-FAKE-2345-FAKE-6789")); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; } });
const w = dom.window, d = w.document, wait = ms => new Promise(r => setTimeout(r, ms)), tap = (x, a) => d.querySelector('#sxWays [data-w="' + x + '"]' + (a ? '[data-a="' + a + '"]' : "")).click(), text = () => d.getElementById("sxWays").textContent;
(async () => {
  await wait(1500); const el = d.createElement("script"); el.textContent = fs.readFileSync(path.join(D, "ways.js"), "utf8"); d.head.appendChild(el); w.gmWaysOpen();
  ok("one thing to do", d.querySelectorAll("#sxWays .btn-p").length === 1 && /0 of 3 ways back/.test(text()), text());
  tap("at", "backup"); d.getElementById("sxWaysW").value = "FAKE-FAKE-2345-FAKE"; tap("tick", "home"); tap("save"); ok("the code itself is refused", /looks like the code itself/.test(text()) && !w.localStorage.getItem("gm_private_ways"));
  d.getElementById("sxWaysW").value = "Blue folder"; tap("save"); ok("the place is kept", /"at":\["home"\]/.test(w.localStorage.getItem("gm_private_ways")));
  tap("at", "backup"); tap("home"); w.SXWays.open(); w.gmWaysOpen(); d.querySelector('#sxWays [data-a="backup"]').click(); tap("home");
  const k = JSON.parse(w.localStorage.getItem("gm_private_ways")); k.ways.mail = { off: 1 }; k.ways.pw = { off: 1 }; w.localStorage.setItem("gm_private_ways", JSON.stringify(k)); w.gmWaysOpen(); tap("try", "backup");
  d.getElementById("sxWaysT").value = "FAKE-FAKE-2345-FAKE-6788"; tap("check"); await wait(50); ok("a wrong copy is not believed", /not the same/.test(text()) && !JSON.parse(w.localStorage.getItem("gm_private_ways")).ways.backup.ok);
  d.getElementById("sxWaysT").value = "fake fake 2345 fake 6789"; tap("check"); await wait(50); ok("the right one is, spaces and small letters too", /you would get back in/.test(text()) && !!JSON.parse(w.localStorage.getItem("gm_private_ways")).ways.backup.ok, text());
  ok("what was typed is kept nowhere", !/2345/.test(w.localStorage.getItem("gm_private_ways"))); tap("at", "backup"); tap("tick", "locker"); tap("save"); ok("a copy in a new place has not been tried yet", /Never tried/.test(text()));
  console.log("test_ways: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
