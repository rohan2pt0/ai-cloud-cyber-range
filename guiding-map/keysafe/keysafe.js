/* The vault page (governance/keys_door.py, reached as /keys on this same address through the private network). It sends a secret once and
   never gets one back. Text is always set as text. Nothing typed or shown here is kept by the page. */
(function () {
  "use strict";
  var V = null, asked = false;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function say(t, bad) { var s = $("say"); s.hidden = !t; s.textContent = t || ""; s.className = bad ? "say bad" : "say"; }
  function call(body) {
    return fetch("/keys", body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" } : { cache: "no-store" })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); return j; }); });
  }
  function why(e) { return e instanceof TypeError || e instanceof SyntaxError ? "Your server did not answer. If you are away from it, check that Tailscale is on." : e.message; }
  function fail(e) { say(why(e), true); }
  var NICE = { OPENCODE_GO_API_KEY: "OpenCode Go", OPENROUTER_API_KEY: "OpenRouter", GEMINI_API_KEY: "Google AI Studio", DEEPSEEK_API_KEY: "DeepSeek" };
  function nice(n) {
    return NICE[n] || n.replace(/_/g, " ").toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); })
      .replace(/\b(api|github|aws|id|url)\b/gi, function (w) { return w.toLowerCase() === "github" ? "GitHub" : w.toUpperCase(); });
  }

  function draw() {
    var st = V.breakglass.state, box = $("status"), some = V.secrets.length || V.backupKey; box.textContent = "";
    var ask = { none: some ? "Make them now" : "", untested: "Prove your codes", due: "Try your codes again" }[st];
    var h = el("h2"); h.appendChild(el("span", "dot " + (st === "ok" ? "up" : ask ? "down" : "checking")));
    h.appendChild(el("span", null, st === "ok" ? "Safe, even if this server is lost" : st === "none" ? (ask ? "One thing is missing" : "Your vault is ready") : "Almost safe")); box.appendChild(h);
    box.appendChild(el("p", null, st === "ok" ? "Two of your three codes bring everything back. Last tried " + V.breakglass.tested + "."
      : st === "none" ? (ask ? "Right now only this server can open the vault. Three emergency codes fix that." : "Add your first secret below.")
      : "Bring two of your codes and check that they open the vault."));
    if (ask) { var b = el("button", "btn", ask); b.type = "button"; b.addEventListener("click", function () { if (st === "none") makeCodes(false); else openTry(); }); box.appendChild(b); }
    $("bg-say").textContent = { none: "Not made yet", untested: "Made, never tried", due: "Time to try them again", ok: "Tried and working" }[st];
    var list = $("list"); list.textContent = "";
    V.secrets.forEach(function (s) {
      var r = el("div", "sx-row"), t = el("div"), x = el("button", "btn quiet", "Remove"); x.type = "button"; x.setAttribute("aria-label", "Remove " + nice(s.name));
      t.appendChild(el("b", null, nice(s.name))); t.appendChild(el("span", null, (s.last4 ? "ends " + s.last4 + " \u00b7 " : "") + "saved " + s.day));
      x.addEventListener("click", function () {
        if (x.textContent === "Remove") { x.textContent = "Tap again. It cannot come back"; setTimeout(function () { x.textContent = "Remove"; }, 4000); return; }
        call({ do: "remove", name: s.name }).then(load).then(function () { say(nice(s.name) + " is removed."); }).catch(fail);
      });
      r.appendChild(t); r.appendChild(x); list.appendChild(r);
    });
    $("rest").hidden = false;
  }
  function show(which) {
    ["status", "rest"].forEach(function (i) { $(i).hidden = !!which; });
    $("codes").hidden = which !== "codes"; $("try").hidden = which !== "try";
    if (which) window.scrollTo(0, 0);
  }
  function load() {
    return call().then(function (j) { V = j; if (night) { night.remove(); night = null; } show(""); draw(); })
      .catch(shut);
  }
  // It did not open: the night scene (shared/scene.css), and a quiet try every ten seconds, so it opens by itself when the server is back.
  var night = null;
  function shut(e) {
    show(""); $("rest").hidden = true; $("status").textContent = "";
    if (!night) {
      night = el("div", "sx-scene"); night.setAttribute("role", "status"); night.appendChild(el("h1", null, "The vault did not open")); night.appendChild(el("p"));
      night.appendChild(el("p", null, "Nothing is lost. It opens by itself when your server answers."));
      var d = el("div", "do"), b = el("button", "sx-go", "Try again"), a = el("a", null, "All apps"); b.type = "button"; a.href = "/hub.html";
      b.addEventListener("click", function () { b.textContent = "Trying\u2026"; load().then(function () { b.textContent = "Try again"; }); });
      d.appendChild(b); d.appendChild(a); night.appendChild(d); document.body.appendChild(night);
    }
    night.children[1].textContent = why(e);
    setTimeout(function () { if (night && !document.hidden) load(); }, 10000);
  }

  var WHERE = ["Keep in your password manager", "Write on paper, kept at home", "Give to someone you trust, or a bank locker"];
  function makeCodes(replace) {
    say("");
    call({ do: "codes", sure: replace ? "NEW" : "" }).then(function (j) {
      var ul = $("code-list"); ul.textContent = "";
      j.codes.forEach(function (c, i) {
        var li = el("li"), b = el("button", "btn quiet", "Copy"); b.type = "button";
        b.addEventListener("click", function () { navigator.clipboard.writeText(c).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Hold the code to copy it"; }); });
        li.appendChild(el("b", null, (i + 1) + ". " + WHERE[i])); li.appendChild(el("code", null, c)); li.appendChild(b); ul.appendChild(li);
      });
      show("codes");
    }).catch(fail);
  }
  $("codes-done").addEventListener("click", function () { $("code-list").textContent = ""; openTry(); });
  function openTry() { say(""); show("try"); }
  $("try-no").addEventListener("click", function () { $("try-form").reset(); say(""); load(); });
  $("try-form").addEventListener("submit", function (e) {
    e.preventDefault();
    call({ do: "try", codes: [$("t1").value, $("t2").value] }).then(function (j) {
      $("try-form").reset();
      return load().then(function () { say("They work. Those two codes open the whole vault" + (j.opens > 1 ? ": " + j.opens + " secrets." : ".")); });
    }).catch(fail);
  });
  $("go-codes").addEventListener("click", function () {
    var st = V.breakglass.state;
    if (st === "none") return makeCodes(false);
    if (st !== "ok") return openTry();
    if (asked) { asked = false; return makeCodes(true); }
    asked = true; $("bg-say").textContent = "Tap again to replace them. The old ones stop working.";
    setTimeout(function () { if (asked) { asked = false; $("bg-say").textContent = "Tried and working"; } }, 5000);
  });
  $("go-copy").addEventListener("click", function () {
    call({ do: "copy" }).then(function (j) {
      var a = el("a"), u = URL.createObjectURL(new Blob([j.file], { type: "application/octet-stream" }));
      a.href = u; a.download = "securax-vault.sealed"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
      say("A locked copy is in your downloads.");
    }).catch(fail);
  });

  $("a-kind").addEventListener("change", function () { $("a-name-l").hidden = !!$("a-kind").value; $("a-name").required = !$("a-kind").value; });
  $("add").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("a-kind").value || $("a-name").value, value = $("a-value").value;
    $("a-value").value = "";                                       // out of the page at once, saved or not
    call({ do: "add", name: name, value: value }).then(function () { $("adding").open = false; $("a-name").value = ""; return load(); }).then(function () { say("Locked away."); }).catch(fail);
  });
  load();
})();
