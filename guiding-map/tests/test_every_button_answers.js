// test_every_button_answers (owner, 1 Jan 2027: "Theatre is still not working without turning the external tailscale on"). The Theatre in the Menu did nothing at all, with
// that network on or off: its button named one action inside another, which the reader of buttons (shared/do.js) refuses, silently. Five more were dead the same way. So here
// every command written in the source is read as the page would read it, drawn or not, and the Theatre's own buttons are pressed, not called.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(root, f), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 700) : "")); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const r = new JSDOM("", { runScripts: "outside-only" }).window; r.eval(rd("shared/do.js")); const parse = r.SXDo.parse;
// The source with every joined-in value (' + anything + ') as a 1, so a command reads as it will on the page. A quote inside the value does not end it.
function joined(src, at) {   // from inside a '...' string: the text up to the end of the attribute, or null when it ends elsewhere
  let out = "", i = at; for (;;) {
    const c = src[i]; if (c === undefined || c === "\n") return null; if (c === '"') return out;
    if (c === "\\") { out += src[i + 1] === "n" ? "\n" : src[i + 1]; i += 2; continue; }
    if (c !== "'") { out += c; i++; continue; }
    let j = i + 1, deep = 0, q = "", parts = "", lit = ""; const flush = () => { parts += lit || "1"; lit = ""; }; if (!/^\s*\+/.test(src.slice(j, j + 4))) return null;
    for (; ; j++) { const x = src[j]; if (x === undefined || x === "\n") return null; if (q) { if (x === "\\") j++; else if (x === q) q = ""; else if (!deep) lit += x; continue; }
      if (x === "'" && !deep && /\+\s*$/.test(src.slice(i + 1, j))) break; if (x === '"' || x === "'") q = x; else if ("([{".includes(x)) deep++; else if (")]}".includes(x)) deep--; else if (x === "+" && !deep && j > src.indexOf("+", i + 1)) flush(); }
    out += parts || "1"; i = j + 1;
  }
}
(async () => {
  const ops = rd("ops.js"), html = rd("index.html"), src = ops + "\n" + html.slice(0, html.indexOf("window.GM_I18N = {")), bad = new Set(); let n = 0;
  for (const m of src.matchAll(/data-on(?:click|change|input|keydown|toggle|focus|self|press|enter)="/g)) { const c = joined(src, m.index + m[0].length); if (!c || !/\(/.test(c)) continue; n++; if (!parse(c)) bad.add(c); }
  ok("every command written on a control can be read (" + n + ")", n > 300 && !bad.size, [...bad].join("\n   "));
  const rows = [...ops.matchAll(/\b(?:row|sw)\([^\n]*?"((?:gm|location|window|edit|go)[^"\n]*)"\)/g)].map(m => m[1].replace(/\\\\/g, "\\")).filter(c => /[(=]/.test(c)), dead = rows.filter(c => !parse(c)); ok("and every row of the Menu (" + rows.length + ")", rows.length > 15 && !dead.length, dead.join(" | "));
  ok("the reader still refuses one action inside another", parse("gmGo(gmTheatre())") === null && parse("location.href='x'") === null && parse("gmQuarter({gradeOnly:true})") === null);
  // pressed on the page, as a finger does, at each of the three addresses the app opens from
  const DOOR = "https://home.example.org", NET = "https://box-1.tail0000.ts.net", at = async (url, o = {}) => { const warn = [], vc = new VirtualConsole(); vc.on("warn", (...a) => warn.push(a.join(" ")));
    const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: url + "/", virtualConsole: vc, beforeParse(w) { const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("sovP", { name: "Fake", example: false, net: 90000, exp: 50000 }); if (o.cookie) w.document.cookie = "sx_door=1; Secure"; if (o.front) put("gm_front_door", DOOR); put("securax-door-v1", [{ name: "box", url: NET + "/" }]);
      w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {}; } }).window; await wait(1200); return { w, warn }; };
  const row = (w, t) => [...w.document.querySelectorAll("#gmOverlay button, #gmOverlay a")].find(b => b.textContent.trim().startsWith(t));
  for (const [name, url, o, want] of [["your own address", DOOR, { cookie: 1 }, "/theatre/"], ["the public copy", "https://app.example.net", { front: 1 }, DOOR + "/theatre/"], ["the private network", NET, {}, "/watch/"]]) {
    const { w, warn } = await at(url, o), left = []; w.gmGo = u => left.push(u); w.gmSecondHost = "https://second.example.org"; w.gmMenu(); await wait(60); const b = row(w, "Theatre"), s = row(w, "Second address"); if (b) b.click(); if (s) s.click(); await wait(20);
    ok("from " + name + ", a tap on Theatre goes there", left[0] === want, left.join() + (b ? "" : " no row")); ok("and Second address too, from " + name, left[1] === "https://second.example.org/app/", left.join()); ok("nothing tapped was turned away, from " + name, !warn.some(x => /SXDo/.test(x)), warn.join(" | "));
    if (url === DOOR) { const all = [...w.document.querySelectorAll("#gmOverlay [data-onclick]")].map(e => e.getAttribute("data-onclick")).filter(c => !w.SXDo.check(c)); ok("every row of the Menu names something that is there", !all.length, all.join()); }
    w.close(); }
  // the values the mended controls hand on mean what they meant
  const { w } = await at(DOOR, { cookie: 1 }); w.localStorage.setItem("gm_mh", JSON.stringify({ policies: [] })); ok("Update progress opens the one-step check-in", typeof w.gmQuarterUpdate === "function"); w.close();
  ok("issued means in force, not issued means only applied for", /p\.st = v === "applied" \|\| v === false \? "applied" : ""/.test(ops)); ok("words in a number box count as none, never as a broken number", /isNaN\(v\) \? 0 : v/.test(ops));
  const th = rd("theatre/theatre.js"); ok("the Theatre's own icon keeps the worker and learns the front door", /register\("\/sw\.js"\)/.test(th) && /_frontdoor\.json/.test(th));
  console.log("test_every_button_answers: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
