// test_undo_every_removal (owner 2026-12-31: "I clicked on it accidentally, I wished to check what it is ... add some friction depending on how impactful
// such activity is and always leave some ways to undo it for certain time"). Every removal is listed in governance/removals.json with its level, does what
// its line says, and can be put back. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const reg = JSON.parse(fs.readFileSync(path.join(M, "..", "governance", "removals.json"), "utf8")), R = reg.removals;
const html = fs.readFileSync(path.join(M, "index.html"), "utf8"), src = fs.readFileSync(path.join(M, "ops.js"), "utf8") + "\n" + html.slice(0, html.indexOf("window.GM_I18N = {"));

// 1. Nothing that takes away goes unlisted, and each does what its level says.
const NAME = /(?:^|\s|;)(?:window\.([A-Za-z]+)\s*=\s*(?:async\s*)?function|function\s+([A-Za-z]+))\s*\(/g, TAKES = /(Del|Delete|Remove|Drop|Forget|Erase|Reset|Off|Clear|Stop|Disable|Gone|Unlink|Wipe|Discard|EraseAsk)$|^(del|reset|remove|erase|wipe)[A-Z]/;
const body = {}; let m; while ((m = NAME.exec(src))) { const n = m[1] || m[2]; if (body[n]) continue; const at = src.indexOf(m[0].trim(), m.index), bol = src.lastIndexOf("\n", at) + 1, pad = src.slice(bol).match(/^ */)[0], line = src.slice(at, src.indexOf("\n", at)), even = (line.match(/\{/g) || []).length === (line.match(/\}/g) || []).length; body[n] = even ? line : src.slice(at, src.indexOf("\n" + pad + "}", at)); }
const shown = Object.keys(body).filter(n => TAKES.test(n) && (/^gm[A-Z]/.test(n) || new RegExp("(onclick|data-gm|data-onclick)=\\\\?[\"'][^\"]*\\b" + n + "\\b").test(src)));
ok("every removal is in the register", shown.every(n => R[n]), shown.filter(n => !R[n]));
ok("the register names nothing that is gone", Object.keys(R).every(n => body[n]), Object.keys(R).filter(n => !body[n]));
const lv = l => Object.keys(R).filter(n => R[n].level === l), asks = n => /gmConfirm\(|gmDlg\(|gmPrompt\(|confirm\(/.test(body[n]) || new RegExp("\\b" + n + ": \\[\"").test(src) || !!R[n].asks && new RegExp("<details class=\"" + R[n].asks + "\">[^\\n]*<p [^\\n]*\"" + n + "\"").test(src);   // or the explanation is what one opens to reach the button
const back = n => /gmTake\(|gmSnap\(|gmToastUndo\(/.test(body[n]);
ok("one tap means a way back", lv("undo").every(back), lv("undo").filter(n => !back(n)));
ok("costly means a question first", lv("ask").every(asks), lv("ask").filter(n => !asks(n)));
ok("and a way back too, or the reason why not", lv("ask").every(n => back(n) || R[n].no_undo), lv("ask").filter(n => !back(n) && !R[n].no_undo));
ok("for good means a typed word", lv("typed").every(n => /gmTypedConfirm\("ERASE"|Type ERASE/.test(body[R[n].same_as || n])));
const bare = lv("ask").filter(n => new RegExp("\\b" + n + ": \\[\"").test(src) && new RegExp("data-gm=\\\\?\"" + n + "\\b|\"[^\"\\n]*\\b" + n + "\\(\\)\"\\)").test(src));
ok("no button goes round the question", bare.length === 0, bare);
ok("every level is explained", Object.values(R).every(x => reg.levels[x.level] && x.what));

// 2. What a person meets.
const vc = new VirtualConsole(), errs = []; vc.on("jsdomError", e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: vc, beforeParse(w) {
  w.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; const L = w.localStorage;
  L.setItem("gm_mine_done", "true"); L.setItem("gm_quick_done", "true"); L.setItem("gm_ears", '{"hi":1}'); L.setItem("gm_cards", JSON.stringify([{ id: "a", name: "Fake One", stmt: 3 }, { id: "b", name: "Fake Two", stmt: 9 }, { id: "c", name: "Fake <b>Three</b>", stmt: 20 }])); } }).window;
const d = w.document, G = k => JSON.parse(w.localStorage.getItem(k) || "null"), undo = () => d.querySelector("#gmToastUndo button"), names = () => G("gm_cards").map(x => x.id).join("");
setTimeout(() => {
  try {
    w.gmCardsDel("b"); ok("a card goes in one tap", names() === "ac"); ok("the message says what went, with Undo beside it", /Fake Two/.test(d.getElementById("gmToastUndo").textContent) && undo().textContent === "Undo");
    undo().click(); ok("Undo puts it back where it was", names() === "abc", names()); ok("and nothing is left waiting", w.gmTakenCount() === 0 && w.localStorage.getItem("gm_undo_kept") === null);
    w.gmCardsDel("a"); w.gmCardsDel("c"); let c = G("gm_cards"); c.push({ id: "n", name: "Added later", stmt: 1 }); w.localStorage.setItem("gm_cards", JSON.stringify(c));
    ok("two wait", w.gmTakenCount() === 2); w.gmTakenOpen(); const rows = [...d.querySelectorAll("#gmTakenList li")];
    ok("Recently removed names both, and how long they stay", rows.length === 2 && /7 days left/.test(rows[0].textContent), rows.map(x => x.textContent).join("|"));
    ok("a name is shown as text, never run", !d.querySelector("#gmTakenList b") && /Fake <b>Three/.test(rows[0].textContent));
    [...rows[1].querySelectorAll("button")].find(b => /Put it back/.test(b.textContent)).click(); ok("the older one comes back alone; a later addition stays", names() === "abn", names());
    ok("the list redraws with what is left", d.querySelectorAll("#gmTakenList li").length === 1); [...d.querySelectorAll("#gmTakenList button")].find(b => /for good/.test(b.textContent)).click(); ok("for good asks once more", w.gmTakenCount() === 1); d.getElementById("gmYes").click(); ok("for good means gone", w.gmTakenCount() === 0 && names() === "abn"); w.gmClose();
    // changed since: the newer one is never overwritten
    w.gmCardsDel("b"); c = G("gm_cards"); c.push({ id: "b", name: "Fake Two, again", stmt: 11 }); w.localStorage.setItem("gm_cards", JSON.stringify(c)); w.gmPutBack(G("gm_undo_kept")[0].id); ok("one entered again is not doubled or changed back", G("gm_cards").filter(x => x.id === "b").length === 1 && G("gm_cards").find(x => x.id === "b").stmt === 11);

    // the button the owner tapped
    w.gmMenuSheet ? w.gmMenuSheet() : w.gmMenu && w.gmMenu(); const menu = d.body.textContent;
    ok("the old one-tap button is gone", !/Remove the language kept for speaking/.test(src));
    w.gmClose(); w.gmAskFirst("gmEarsForget"); const box = () => d.getElementById("gmAskFirst") && d.getElementById("gmAskFirst").parentNode, b = [...box().querySelectorAll("button")];
    ok("it says what it is, what goes and what stays", /turns your voice into words/.test(box().textContent) && /34 MB/.test(box().textContent) && /notes, your recordings/.test(box().textContent));
    ok("the main button keeps it", /btn-p/.test(b[0].className) && b[0].textContent === "Keep it" && !/btn-p/.test(b[1].className)); b[0].click(); ok("keeping changes nothing", !box() && G("gm_ears").hi === 1 && w.gmTakenCount() === 0);
    w.gmAskFirst("gmEarsForget"); d.getElementById("gmAskGo").click(); ok("removing hides it at once", Object.keys(G("gm_ears")).length === 0 && G("gm_undo_kept")[0].late === "ears"); undo().click(); ok("Undo brings it back with no connection", G("gm_ears").hi === 1);
    lv("ask").filter(n => new RegExp("\\b" + n + ": \\[\"").test(src)).forEach(n => { w.gmAskFirst(n); ok(n + " asks, and the first button changes nothing", box() && /^(Keep|Stay)/.test(box().querySelector(".btn-p").textContent)); w.gmClose(); });
    w.gmAskFirst("constructor"); ok("an unknown name opens nothing", !box());

    // goals live in memory as well
    w.S.okrs.push({ o: "Fake goal", krs: [{ k: "x", now: 1, target: 4 }] }); w.store("sovS", w.S); const n = w.S.okrs.length; w.delOKR(n - 1); d.getElementById("gmYes").click(); ok("a goal goes after a question", w.S.okrs.length === n - 1); undo().click(); ok("and comes back whole", w.S.okrs.length === n && w.S.okrs[n - 1].o === "Fake goal" && w.S.okrs[n - 1].krs.length === 1);

    // the way back closes, and holds little
    w.gmCardsDel("a"); let k = G("gm_undo_kept"); k[0].until = Date.now() - 1; w.localStorage.setItem("gm_undo_kept", JSON.stringify(k)); ok("after its time it cannot be put back, and is let go", w.gmPutBack(k[0].id) === false && w.localStorage.getItem("gm_undo_kept") === null && !names().includes("a"));
    for (let i = 0; i < 40; i++) w.gmTake("item " + i, ["gm_fake"], () => w.localStorage.setItem("gm_fake", String(i + 1))); ok("it never holds more than thirty", w.gmTakenCount() === 30);
    w.gmSnap("fake"); ok("what was removed is in no snapshot, sync or backup", !("gm_undo_kept" in G("gm_undo").data) && /\|gm_undo\|/.test(src.match(/function syncs\(k\)[^\n]*/)[0]));
    ok("a full device gives this up before anything a person wrote", /"gm_undo_kept"/.test(fs.readFileSync(path.join(M, "shared", "keep.js"), "utf8")));
    ok("no errors", errs.length === 0, errs.join("|"));
  } catch (e) { ok("the walk ends", false, e.stack); }
  console.log("test_undo_every_removal: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 700);
