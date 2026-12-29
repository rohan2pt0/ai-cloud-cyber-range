import { open, proofOf } from "/send/seal.js";
const $ = i => document.getElementById(i), id = location.pathname.split("/").pop(), h = location.hash.slice(1).split("."), key = h[0], asks = h[1] === "c", SHOW = /^(application\/pdf|image\/(png|jpeg|webp)|text\/plain)$/;
const end = t => { $("dawn").hidden = false; document.body.classList.add("ended"); $("t").textContent = "This link has done its work"; $("say").textContent = t; $("f").hidden = true; $("foot").hidden = true; };
if (!/^[\w-]{43}$/.test(key)) end("This link is not whole. Ask for it to be sent again, and open all of it."); else { $("cl").hidden = !asks; $("go").disabled = false; }
$("f").onsubmit = async e => {
  e.preventDefault(); const code = asks ? $("code").value.replace(/\D/g, "") : ""; if (asks && !code) { $("say").textContent = "Type the code first."; $("code").focus(); return; } $("go").disabled = true; $("say").textContent = "Opening";
  try {
    const r = await fetch("/send/" + id + "/open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proof: await proofOf(key, code) }) });
    if (!r.ok) { const w = (await r.json().catch(() => ({}))).error || "It could not be opened. Try again."; if (r.status === 404) return end(w); $("say").textContent = w; $("go").disabled = false; return; }
    const p = await open(new Uint8Array(await r.arrayBuffer()), key, code), type = SHOW.test(p.type) ? p.type : "application/octet-stream", u = URL.createObjectURL(new Blob([p.bytes], { type }));   // never a page or a program: only what can be looked at
    $("t").textContent = p.name; $("say").textContent = "It is open on this device."; $("f").hidden = true; $("got").hidden = false; $("save").href = $("view").href = u; $("save").download = p.name; $("view").hidden = type === "application/octet-stream" || /^image/.test(type); if (/^image/.test(type)) { $("pic").src = u; $("pic").hidden = false; }
  } catch (x) { $("say").textContent = navigator.onLine === false ? "There is no connection. Try again." : "It could not be opened. Ask for a new link."; $("go").disabled = false; }
};
