// test290: the estate map (tools/estate_map.py, portal/estate-map.html) can be zoomed, panned and read on a phone
// (owner 2026-12-08: "I cannot zoom it or see it properly"). Holds: the zoom controls (+, -, fit) change the camera and
// fit brings it back; the wheel zooms about the cursor; a double tap on a node zooms to it; a tap on a node opens the
// detail sheet with its links and lights its neighbourhood; the sheet closes by Close, Back, Escape and a tap outside.
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const repo = path.join(__dirname, "..", "..");
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "emap-")), "estate-map.html");
cp.execFileSync("python3", [path.join(repo, "tools", "estate_map.py"), out], { stdio: "pipe" });
const html = fs.readFileSync(out, "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/estate-map.html" });
const tick = (ms) => new Promise(r => setTimeout(r, ms || 30));
const fire = (w, el, type, x, y, extra) => el.dispatchEvent(Object.assign(new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }), extra || {}));
setTimeout(async () => {
  const w = dom.window, d = w.document, M = w.EstateMap;
  try {
    ok("the map exposes its camera (window.EstateMap)", !!M && typeof M.view === "function");
    // 1. Zoom controls: three labelled buttons, each finger-sized in the CSS.
    for (const id of ["zin", "zout", "zfit"]) {
      const b = d.getElementById(id);
      ok(id + " is a labelled button", !!b && b.tagName === "BUTTON" && !!b.getAttribute("aria-label"));
    }
    ok("the zoom buttons are at least 44px", /\.zb\{[^}]*width:4[4-9]px/.test(html));
    M.fit(false); const k0 = M.view().k;
    d.getElementById("zin").click(); await tick(450);
    ok("+ zooms in", M.view().k > k0 * 1.2, M.view().k + " vs " + k0);
    d.getElementById("zout").click(); d.getElementById("zout").click(); await tick(450);
    ok("- zooms out", M.view().k < k0, M.view().k + " vs " + k0);
    d.getElementById("zfit").click(); await tick(450);
    ok("fit brings the whole map back", Math.abs(M.view().k - k0) < 1e-6 * k0 + 1e-9, M.view().k + " vs " + k0);
    // 2. The wheel zooms about the cursor: the world point under the cursor stays under it.
    const stage = d.getElementById("stage");
    const before = M.toWorld(200, 150);
    stage.dispatchEvent(new w.WheelEvent("wheel", { bubbles: true, cancelable: true, clientX: 200, clientY: 150, deltaY: -240 }));
    const after = M.toWorld(200, 150);
    ok("the wheel zooms in", M.view().k > k0, M.view().k);
    ok("the wheel keeps the point under the cursor", Math.abs(before.x - after.x) < 0.5 && Math.abs(before.y - after.y) < 0.5, JSON.stringify([before, after]));
    // 3. Drag on empty space pans.
    M.fit(false); const v1 = M.view();
    fire(w, stage, "pointerdown", 5, 5, { pointerId: 7, pointerType: "mouse" });
    fire(w, stage, "pointermove", 65, 45, { pointerId: 7, pointerType: "mouse" });
    await tick(140);                                              // a pause before release: no glide, the pan alone
    fire(w, stage, "pointerup", 65, 45, { pointerId: 7, pointerType: "mouse" });
    const v2 = M.view();
    ok("dragging empty space pans the map", Math.abs(v2.x - v1.x - 60) < 2 && Math.abs(v2.y - v1.y - 40) < 2, JSON.stringify([v1, v2]));
    // 4. A tap on a node opens the sheet with its links and lights its neighbourhood.
    M.fit(false);
    const n = M.node("svc:audit") || M.nodes().find(x => x.kind === "service");
    const s = M.toScreen(n.x, n.y);
    fire(w, stage, "pointerdown", s.x, s.y, { pointerId: 3, pointerType: "touch" });
    fire(w, stage, "pointerup", s.x, s.y, { pointerId: 3, pointerType: "touch" });
    await tick(20);
    const sheet = d.getElementById("sheet");
    ok("a tap on a node opens the sheet", M.isOpen() && sheet.classList.contains("open"));
    ok("the sheet names the node", sheet.textContent.indexOf(n.name) >= 0 || sheet.textContent.indexOf(n.label) >= 0);
    const links = sheet.querySelectorAll("button.link");
    ok("the sheet lists the node's links as buttons", links.length === M.neighbours(n.id).length && links.length > 0, links.length);
    const dimmed = M.nodes().filter(x => x._g.classList.contains("dim")).length;
    ok("the rest of the map dims", dimmed > 0 && dimmed === M.nodes().length - 1 - M.neighbours(n.id).length, dimmed);
    ok("the tapped node is lit", n._g.classList.contains("lit"));
    const xb = sheet.querySelector("button.x");
    ok("the sheet has a labelled Close button", !!xb && xb.getAttribute("aria-label") === "Close");
    // 4b. A link in the sheet moves to that node.
    const to = links[0].getAttribute("data-id"); links[0].click(); await tick(20);
    ok("a link in the sheet opens that node", M.selected() === to, M.selected());
    // 5. Close paths: Close, Escape, Back, a tap outside.
    xb && xb.click(); await tick(60);
    ok("Close closes the sheet", !M.isOpen());
    ok("closing clears the dimming", M.nodes().every(x => !x._g.classList.contains("dim")));
    M.select(n.id); await tick(20);
    d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await tick(60);
    ok("Escape closes the sheet", !M.isOpen());
    M.select(n.id); await tick(20);
    w.history.back(); await tick(120);
    ok("the phone's Back closes the sheet", !M.isOpen());
    M.select(n.id); await tick(20);
    let ex = 2, ey = 2;                                           // an empty spot: no dot within 60px
    for (let gy = 10; gy < 640 && ex === 2; gy += 20) for (let gx = 10; gx < 380; gx += 20) {
      if (M.nodes().every(m => { const q = M.toScreen(m.x, m.y); return Math.hypot(q.x - gx, q.y - gy) > 60; })) { ex = gx; ey = gy; break; } }
    fire(w, stage, "pointerdown", ex, ey, { pointerId: 9, pointerType: "touch" });
    fire(w, stage, "pointerup", ex, ey, { pointerId: 9, pointerType: "touch" });
    await tick(60);
    ok("a tap outside closes the sheet", !M.isOpen());
    // 6. A double tap on a node zooms to it.
    M.fit(false); const kf = M.view().k, s2 = M.toScreen(n.x, n.y);
    for (let i = 0; i < 2; i++) { fire(w, stage, "pointerdown", s2.x, s2.y, { pointerId: 11 + i, pointerType: "touch" }); fire(w, stage, "pointerup", s2.x, s2.y, { pointerId: 11 + i, pointerType: "touch" }); await tick(40); }
    await tick(500);
    ok("a double tap on a node zooms to it", M.view().k > kf * 1.5, M.view().k + " vs " + kf);
    // A person's second tap comes a fifth of a second later, when the map has glided and the dot is no longer under the finger (2026-12-29).
    M.close && M.close(); M.fit(false); await tick(400); const far = M.nodes().map(m => ({ m, q: M.toScreen(m.x, m.y) })).filter(o => o.q.x > 10 && o.q.x < 380 && o.q.y > 10 && o.q.y < 640).sort((a, b) => Math.hypot(b.q.x - 195, b.q.y - 320) - Math.hypot(a.q.x - 195, a.q.y - 320))[0], kg = M.view().k;
    for (let i = 0; i < 2; i++) { fire(w, stage, "pointerdown", far.q.x, far.q.y, { pointerId: 13 + i, pointerType: "touch" }); fire(w, stage, "pointerup", far.q.x, far.q.y, { pointerId: 13 + i, pointerType: "touch" }); if (!i) { const u = Date.now(); while (Date.now() - u < 5); await tick(180); } }
    await tick(500); ok("a double tap at a person's own pace zooms to the dot, wherever the map has glided", M.view().k > kg * 1.7, M.view().k + " vs " + kg);
    // 7. Two fingers pinch.
    M.fit(false); const kp = M.view().k;
    fire(w, stage, "pointerdown", 100, 200, { pointerId: 21, pointerType: "touch" });
    fire(w, stage, "pointerdown", 140, 200, { pointerId: 22, pointerType: "touch" });
    fire(w, stage, "pointermove", 180, 200, { pointerId: 22, pointerType: "touch" });
    fire(w, stage, "pointerup", 180, 200, { pointerId: 22, pointerType: "touch" });
    fire(w, stage, "pointerup", 100, 200, { pointerId: 21, pointerType: "touch" });
    ok("a pinch zooms", M.view().k > kp * 1.5, M.view().k + " vs " + kp);
    ok("the browser's own pinch is handed to the map", /touch-action:none/.test(html));
    ok("reduced motion is respected", /prefers-reduced-motion/.test(html));
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log(`test290 estate map zoom/sheet: ${P} passed, ${F} failed`); e.forEach(x => console.log("  ✗ " + x));
  process.exit(F ? 1 : 0);
}, 300);
