// One page of the app may use the camera, and it can reach no other address (threat model page-scanner). Two things need a camera: a page of paper, and a fingertip
// (scan.html#heart, threat model your-heart). Both live on this one page, so there is never a second door to the camera.
addEventListener("hashchange", () => location.reload());
if (location.hash === "#heart") {
  document.title = "Your heart"; document.querySelector('meta[name="description"]').content = "A true heart that beats with yours, music at its pace, and two minutes of slow breath."; document.querySelector('meta[name="theme-color"]').content = "#0b1018";
  const old = document.querySelector('link[rel="stylesheet"]'), sheets = ["clock/clock.css", "presence/presence.css", "heart/heart.css"].map(h => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; document.head.append(l); return new Promise(y => { l.onload = l.onerror = y; }); });
  const main = document.createElement("main"), top = document.createElement("div"), x = document.createElement("a"), p = document.createElement("div"), h = document.createElement("h1"); top.className = "top"; x.className = "ic"; x.id = "x"; x.href = "./"; x.textContent = "✕"; x.setAttribute("aria-label", "Close"); p.id = "p"; h.textContent = "Your heart"; p.append(h); top.append(x); main.append(top, p);
  document.body.replaceChildren(main); Promise.all(sheets).then(() => old.remove()); import("../heart/heart.js");
} else import("./scan.js").catch(() => { document.getElementById("say").textContent = "The scanner needs a connection the first time. Try again when you are online."; });
