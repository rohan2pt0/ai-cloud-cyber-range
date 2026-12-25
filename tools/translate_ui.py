#!/usr/bin/env python3
"""TRANSLATE THE APP'S OWN WORDS: Gemini drafts, code decides (owner 2026-12-25: "every word, natively, not by hand every time").

    python3 tools/translate_ui.py scan                     open the built app with a made-up person, list its English (needs playwright)
    python3 tools/translate_ui.py plan                     what is missing in each language; sends nothing
    python3 tools/translate_ui.py run [--lang mr,hi] [--limit N] [--redo]     translate what is missing (needs GEMINI_API_KEY)

Only the app's public English words leave this machine, never a person's data: they are translated once, before release, and
ship inside the app, so it stays offline and private. A word a person reviewed (i18n/reviewed.json) is never overwritten; it is
sent along as the example of the tone to match. An answer is kept only when code accepts it (check): the right script, every
number, symbol, {n} and {name} kept, no markup, a sane length. A refused answer is asked once more with the reason, then left in
English and counted. A piece of a sentence is not translated: word order differs, so half a sentence is worse than English.
"""
from __future__ import annotations

import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
I18N = ROOT / "guiding-map" / "i18n"
URL = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"
MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"]
LANGS = {"mr": ("Marathi", "\u0900-\u097f"), "hi": ("Hindi", "\u0900-\u097f"), "gu": ("Gujarati", "\u0a80-\u0aff")}
KEEP = ["SIP", "GST", "EMI", "INR", "OKR", "AI", "PAN", "UPI", "CA", "EPF", "NPS", "PPF", "FD", "NASA", "AES", "PIN"]
BATCH = 40
STYLE = """You translate the interface of a calm personal-life app from English to {lang}, for ordinary people on a phone.
Write what a friendly, educated {lang} speaker would say aloud today: short, warm, natural. Never literal, never bookish or
heavily Sanskritised; use the English loanword in {lang} script where people really say it. Labels stay nouns, buttons are
actions. Mind the sense: "Move" is physical exercise, "Home" a house, "Stack" and "Ask" are screens, "win" a small success.
Keep every number, symbol, arrow, emoji, {{n}} and {{name}} exactly. Keep these as written: {keep}. Do not add punctuation the
English lacks. Match the tone and the word choices of these examples, approved by a native speaker:
{examples}
Return a JSON object only: every id below with its {lang} text."""


def load(name: str) -> dict:
    return json.loads((I18N / name).read_text(encoding="utf-8"))


def save(name: str, data: dict) -> None:
    (I18N / name).write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def symbols(s: str) -> list[str]:
    return sorted(re.findall(r"\{n\}|\{name\}|[0-9%₹$→←·▾◆☾+✨🏆😴📖•—]", s))


def check(en: str, out: object, lang: str) -> str:
    """Why this answer is refused, or "" when it may ship."""
    if not isinstance(out, str) or not out.strip():
        return "it is empty or not text"
    if re.search(r"[<>`]|&\w+;|https?:|javascript:", out) and not re.search(r"[<>`]|&\w+;|https?:", en):
        return "it has markup or a link the English does not have"
    if symbols(en) != symbols(out):
        return "a number, a symbol, {n} or {name} was lost or added"
    if not re.search("[" + LANGS[lang][1] + "]", out):
        return "it is not written in the script of the language"
    other = "\u0a80-\u0aff" if lang != "gu" else "\u0900-\u0963\u0966-\u097f"
    if re.search("[" + other + "]", out):
        return "it mixes in another script"
    lost = [k for k in KEEP if re.search(rf"\b{k}\b", en) and k not in out]
    if lost:
        return "it must keep " + ", ".join(lost)
    if "\n" in out or len(out) > max(24, len(en) * 2.2):
        return "it is too long for the screen"
    return ""


