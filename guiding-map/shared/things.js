/* SecuRAX shared device rail (owner 2026-12-26: "compatible with the future devices ... Home Assistant, a smart mirror, SixthSense, Samsung ... very
   little work to connect"). One small, neutral way in and out for anything that is not this screen: a remote, a clicker, a smart mirror, a home
   hub, a camera that reads a hand, a device built at home. A feature speaks to this rail once; each kind of device needs one thin adapter.

     out  SXThings.tell(thing, state)   what is happening now, in plain fields a lamp, a speaker or a mirror can show
     in   SXThings.ask(thing, action)   what a person at a device wants: only the actions the feature offered with offer()

   Rules that do not bend:
   - A device may pause, move on, go back or stop. It can NEVER start a workout or say the mat is down: a person says that, on a screen.
   - The state names no person and carries no health answer, no history, no money. SAFE is the whole list of fields that may leave.
   - Nothing leaves this device by itself. The rail lives inside the browser on one device and one address (same origin). A bridge to a home hub is a
     separate, chosen connection, with its own threat model first (governance/immersive.json says what each still needs).
   Open standards: W3C Web of Things for the description, Home Assistant's MQTT device discovery for the home. Samsung SmartThings, Matter, Alexa and
   Google Home are reached through the home hub, not one by one. Held by tests/test_things.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXThings) return;
  var T = window.SXThings = {}, offers = {}, last = {}, listeners = [], chan = null, NAME = "securax.things/1";

  T.SAFE = ["thing", "running", "step", "title", "words", "count", "of", "tip", "progress"];
  T.ACTIONS = { pause: "Pause, or go on", next: "Skip to the next part", back: "Back to the start of this part", hurt: "Something hurts: stop everything", stop: "End it" };
  // Only the listed fields, as short text or numbers. Whatever else a feature passes by mistake stays here. Pure.
  T.clean = function (s) { var o = {}; T.SAFE.forEach(function (k) { var v = s && s[k]; if (typeof v === "boolean" || (typeof v === "number" && isFinite(v))) o[k] = v; else if (typeof v === "string") o[k] = v.slice(0, 120); }); return o; };

  // ── In the page and between this device's own windows (a mirror's second screen, a small local bridge) ──
  function open() { if (chan || typeof BroadcastChannel === "undefined") return; try { chan = new BroadcastChannel(NAME); chan.onmessage = function (e) { var d = e.data || {}; if (d.ask && typeof d.thing === "string") T.ask(d.thing, d.ask); else if (d.hello) Object.keys(last).forEach(function (k) { chan.postMessage({ state: last[k] }); }); }; if (chan.unref) chan.unref(); } catch (e) { chan = null; } }
  T.offer = function (thing, fns) { offers[thing] = fns || {}; open(); };
  T.withdraw = function (thing) { if (last[thing]) T.tell(thing, { running: false, step: "off" }); delete offers[thing]; delete last[thing]; if (!Object.keys(offers).length && chan) { chan.close(); chan = null; } };
  // Said only when something changed, so a lamp or a slow bridge is never flooded.
  T.tell = function (thing, state) { var s = T.clean(state); s.thing = String(thing); if (JSON.stringify(last[thing]) === JSON.stringify(s)) return false; last[thing] = s; listeners.slice().forEach(function (f) { try { f(s); } catch (e) {} }); if (chan) try { chan.postMessage({ state: s }); } catch (e) {} return true; };
  T.listen = function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; };
  T.ask = function (thing, action) { var o = Object.prototype.hasOwnProperty.call(offers, thing) && offers[thing]; if (!o || !Object.prototype.hasOwnProperty.call(T.ACTIONS, action) || typeof o[action] !== "function") return false; o[action](); return true; };

  // ── Ready-made ways in ──
  // A TV remote, a presenter's clicker, a page-turner pedal, a keyboard: they all arrive as keys. Not the headphone button: it runs the person's music.
  T.key = function (e) { if (!e || e.ctrlKey || e.altKey || e.metaKey) return ""; return { ArrowRight: "next", PageDown: "next", ArrowLeft: "back", PageUp: "back", MediaPlayPause: "pause", " ": "pause", k: "pause", ".": "pause" }[e.key] || ""; };
  // A hand seen by a camera (a mirror, a SixthSense-style wearable): the names Google's open MediaPipe gives. Sure and held, or it is not a wish.
  // A flat palm stops first and asks later. Nothing here can end or start a workout by a stray wave.
  T.gesture = function (name, score, heldMs) { return score >= 0.7 && heldMs >= 600 ? { Open_Palm: "pause", Thumb_Up: "next", Thumb_Down: "hurt" }[name] || "" : ""; };

  // ── Ready-made descriptions for the other side. Pure: they send nothing. ──
  T.describe = function (thing, title) {   // W3C Web of Things, Thing Description 1.1
    var p = {}, a = {}; T.SAFE.forEach(function (k) { p[k] = { type: { running: "boolean", progress: "number" }[k] || "string", readOnly: true, observable: true, forms: [{ href: "state", op: ["readproperty", "observeproperty"] }] }; }); Object.keys(T.ACTIONS).forEach(function (k) { a[k] = { title: T.ACTIONS[k], safe: false, idempotent: k !== "pause", forms: [{ href: "ask/" + k, op: "invokeaction" }] }; });
    return { "@context": "https://www.w3.org/2022/wot/td/v1.1", id: "urn:securax:" + thing, title: title, securityDefinitions: { token: { scheme: "bearer" } }, security: "token", properties: p, actions: a };
  };
  T.homeAssistant = function (thing, title, id) {   // one retained message on the topic makes the device and its buttons appear by themselves
    id = String(id).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40); var base = "securax/" + id + "/" + thing, u = "securax_" + id + "_" + thing + "_", c = {};
    c[u + "running"] = { p: "binary_sensor", name: "Running", unique_id: u + "running", value_template: "{{ 'ON' if value_json.running else 'OFF' }}" };
    [["words", "Say"], ["count", "Count"], ["title", "Now"]].forEach(function (x) { c[u + x[0]] = { p: "sensor", name: x[1], unique_id: u + x[0], value_template: "{{ value_json." + x[0] + " | default('') }}" }; });
    Object.keys(T.ACTIONS).forEach(function (k) { c[u + k] = { p: "button", name: T.ACTIONS[k], unique_id: u + k, command_topic: base + "/ask", payload_press: k }; });
    return { topic: "homeassistant/device/securax_" + id + "_" + thing + "/config", retain: true, state_topic: base + "/state", payload: { dev: { ids: ["securax_" + id + "_" + thing], name: title, mf: "SecuRAX" }, o: { name: "SecuRAX" }, state_topic: base + "/state", cmps: c } };
  };
})();
