/* The front door's page: sign in with a passkey, add a device from a one-time link, see and remove devices. It keeps nothing on the device. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, enrol = (/^#enrol=([A-Za-z0-9_-]{20,100})$/.exec(location.hash) || [])[1] || "", inside = false,
    HOME = { theatre: "/theatre/", range: "/range/" }[(/(?:^|; )sx_to=(theatre|range)(?:;|$)/.exec(document.cookie) || [])[1]] || "/";   // where the sign-in leads: one of three places of this very door, never an address from outside
  if (location.hash) history.replaceState(null, "", location.pathname);   // the one-time code does not stay in the address or the history
  function bytes(t) { t = t.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(t + "===".slice((t.length + 3) % 4)), function (c) { return c.charCodeAt(0); }); }
  function text(b) { var s = ""; new Uint8Array(b).forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function say(t) { $("note").textContent = t || ""; }
  function ask(path, body) {
    return fetch("/door/" + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (r.ok) return j; var e = new Error(j.error || "The door did not answer. Try again in a minute."); e.code = r.status; e.ours = true; throw e; });
    });
  }
  function ready(o) {
    var k = o.publicKey; k.challenge = bytes(k.challenge); if (k.user) k.user.id = bytes(k.user.id);
    ["excludeCredentials", "allowCredentials"].forEach(function (n) { (k[n] || []).forEach(function (c) { c.id = bytes(c.id); }); });
    return { publicKey: k };
  }
  function answer(c) {
    var r = c.response, out = { clientDataJSON: text(r.clientDataJSON) };
    if (r.attestationObject) out.attestationObject = text(r.attestationObject);
    else { out.authenticatorData = text(r.authenticatorData); out.signature = text(r.signature); if (r.userHandle) out.userHandle = text(r.userHandle); }
    return { id: c.id, rawId: text(c.rawId), type: c.type, response: out, clientExtensionResults: {} };
  }
  function deviceName() { var u = navigator.userAgent; return /iPad|Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? "Android device" : /Windows/.test(u) ? "Windows computer" : /Mac/.test(u) ? "Mac" : "Computer"; }
  function why(e) {
    if (e.ours) return e.message;
    if (e.name === "InvalidStateError") return "This device is already added. Sign in with it.";
    if (e.name === "NotAllowedError") return enrol ? "Nothing was saved. Tap the button to try again." : "Not opened. Tap the button to try again. A new device needs a link from one you already use.";
    return "This did not work. Check your connection and try again.";
  }
  function go() {
    if (inside) { location.href = HOME; return; }
    if (!window.PublicKeyCredential) { say("This browser is too old for passkeys. Update it, or use another one."); return; }
    $("go").disabled = true; say("");
    var kind = enrol ? "enrol" : "signin";
    ask(kind + "/begin", enrol ? { code: enrol, name: deviceName() } : {}).then(function (o) { return enrol ? navigator.credentials.create(ready(o)) : navigator.credentials.get(ready(o)); })
      .then(function (c) { return ask(kind + "/finish", answer(c)); }).then(rise)
      .catch(function (e) { $("go").disabled = false; say(why(e)); if (e.code === 409 && enrol || e.name === "InvalidStateError") { enrol = ""; draw(); }
        // a link opened a second time, on the very device it added (owner 2026-12-29): the way in is one tap away, not another link
        else if (e.code === 403 && enrol) { enrol = ""; draw(); say("That link was already used or is too old. If you added this device before, sign in here. If not, make a new link."); } });
  }
  function lit(on) { document.body.classList.toggle("in", on); }
  function rise() {                                                        // the sun comes up while the app opens
    lit(true); document.body.classList.add("rise"); $("title").textContent = "Good to see you"; $("say").textContent = "";
    setTimeout(function () { location.href = HOME; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900);
  }
  function draw() {
    if (enrol) { $("title").textContent = "Make this device yours"; $("say").textContent = "From now on, your face, your finger or this device's code opens it."; $("gow").textContent = "Add this device"; }
    else { $("title").textContent = "Welcome back"; $("say").textContent = "Unlock it the way you unlock this device."; $("gow").textContent = "Sign in"; }
  }
  // drawn here, never by a web service; the style it carries for other pages is taken out, because this page allows none
  function code(link) { try { $("qr").innerHTML = window.SXQR.svg(link, "A code that adds one new device").replace(/ style="[^"]*"/, ""); } catch (e) { $("qr").textContent = ""; } }
  function when(t) { return new Date(t * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); }
  function again(e) { if (e.code === 403 || e.code === 401) { inside = false; lit(false); $("mine").hidden = true; draw(); say("Sign in once more, so we know it is you."); } else say(why(e)); }
  function show(me) {
    inside = true; lit(true); $("title").textContent = "You are in"; $("say").textContent = "Everything is where you left it."; $("gow").textContent = "Open SecuRAX"; $("mine").hidden = false; $("devices").textContent = "";
    me.devices.forEach(function (d) {
      var li = document.createElement("li"), t = document.createElement("span"), s = document.createElement("small"), b = document.createElement("button");
      t.textContent = d.name; s.textContent = d.id === me.device ? "This device" : "Last used " + when(d.used); t.appendChild(s); b.type = "button"; b.textContent = "Remove"; b.setAttribute("aria-label", "Remove " + d.name);
      b.onclick = function () { if (b.dataset.sure) ask("remove", { id: d.id }).then(load).catch(again); else { b.dataset.sure = "1"; b.textContent = "Tap again to remove"; } }; li.appendChild(t); li.appendChild(b); $("devices").appendChild(li);
    });
    $("events").textContent = ""; me.events.forEach(function (e) { var li = document.createElement("li"); li.textContent = when(e.at) + ": " + e.what; $("events").appendChild(li); });
  }
  function load() { return ask("me").then(show).catch(function () { inside = false; lit(false); $("mine").hidden = true; draw(); }); }
  $("go").onclick = go;
  $("add").onclick = function () { ask("code", {}).then(function (j) { $("link").hidden = false; $("url").value = j.link; code(j.link); $("link").scrollIntoView({ block: "center" }); }).catch(again); };
  $("share").onclick = function () { var u = $("url").value; if (navigator.share) navigator.share({ url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { say("Copied. Open it on the new device."); }); };
  $("out").onclick = function () { ask("signout", {}).then(function () { location.reload(); }).catch(again); };
  draw();
  if (!enrol) load();
  else ask("me").then(function (me) { enrol = ""; show(me); $("title").textContent = "This device is already yours"; }).catch(function () {});      // no second passkey for one that is in
})();
