// Tries again by itself, so nobody has to sit and press: a little longer between each try, and the page opens the moment it is there.
(function () {
  var n = 0, s = document.getElementById("s"), name = /^\/theatre/.test(location.pathname) ? "The Theatre" : /^\/range/.test(location.pathname) ? "The cyber range" : "", h = document.querySelector("h1"); if (name && h) h.textContent = name + " is waking up";
  function look() { n++; if (s) s.textContent = "Looking again\u2026"; fetch(location.href, { cache: "no-store", redirect: "manual" }).then(function (r) { if (r.status < 500 && r.status !== 429) location.reload(); else rest(); }, rest); }
  function rest() { if (s) s.textContent = n > 12 ? "Still resting. It is all right to come back later." : "It tries again by itself. You can leave this open."; setTimeout(look, Math.min(30000, 4000 + n * 2000)); }
  rest(); window.addEventListener("online", look);
})();
