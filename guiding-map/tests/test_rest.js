// test_rest: Rest and sounds (owner 2026-12-26: "white noise app is the suggestion somewhere. Don't rely on things"). The sound is made here, has no
// seam and no harsh edge; the guided rest says each line once; watching the clock stops it; and the app no longer sends anyone elsewhere for either.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"); let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true"); w.HTMLMediaElement.prototype.play = function () { this._on = true; return Promise.resolve(); }; w.HTMLMediaElement.prototype.pause = function () { this._on = false; }; w.HTMLMediaElement.prototype.load = () => {}; w.URL.createObjectURL = b => { w.__blob = b; return "blob:x"; }; w.URL.revokeObjectURL = () => {}; } }), w = dom.window, d = w.document;
setTimeout(async () => {
  try {
    const R = w.SXRest, rate = 8000;
    for (const k of Object.keys(R.KINDS)) {
      const a = R.make(k, 12, rate), n = a.length; let top = 0, sum = 0, step = 0; for (let i = 0; i < n; i++) { top = Math.max(top, Math.abs(a[i])); sum += a[i] * a[i]; if (i) step = Math.max(step, Math.abs(a[i] - a[i - 1])); }
      ok(k + ": the right length, never clipped, never silent", n === 12 * rate && top <= 0.6001 && Math.sqrt(sum / n) > 0.04, [top, Math.sqrt(sum / n)]);
      ok(k + ": the end meets the beginning without a click", Math.abs(a[0] - a[n - 1]) <= step, [a[0] - a[n - 1], step]);
      let q = []; for (let s = 0; s < 12; s++) { let e = 0; for (let i = s * rate; i < (s + 1) * rate; i++) e += a[i] * a[i]; q.push(Math.sqrt(e / rate)); } ok(k + ": no sudden loud second", Math.max(...q) / Math.min(...q) < (k === "sea" ? 6 : 2.2), q.map(v => +v.toFixed(3)));
    }
    ok("an unknown sound is nothing", R.make("x") === null); const f = Buffer.from(R.wav(R.make("deep", 1, rate), rate)); ok("a real sound file", f.toString("latin1", 0, 4) === "RIFF" && f.readUInt32LE(40) === 16000 && f.length === 16044 && f.readUInt32LE(24) === rate);
    for (const g of Object.keys(R.GUIDES)) { const G = R.GUIDES[g], L = G.lines; ok(g + ": lines in order, with room to breathe, all before the end", L.every((x, i) => !i || x[0] - L[i - 1][0] >= 10) && L[L.length - 1][0] < G.secs, L.length); ok(g + ": short, plain lines", L.every(x => x[1].length < 90)); }
    ok("the moment is right", R.at("ground", 0).line === "" && R.at("ground", 21).i === 1 && R.at("ground", 120).done && R.at("none", 1) === null);
    const tap = s => d.querySelector("#gmRest " + s).click(), rest = () => d.getElementById("gmRest");
    w.gmRest(); w.gmRest(); ok("one screen, never two", d.querySelectorAll("#gmRest").length === 1); tap('[data-mins="60"]'); tap('[data-kind="rain"]'); const p = w.gmRest.now.player;
    ok("one tap plays it, for as long as chosen", p.playing && p.kind === "rain" && Math.abs(p.left() - 3600) < 5 && w.__blob.size > 1e6, p.left()); ok("and says so", /Playing/.test(d.querySelector(".rs-left").textContent)); tap('[data-rs="toggle"]'); ok("pause", !p.playing); tap('[data-rs="toggle"]'); tap('[data-rs="leave"]'); ok("it goes on while the app is used", !rest() && p.playing);
    w.gmRest(); ok("coming back shows it playing", d.querySelector('[data-kind="rain"]').getAttribute("aria-checked") === "true"); p.until = Date.now() - 1; await new Promise(r => setTimeout(r, 1300)); ok("it stops by itself at the time", !p.playing && !p.kind);
    tap('[data-guide="ground"]'); const st = w.gmRest.now.step; st(3); ok("the guided rest shows its line", /feet on the floor/.test(d.querySelector(".rs-line").textContent)); st(200); ok("and ends on its own, in silence", !w.gmRest.now.guide() && !p.playing && !!rest()); tap('[data-rs="close"]'); ok("Close closes and stops", !rest() && !p.playing);
    w.gmRest(); d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); ok("Escape closes", !rest());
    ok("nobody is sent to another app or a video site for this", !/White-noise fan or app|free YouTube\) on heavy/.test(html)); ok("Find knows it by the words people use", /white noise[^"]*yoga nidra/.test(html));
    w.goTab("guide"); ok("the calm guide opens it", !!d.querySelector('.guide-card [data-gm="gmRest"]'));
  } catch (e) { F++; console.log("FAIL threw " + e.stack.slice(0, 400)); }
  console.log("test_rest: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