def missing(lang: str, redo: bool = False) -> list[str]:
    done, src = load(f"lifeos.{lang}.json")["strings"], load("lifeos.source.json")["strings"]
    locked = set(load("reviewed.json").get(lang, []))
    todo = [s for s in src if re.search(r"[A-Za-z]{2}", s) and s not in locked and (redo or s not in done)]
    return [s for s in dict.fromkeys(todo) if s.strip() not in KEEP]


def ask(prompt: str, items: dict[str, str], key: str) -> dict:
    """One request; the next model when one is busy or retired. Raises RuntimeError when none answers."""
    body = json.dumps({"systemInstruction": {"parts": [{"text": prompt}]},
                       "contents": [{"role": "user", "parts": [{"text": json.dumps(items, ensure_ascii=False)}]}],
                       "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}).encode()
    names = [m.strip() for m in os.environ.get("GEMINI_MODELS", "").split(",") if m.strip()] or MODELS
    why = ""
    for model in names:
        for wait in (0, 20):
            time.sleep(wait)
            req = urllib.request.Request(URL.format(model), data=body, headers={"Content-Type": "application/json", "x-goog-api-key": key})
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    text = json.load(r)["candidates"][0]["content"]["parts"][0]["text"]
                got = json.loads(text)
                if isinstance(got, dict):
                    return got
                why = f"{model}: not an object"
            except urllib.error.HTTPError as e:
                why = f"{model}: HTTP {e.code}"
                if e.code in (401, 403):
                    raise RuntimeError(why + ": the key was refused") from None
                if e.code not in (429, 500, 502, 503, 504):
                    break
            except (KeyError, IndexError, TypeError, ValueError, OSError) as e:
                why = f"{model}: {type(e).__name__}"
    raise RuntimeError(why)


def translate(lang: str, todo: list[str], key: str, call=ask) -> tuple[dict[str, str], dict[str, str]]:
    """(kept, refused with the reason). A provider that stops answering keeps what was already accepted."""
    have = load(f"lifeos.{lang}.json")["strings"]
    ex = [k for k in load("reviewed.json").get(lang, []) if k in have]
    prompt = STYLE.format(lang=LANGS[lang][0], keep=", ".join(KEEP), examples="\n".join(f"- {k} = {have[k]}" for k in ex))
    kept: dict[str, str] = {}
    refused: dict[str, str] = {}
    for i in range(0, len(todo), BATCH):
        ids = {f"s{i + j}": s for j, s in enumerate(todo[i:i + BATCH])}
        for again in (False, True):
            if not ids:
                break
            note = "".join(f"\n{k}: your last answer was refused: {refused[s]}" for k, s in ids.items()) if again else ""
            try:
                got = call(prompt + note, ids, key)
            except RuntimeError as e:
                print(f"  {lang}: stopped, {e}; {len(kept)} kept", file=sys.stderr)
                return kept, refused
            for k, s in list(ids.items()):
                bad = check(s, got.get(k), lang)
                if bad:
                    refused[s] = bad
                else:
                    kept[s] = got[k].strip()
                    refused.pop(s, None)
                    del ids[k]
    return kept, refused


SCAN_JS = r"""() => { const own = /Zzfake/, out = new Set();
  const norm = (t) => { t = t.replace(/\s+/g, ' ').trim(); const m = t.match(/^([^0-9]*)([0-9]{1,4})([^0-9]*)$/);
    return m && /\(\d+\)|^\d+ |more\)/.test(t) ? m[1] + '{n}' + m[3] : t; };
  const add = (t) => { t = norm(t); if (/[A-Za-z]{2}/.test(t) && !own.test(t) && t.length <= 400 && !/https?:|[₹$€£]\s?\d/.test(t) && (t.match(/\d/g) || []).length < 5) out.add(t); };
  document.querySelectorAll('.gm-term').forEach((e) => { const p = e.parentNode; p.replaceChild(document.createTextNode(e.firstChild ? e.firstChild.textContent : ''), e); p.normalize(); });   // whole sentences
  const w = document.createTreeWalker(document.body, 4); let n;
  while ((n = w.nextNode())) { const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|CODE|PRE)$/.test(p.tagName)) continue;
    const beside = [n.previousSibling, n.nextSibling].some((s) => s && (s.nodeType === 3 || /^(B|I|EM|STRONG|A|SPAN|SUP|SMALL)$/.test(s.nodeName)) && /[A-Za-z]{2}/.test(s.textContent));
    const words = n.textContent.trim(); if (beside && !/^[A-Z·].*[.?!)]$/.test(words)) continue; add(words); }
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((e) => ['placeholder', 'aria-label', 'title'].forEach((a) => e.getAttribute(a) && add(e.getAttribute(a))));
  return [...out]; }"""


def scan() -> int:
    from playwright.sync_api import sync_playwright
    person = {"name": "Zzfake", "country": "India", "cur": "INR", "dob": "1988-05-15", "gross": 90000, "net": 90000, "exp": 50000,
              "sav": 300000, "nw": 900000, "kids": [{"name": "Zzfake", "dob": "2016-02-02"}], "loans": [], "example": False}
    seed = ("localStorage.setItem('sovP', JSON.stringify(%s)); ['gm_mine_done','gm_quick_done'].forEach(k => localStorage.setItem(k, 'true'));"
            "localStorage.setItem('gm_lang', '\"en\"'); localStorage.setItem('gm_simple', 'false')") % json.dumps(person)
    found: list[str] = []
    exe = "/opt/pw-browsers/chromium"
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=exe) if os.path.isfile(exe) else p.chromium.launch()
        pg = b.new_page(viewport={"width": 412, "height": 915})
        pg.add_init_script(seed)
        pg.goto((ROOT / "guiding-map" / "index.html").as_uri())
        pg.wait_for_timeout(1500)
        for tab in pg.evaluate("TABS.map(t => t[0])"):
            pg.evaluate("t => { goTab(t); document.querySelectorAll('#sections details').forEach(d => d.open = true); }", tab)
            pg.wait_for_timeout(350)
            found += pg.evaluate(SCAN_JS)
        b.close()
    src = load("lifeos.source.json")
    new = [s for s in dict.fromkeys(found) if s not in set(src["strings"])]
    src["strings"] += new
    save("lifeos.source.json", src)
    print(f"{len(set(found))} English texts seen, {len(new)} new, {len(src['strings'])} in the list")
    return 0


def main(argv: list[str]) -> int:
    cmd = argv[0] if argv else ""
    opt = {a.split("=")[0]: (argv[i + 1] if i + 1 < len(argv) else "") for i, a in enumerate(argv) if a.startswith("--")}
    langs = [x for x in (opt.get("--lang") or ",".join(LANGS)).split(",") if x in LANGS]
    if cmd == "scan":
        return scan()
    if cmd == "plan":
        for lang in langs:
            todo = missing(lang)
            print(f"{LANGS[lang][0]}: {len(todo)} to translate, {sum(map(len, todo)):,} letters, {len(load('reviewed.json').get(lang, []))} reviewed and locked")
        return 0
    if cmd != "run":
        print(__doc__)
        return 2
    key = os.environ.get("GEMINI_API_KEY", "")
    if not key:
        print("No GEMINI_API_KEY here. It is a repository secret: run the workflow `translate` on GitHub instead.")
        return 1
    total = 0
    for lang in langs:
        todo = missing(lang, "--redo" in opt)[:int(opt.get("--limit") or 600)]
        kept, refused = translate(lang, todo, key)
        cat = load(f"lifeos.{lang}.json")
        cat["strings"].update(kept)
        save(f"lifeos.{lang}.json", cat)
        total += len(kept)
        print(f"{LANGS[lang][0]}: {len(kept)} translated, {len(refused)} refused and left in English")
        for s, why in list(refused.items())[:8]:
            print(f"  - {s[:70]!r}: {why}")
    return 0 if total or not any(missing(x) for x in langs) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
