/* Theatre, the photos: one picture on a dark screen. Swipe or use the arrows; pinch, double tap or the wheel to look closer; the exact original comes in when you do. */
(function () {
  "use strict";
  var L = window.TL, U = window.TU, h = U.h, btn = U.btn, box = document.getElementById("photo"), list = [], at = -1, ctx = {}, ui = null, z = 1, x = 0, y = 0, touch = {}, moved = false, show = 0, idle = 0, before = null, then = null;
  function t() { return list[at]; }
  function put(anim) { if (!ui) return; ui.img.style.transition = anim ? "transform .22s cubic-bezier(.2,.7,.2,1)" : "none"; ui.img.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + z + ")"; box.classList.toggle("near", z > 1); }
  function hold() { var r = ui.img, w = Math.max(0, (r.clientWidth * z - box.clientWidth) / 2), g = Math.max(0, (r.clientHeight * z - box.clientHeight) / 2); x = Math.max(-w, Math.min(w, x)); y = Math.max(-g, Math.min(g, y)); }
  // look closer at the point under the finger, and fetch the original once the screen copy would show its limits
  function zoom(to, cx, cy, anim) { to = Math.max(1, Math.min(8, to)); var px = cx - box.clientWidth / 2, py = cy - box.clientHeight / 2; x = px - (px - x) * to / z; y = py - (py - y) * to / z; z = to; if (z === 1) x = y = 0; else sharp(); hold(); put(anim); wake(); }
  function sharp() { var p = t(), i = ui.img; if (i.dataset.full || L.screen(p) === L.url(p.id, p.original) || U.pref.get("saver", false)) return; i.dataset.full = "1"; var n = new Image(); n.src = L.url(p.id, p.original); (n.decode ? n.decode() : Promise.reject()).then(function () { if (ui && ui.img === i) i.src = n.src; }).catch(function () {}); }
  function step(d) { var i = at + d; if (i < 0 || i >= list.length) { if (show && i >= list.length) i = 0; else { x = 0; put(true); return; } } at = i; pic(d); }
  function pic(d) {
    var p = t(), i = h("img", { alt: p.title, draggable: "false", src: L.screen(p) }); z = 1; x = y = 0; if (ui.img) ui.img.remove(); ui.img = i; ui.stage.append(i); if (d) i.classList.add(d > 0 ? "inr" : "inl");
    i.addEventListener("error", function () { if (!i.dataset.once) { i.dataset.once = "1"; i.src = L.url(p.id, p.original); } });
    var loved = ctx.me().loved.indexOf(p.id) >= 0; ui.name.textContent = p.auto ? L.day(p.when) || p.title : p.title; ui.sub.textContent = [p.auto ? "" : L.day(p.when), p.album, (at + 1) + " of " + list.length].filter(Boolean).join(" · ");
    ui.acts.replaceChildren.apply(ui.acts, [heart(p, loved), h("a", { "class": "ib", href: L.url(p.id, p.original) + "?dl=1", "aria-label": "Download the original", title: "Download the original" }, U.icon("down")), ctx.edit ? btn("Change or remove", "edit", function () { then = function () { ctx.edit(p); }; close(); }) : null].filter(Boolean));
    ui.prev.disabled = at === 0; ui.next.disabled = at === list.length - 1; [at + 1, at - 1].forEach(function (k) { if (list[k]) new Image().src = L.screen(list[k]); });
  }
  function heart(p, on) { var b = btn(on ? "Loved" : "Love this photo", "heart", function () { ctx.keep({ id: p.id, "do": "loved", on: !on }); b.replaceWith(heart(p, !on)); }, on ? "on" : ""); b.setAttribute("aria-pressed", String(on)); return b; }
  function slides(on) { clearInterval(show); show = on ? setInterval(function () { if (!document.hidden && z === 1) step(1); }, 5000) : 0; U.set(ui.slide, on ? "pause" : "play", on ? "Stop the slide show" : "Slide show"); if (on && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { if (show) before = w; else w.release(); }).catch(function () {}); else if (before) { before.release(); before = null; } wake(); }
  function wake() { box.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(function () { if (ui && !box.querySelector(":focus-visible")) box.classList.add("idle"); }, show ? 1800 : 4000); }
  function open(p, all, o) {
    list = all; at = Math.max(0, all.indexOf(p)); ctx = o; ui = { from: document.activeElement, stage: h("div", { "class": "stage" }), name: h("b"), sub: h("small"), acts: h("div", { "class": "row acts2" }), prev: btn("The photo before", "back", function () { step(-1); }, "side l"), next: btn("The next photo", "back", function () { step(1); }, "side r flip"), slide: btn("Slide show", "play", function () { slides(!show); }) };
    var shut = btn("Close", "x", close); box.replaceChildren(ui.stage, h("div", { "class": "over row" }, [shut, h("span", { "class": "tx" }, [ui.name, ui.sub]), ui.slide, ui.acts]), ui.prev, ui.next); box.hidden = false; document.body.classList.add("playing"); history.pushState({ photo: 1 }, ""); addEventListener("popstate", gone); pic(0); wake(); shut.focus({ preventScroll: true });
  }
  function close() { if (history.state && history.state.photo) history.back(); else gone(); }
  function gone() { if (!ui) return; removeEventListener("popstate", gone); clearInterval(show); show = 0; if (before) { before.release(); before = null; } clearTimeout(idle); var f = ui.from; ui = null; box.hidden = true; box.replaceChildren(); document.body.classList.remove("playing"); if (f && f.isConnected) f.focus({ preventScroll: true }); ctx.closed(); var go = then; then = null; if (go) go(); }
  // fingers: one moves or turns the page, two look closer, two quick taps do it at once, a pull down closes
  var tap = 0, tapT = 0, d0 = 0, z0 = 1, m0 = null;
  function pts() { return Object.keys(touch).map(function (k) { return touch[k]; }); }
  function gap(p) { return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  box.addEventListener("pointerdown", function (e) { if (e.target.closest("button,a")) return; try { box.setPointerCapture(e.pointerId); } catch (q) {} touch[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }; var p = pts(); if (p.length === 1) moved = false; if (p.length === 2) { d0 = gap(p); z0 = z; moved = true; } });
  box.addEventListener("pointermove", function (e) { var c = touch[e.pointerId]; if (e.pointerType === "mouse") wake(); if (!c || !ui) return; var dx = e.clientX - c.x, dy = e.clientY - c.y; c.x = e.clientX; c.y = e.clientY; if (Math.hypot(c.x - c.sx, c.y - c.sy) > 10) moved = true; if (!moved) return; var p = pts(); if (p.length === 2) return zoom(z0 * gap(p) / (d0 || 1), (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2); x += dx; if (z > 1) { y += dy; hold(); } else if (Math.abs(c.x - c.sx) < Math.abs(c.y - c.sy)) { x = 0; y = Math.max(0, c.y - c.sy); } else y = 0; put(); });
  function up(e) {
    var c = touch[e.pointerId]; delete touch[e.pointerId]; if (!c || !ui || pts().length) return; if (z > 1 && moved) return;
    if (moved) { if (y > 110) return close(); var w = box.clientWidth, go = Math.abs(x) > Math.min(90, w * .18) ? x < 0 ? 1 : -1 : 0; if (go && list[at + go]) return step(go); x = y = 0; return put(true); }
    var now = Date.now(); clearTimeout(tapT); if (now - tap < 300) { tap = 0; return zoom(z > 1 ? 1 : 2.5, c.x, c.y, true); } tap = now; tapT = setTimeout(function () { if (ui) box.classList.contains("idle") ? wake() : box.classList.add("idle"); }, 300);
  }
  box.addEventListener("pointerup", up); box.addEventListener("pointercancel", function (e) { delete touch[e.pointerId]; if (ui && z === 1) { x = y = 0; put(true); } });
  box.addEventListener("wheel", function (e) { if (!ui) return; e.preventDefault(); zoom(z * Math.exp(-e.deltaY / 300), e.clientX, e.clientY); }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (!ui) return; var k = e.key; wake(); if (k === "Escape") close(); else if (k === "ArrowRight") step(1); else if (k === "ArrowLeft") step(-1); else if (k === "+" || k === "=") zoom(z * 1.5, box.clientWidth / 2, box.clientHeight / 2, true); else if (k === "-") zoom(z / 1.5, box.clientWidth / 2, box.clientHeight / 2, true); else if (k === "Home") { at = 0; pic(0); } else if (k === "End") { at = list.length - 1; pic(0); }
    else if (k === "Tab") { var f = [].filter.call(box.querySelectorAll("button:not(:disabled),a"), function (b) { return b.offsetParent; }), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } return; } else if (k === " " && !/BUTTON|A/.test(e.target.tagName)) slides(!show); else return; if (k !== " ") e.preventDefault();
  });
  window.TH = { open: open, close: close, slides: function () { slides(true); }, get now() { return ui ? t() : null; } };
})();
