// The lock both pages use (threat model share-safely). One random key per paper; AES-256-GCM for the file, its name and its kind together; HKDF makes two
// separate things from the key: what opens the file, and the proof the machine asks for before it hands the locked file over. A code, when there is one, goes
// into both, so the link alone opens nothing. Nothing here is home-made: it is the browser's own cryptography.
const te = new TextEncoder(), MAGIC = te.encode("SXS1");
export const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function parts(key, code) {
  const base = await crypto.subtle.importKey("raw", key, "HKDF", false, ["deriveKey", "deriveBits"]), salt = te.encode("securax-send|" + String(code || "").trim()), h = i => ({ name: "HKDF", hash: "SHA-256", salt, info: te.encode(i) });
  const lock = await crypto.subtle.deriveKey(h("file"), base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]), bits = new Uint8Array(await crypto.subtle.deriveBits(h("proof"), base, 256));
  return { lock, proof: [...bits].map(x => x.toString(16).padStart(2, "0")).join("") };
}
export async function seal(bytes, name, type, code) {
  const key = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12)), p = await parts(key, code), head = te.encode(JSON.stringify({ n: name, t: type })), body = new Uint8Array(4 + head.length + bytes.length);
  new DataView(body.buffer).setUint32(0, head.length); body.set(head, 4); body.set(bytes, 4 + head.length);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: MAGIC }, p.lock, body)), out = new Uint8Array(16 + c.length); out.set(MAGIC); out.set(iv, 4); out.set(c, 16);
  return { file: out, key: b64(key), proof: p.proof };
}
export const proofOf = async (key, code) => (await parts(unb64(key), code)).proof;
export async function open(file, key, code) {
  if (!MAGIC.every((v, i) => file[i] === v)) throw new Error("bad"); const p = await parts(unb64(key), code), d = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: file.slice(4, 16), additionalData: MAGIC }, p.lock, file.slice(16))), n = new DataView(d.buffer).getUint32(0), head = JSON.parse(new TextDecoder().decode(d.slice(4, 4 + n)));
  return { name: String(head.n || "paper"), type: String(head.t || ""), bytes: d.slice(4 + n) };
}
// Six digits without the ones that are misread aloud, each as likely as the next.
export const newCode = () => { const A = "23456789", o = []; for (const x of crypto.getRandomValues(new Uint8Array(6))) o.push(A[x & 7]); return o.join(""); };
