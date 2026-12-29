// Share safely, the sender's page. It takes a paper chosen here, or one handed over by another part of the estate (the scanner, the PDF tools) through a local
// store on this device. It marks it, locks it, and only then sends it. What each link was for is remembered on this device alone: the machine never knows.
import { seal, newCode } from "/send/seal.js";
const $ = i => document.getElementById(i), DAYS = [[1, "Tomorrow"], [7, "In a week"], [30, "In a month"]], OPENS = [[1, "Once"], [5, "Five times"], [0, "Any number"]], KEEP = "sx_sent";
let paper = null, days = 7, opens = 5, made = null;
const size = n => n > 1048575 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB", say = t => { $("say").textContent = t; }, kept = () => { try { return JSON.parse(localStorage.getItem(KEEP) || "{}"); } catch (e) { return {}; } };
const chips = (el, rows, on, go) => el.replaceChildren(...rows.map(([v, t]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t; b.setAttribute("aria-pressed", v === on); b.onclick = () => go(v); return b; }));
const draw = () => { chips($("days"), DAYS, days, v => { days = v; draw(); }); chips($("opens"), OPENS, opens, v => { opens = v; draw(); }); };
const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name || ""), isPic = f => /^image\/(png|jpeg|webp)$/.test(f.type);
function take(f) {
  if (!f || !f.size) return; if (f.size > 24e6) return say("That is over 24 MB. Make it smaller first."); paper = f; $("pn").textContent = f.name || "Paper"; $("ps").textContent = size(f.size) + ". Tap to choose another"; $("how").hidden = false; $("ml").hidden = !(isPdf(f) || isPic(f)); $("done").hidden = true; $("make").hidden = false; say("");
}
// ---- the mark: words across every page, so a copy made for one purpose is not used for another ----
function tile(words, w, h) {   // drawn as a picture, so it can be in any language
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), z = Math.max(13, Math.min(w, h) / 24), line = words + "   \u00b7   "; x.translate(w / 2, h / 2); x.rotate(-Math.PI / 6); x.font = "600 " + z + "px system-ui, sans-serif"; x.fillStyle = "rgba(20,40,110,.24)"; x.textBaseline = "middle";
  const L = Math.hypot(w, h), s = line.repeat(Math.ceil(L * 1.3 / Math.max(1, x.measureText(line).width)) + 1); for (let y = -L / 2, i = 0; y < L / 2; y += z * 4.6, i++) x.fillText(s, -L * 0.65 - (i % 2) * z * 5, y); return c;
}
const png = (c, t) => new Promise((yes, no) => c.toBlob(b => b ? b.arrayBuffer().then(a => yes(new Uint8Array(a))) : no(new Error("mark")), t || "image/png", 0.9));
const lib = () => window.PDFLib ? Promise.resolve(window.PDFLib) : new Promise((yes, no) => { const s = document.createElement("script"); s.src = "/pdf/pdf-lib.min.js"; s.onload = () => yes(window.PDFLib); s.onerror = () => no(new Error("absent")); document.head.append(s); });
export async function mark(f, words) {
  if (isPic(f)) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d"); x.drawImage(im, 0, 0); x.drawImage(tile(words, c.width, c.height), 0, 0); URL.revokeObjectURL(u); return png(c, "image/jpeg"); }
  const L = await lib(), d = await L.PDFDocument.load(await f.arrayBuffer()), seen = {};
  for (const p of d.getPages()) { const b = p.getCropBox(), r = (p.getRotation().angle % 360 + 360) % 360, side = r % 180 === 90, w = Math.round(side ? b.height : b.width), h = Math.round(side ? b.width : b.height), k = w + "x" + h, im = seen[k] || (seen[k] = await d.embedPng(await png(tile(words, w * 2, h * 2)))), at = r === 90 ? [b.width, 0] : r === 180 ? [b.width, b.height] : r === 270 ? [0, b.height] : [0, 0]; p.drawImage(im, { x: b.x + at[0], y: b.y + at[1], width: w, height: h, rotate: L.degrees(r) }); }
  return d.save();
}
$("go").onclick = async () => {
  const words = $("ml").hidden ? "" : $("mark").value.trim(); $("go").disabled = true; say("Locking it on this device");
  try {
    let bytes = words ? await mark(paper, words) : new Uint8Array(await paper.arrayBuffer()), type = paper.type || (isPdf(paper) ? "application/pdf" : ""), name = paper.name || "paper"; if (words && isPic(paper)) { type = "image/jpeg"; name = name.replace(/\.\w+$/, "") + ".jpg"; }
    if (bytes.length > 25 * 1048576 - 400) throw new Error("big"); const code = $("ask").checked ? newCode() : "", s = await seal(bytes, name, type, code), r = await fetch("/send/new", { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-Send-Days": days, "X-Send-Opens": opens, "X-Send-Proof": s.proof }, body: s.file });
    if (r.status === 401) { location.href = "/door/"; return; } const j = await r.json(); if (!r.ok) throw new Error("say:" + j.error);
    made = location.origin + "/send/" + j.id + "#" + s.key + (code ? ".c" : ""); const k = kept(); k[j.id] = { n: name, w: words }; localStorage.setItem(KEEP, JSON.stringify(k));
    $("dt").textContent = "Ready: " + name; $("link").textContent = made; $("cd").hidden = !code; $("cv").textContent = code; $("make").hidden = true; $("done").hidden = false; $("share").hidden = !navigator.share; say(""); list();
  } catch (e) { const m = String(e.message); say(m.startsWith("say:") ? m.slice(4) : m === "big" ? "With the words on it, it is over 25 MB. Make it smaller first." : /encrypt/i.test(m) ? "That PDF has its own password, so nothing can be written on it. Leave the words empty and share it as it is." : m === "absent" ? "The part that writes on a PDF could not be fetched. Try again." : "That did not work. Nothing was shared."); }
  $("go").disabled = false;
};
$("share").onclick = () => navigator.share({ text: "A paper for you: " + made }).catch(() => {});
$("copy").onclick = () => navigator.clipboard.writeText(made).then(() => { $("copy").textContent = "Copied"; setTimeout(() => { $("copy").textContent = "Copy it"; }, 1800); }, () => { getSelection().selectAllChildren($("link")); });
$("again").onclick = () => { paper = null; days = 7; opens = 5; $("ask").checked = false; draw(); $("file").value = ""; $("mark").value = ""; $("how").hidden = true; $("done").hidden = true; $("make").hidden = false; $("pn").textContent = "Choose a paper"; $("ps").textContent = "PDF or picture, up to 24 MB"; };
async function list() {
  const r = await fetch("/send/mine").catch(() => null); if (!r || !r.ok) return; const rows = (await r.json()).sends, k = kept(), day = t => new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(t * 1000)); $("list").hidden = !rows.length;
  $("mine").replaceChildren(...rows.map(s => { const li = document.createElement("li"), t = document.createElement("span"), m = document.createElement("small"), b = document.createElement("button"), o = k[s.id] || {}; t.textContent = o.n || "Shared from another device"; m.textContent = (o.w ? o.w + ". " : "") + (s.opened ? "Opened " + (s.opened === 1 ? "once" : s.opened + " times") + ", last " + day(s.last) : "Not opened yet") + ". Ends " + day(s.until); t.append(m); b.type = "button"; b.className = "chip"; b.textContent = "Take back"; b.setAttribute("aria-label", "Take back " + (o.n || "this paper"));
    b.onclick = async () => { b.disabled = true; await fetch("/send/remove", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: s.id }) }); const z = kept(); delete z[s.id]; localStorage.setItem(KEEP, JSON.stringify(z)); list(); }; li.append(t, b); return li; }));
}
$("file").onchange = e => take(e.target.files[0]); draw(); list();
(async () => { try { const c = await caches.open("gm-share"), r = await c.match("/hand"); if (!r) return; await c.delete("/hand"); const b = await r.blob(); take(new File([b], decodeURIComponent(r.headers.get("X-Name") || "paper"), { type: b.type })); } catch (e) { /* nothing was handed over */ } })();
