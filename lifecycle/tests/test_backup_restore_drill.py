"""Restore drill for the Life OS encrypted backup (queue audit-round-1): proven, not claimed.

A made-up profile is backed up with the app's own "encrypted backup" action, the file is restored through the app's own
"import" action into an empty device that only knows the phrase, and the restored data must equal the original, both at
once and after the app reopens on it. It runs the built app in jsdom; nothing leaves the machine.
"""
import pathlib
import shutil
import subprocess

import pytest

GM = pathlib.Path(__file__).resolve().parents[2] / "guiding-map"

DRILL = r"""
const fs = require('fs'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto'), assert = require('assert');
const html = fs.readFileSync('index.html', 'utf8');
const SAMPLE = {
  sovP: JSON.stringify({ name: "Drill Person", city: "Nowhere" }),
  gm_goals: JSON.stringify([{ t: "FAKE-SECRET-WREN", note: "unicode ₹ — नमस्ते" }]),
  gm_drill_extra: JSON.stringify({ nested: [1, 2, { ok: true }] }),
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(f, what) { for (let i = 0; i < 200; i++) { if (f()) return; await wait(50); } throw new Error("timed out: " + what); }
function boot(seed, hooks) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      Object.defineProperty(w, "crypto", { value: webcrypto });
      Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
      w.confirm = () => true; w.alert = (m) => hooks.alert && hooks.alert(w, String(m)); w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error("offline"));
      w.URL.createObjectURL = (b) => { (hooks.files || []).push(b); return "blob:x"; }; w.HTMLAnchorElement.prototype.click = function () {};
    } }).window;
}
const dump = (w) => Object.fromEntries(Object.keys(w.localStorage).map((k) => [k, w.localStorage.getItem(k)]));
const read = (w, b) => new Promise((r) => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(b); });
function importFile(w, text) {
  const orig = w.document.createElement.bind(w.document);
  w.document.createElement = (t) => { const el = orig(t); if (t === "input") el.click = () => { Object.defineProperty(el, "files", { value: [new w.Blob([text])] }); el.onchange(); }; return el; };
  w.gmImportNow(); w.document.createElement = orig;
}
(async () => {
  // back up
  const files = [], src = boot(SAMPLE, { files }); await wait(1200);
  const deviceOnly = /^(gm_sync_od|gm_undo|gm_ms_tok|gm_bk_escrow)/;
  const original = Object.fromEntries(Object.entries(dump(src)).filter(([k]) => !deviceOnly.test(k)));
  src.gmExportNow(); await until(() => files.length, "no backup file");
  const file = await read(src, files[0]), phrase = JSON.parse(src.localStorage.getItem("gm_sync_od_bkphrase"));
  const env = JSON.parse(file);
  assert.strictEqual(env.kind, "securax-life-os-backup", "not an encrypted backup");
  for (const s of ["FAKE-SECRET-WREN", "Drill Person", "gm_goals", phrase]) assert(!file.includes(s), "readable in the file: " + s);
  // restore into an empty place: first with a wrong phrase, then with the right one
  let restored = null, refused = false, typed = "AAAA-AAAA-AAAA-AAAA-AAAA";
  const dst = boot({}, { alert: (w, m) => { if (/^Restored /.test(m)) restored = dump(w); else if (/does not open/.test(m)) refused = true; } });
  await wait(1200); dst.localStorage.clear();
  dst.gmPrompt = (q, ph, cb) => cb(typed);
  importFile(dst, file); await until(() => refused, "a wrong phrase was not refused");
  assert(!restored && dst.localStorage.getItem("gm_goals") === null, "a wrong phrase wrote data");
  typed = phrase;
  importFile(dst, file); await until(() => restored, "nothing restored");
  for (const [k, v] of Object.entries(original)) assert.strictEqual(restored[k], v, "differs after restore: " + k);
  for (const [k, v] of Object.entries(SAMPLE)) assert.strictEqual(restored[k], v, "sample differs: " + k);
  // and it survives the app reopening on the restored data
  const again = boot(restored, {}); await wait(1500);
  for (const [k, v] of Object.entries(SAMPLE)) assert.deepStrictEqual(JSON.parse(again.localStorage.getItem(k)), JSON.parse(v), "changed on reopen: " + k);
  console.log("drill ok: " + Object.keys(original).length + " items restored"); process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
"""


def _jsdom() -> bool:
    if shutil.which("node") is None:
        return False
    return subprocess.run(["node", "-e", "require('jsdom')"], cwd=GM, capture_output=True, timeout=60).returncode == 0


@pytest.mark.skipif(not _jsdom(), reason="node and jsdom (cd guiding-map && npm ci) are needed to run the app")
def test_an_encrypted_backup_restores_into_an_empty_device():
    out = subprocess.run(["node", "-e", DRILL], cwd=GM, capture_output=True, text=True, timeout=180)
    assert out.returncode == 0, (out.stdout + out.stderr)[-2000:]
    assert "drill ok" in out.stdout
