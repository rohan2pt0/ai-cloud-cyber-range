#!/usr/bin/env python3
"""TRANSLATE THE APP'S OWN WORDS: a model drafts, code decides (owner 2026-12-25: "every word, natively, not by hand every time").

    python3 tools/translate_ui.py scan                     open the built app with a made-up person, list its English (needs playwright)
    python3 tools/translate_ui.py plan                     what is missing in each language; sends nothing
    python3 tools/translate_ui.py run [--lang mr,hi] [--limit N] [--redo]     translate what is missing
    python3 tools/translate_ui.py thoughts [--lang mr,hi] [--limit N]         the thought for today, one file a language (guiding-map/i18n/thoughts/<lang>.json)

The model was chosen by the rule best-by-evidence: on 2026-12-25 it translated the 45 reviewed words of each language blind, and
DeepSeek V4 Pro without its long thinking came closest (83, 88 and 83 of 100; the cheaper DeepSeek 63 to 80). It is used when
DEEPSEEK_API_KEY is set; otherwise Gemini with GEMINI_API_KEY.

Only the app's public English words leave this machine, never a person's data: they are translated once, before release, and
ship inside the app, so it stays offline and private. A word a person reviewed (i18n/reviewed.json) is never overwritten; it is
sent along as the example of the tone to match. An answer is kept only when code accepts it (check): the right script, every
number, symbol, {n} and {name} kept, no markup, a sane length. A refused answer is asked once more with the reason, then left in
English and counted. A piece of a sentence is not translated: word order differs, so half a sentence is worse than English.
"""
from __future__ import annotations

import concurrent.futures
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
DEEPSEEK = "https://api.deepseek.com/chat/completions"
MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.1-flash-lite"]
LANGS = {"mr": ("Marathi", "\u0900-\u097f"), "hi": ("Hindi", "\u0900-\u097f"), "gu": ("Gujarati", "\u0a80-\u0aff")}
# The languages a person downloads when they choose one (i18n/more/<lang>.json, a separate file: the app itself stays light).
MORE = {"bn": ("Bengali", "\u0980-\u09ff", "bn-IN"), "ta": ("Tamil", "\u0b80-\u0bff", "ta-IN"), "te": ("Telugu", "\u0c00-\u0c7f", "te-IN"),
        "kn": ("Kannada", "\u0c80-\u0cff", "kn-IN"), "ml": ("Malayalam", "\u0d00-\u0d7f", "ml-IN"), "pa": ("Punjabi", "\u0a00-\u0a7f", "pa-IN"),
        "es": ("Spanish", "A-Za-z\u00c0-\u024f", "es-ES"), "fr": ("French", "A-Za-z\u00c0-\u024f", "fr-FR"), "de": ("German", "A-Za-z\u00c0-\u024f", "de-DE"),
        "pt": ("Brazilian Portuguese", "A-Za-z\u00c0-\u024f", "pt-BR"), "id": ("Indonesian", "A-Za-z\u00c0-\u024f", "id-ID"),
        "ja": ("Japanese", "\u3040-\u30ff\u4e00-\u9fff", "ja-JP"), "zh": ("Simplified Chinese", "\u4e00-\u9fff", "zh-CN"), "ru": ("Russian", "\u0400-\u04ff", "ru-RU")}
BUILT_IN = tuple(LANGS)
LANGS.update({k: v[:2] for k, v in MORE.items()})
KEEP = ["SIP", "GST", "EMI", "INR", "OKR", "AI", "PAN", "UPI", "CA", "EPF", "NPS", "PPF", "FD", "NASA", "AES", "PIN"]
BATCH = 40
STYLE = """You translate the interface of a calm personal-life app from English to {lang}, for ordinary people on a phone.
Write what a friendly, educated {lang} speaker would say aloud today: short, warm, natural. Never literal, never bookish or
heavily Sanskritised; use the English loanword in {lang} script where people really say it. Labels stay nouns, buttons are
actions. Mind the sense: "Move" is physical exercise, "Home" a house, "Stack" and "Ask" are screens, "win" a small success.
Keep every number, symbol, arrow, emoji, {{n}}, {{name}} and {{1}}, {{2}} (amounts of money or numbers) exactly once each, wherever
the sentence needs them. Keep these as written: {keep}. Do not add punctuation the
English lacks. Match the tone and the word choices of these examples, approved by a native speaker:
{examples}
Return a JSON object only: every id below with its {lang} text."""


def load(name: str) -> dict:
    return json.loads((I18N / name).read_text(encoding="utf-8"))


def catalog(lang: str) -> str:
    """Where a language's words live: built into the app, or one file a person downloads by choosing it."""
    return f"lifeos.{lang}.json" if lang not in MORE else f"more/{lang}.json"


def words(lang: str) -> dict:
    """The catalog; a language nobody has started yet begins empty."""
    if (I18N / catalog(lang)).is_file():
        return load(catalog(lang))
    note = f"machine draft; a native {LANGS[lang][0]} speaker reviews it before the global launch"
    return {"_meta": {"locale": MORE[lang][2], "status": "beta", "note": note}, "strings": {}}


def save(name: str, data: dict) -> None:
    (I18N / name).write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


DIGITS = {b + i: str(i) for b in (0x0966, 0x09E6, 0x0A66, 0x0AE6, 0x0BE6, 0x0C66, 0x0CE6, 0x0D66, 0xFF10) for i in range(10)}     # every script's own digits


def symbols(s: str) -> list[str]:
    return sorted(re.findall(r"\{n\}|\{name\}|\{\d\}|[0-9%₹$→←·▾◆☾+✨🏆😴📖•—]", s))


def glossary(lang: str) -> dict:
    f = I18N / f"glossary.{lang}.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {"keep": [], "terms": {}}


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
    if "A-Za-z" in LANGS[lang][1] and out.strip().lower() == en.strip().lower() and len(en.split()) > 2:
        return "it is still English"
    other = "\u0a80-\u0aff" if lang != "gu" else "\u0900-\u0963\u0966-\u097f"      # Hindi's danda is used by its neighbours too
    if lang in MORE:
        other = "\u0900-\u0963\u0966-\u097f\u0a80-\u0aff"
    if re.search("[" + other + "]", out):
        return "it mixes in another script"
    gl = glossary(lang)
    off = [f"{w} is {t}" for w, t in gl["terms"].items() if re.search(r"(^|[^A-Za-z])" + re.escape(w) + r"([^A-Za-z]|$)", en) and t not in out]
    if off:
        return "the agreed word was not used: " + ", ".join(off)
    lost = [k for k in KEEP + gl["keep"] if re.search(rf"\b{k}\b", en) and k not in out]
    if lost:
        return "it must keep " + ", ".join(lost)
    if "\n" in out or len(out) > max(36, len(en) * 2.2):
        return "it is too long for the screen"
    return ""


def skipped() -> dict:
    """{language: {English: why}}: tried, refused, left in English. Never paid for twice; `--redo` tries them again."""
    return load("skipped.json") if (I18N / "skipped.json").is_file() else {}


def missing(lang: str, redo: bool = False) -> list[str]:
    done, src = words(lang)["strings"], load("lifeos.source.json")["strings"]
    locked = set(load("reviewed.json").get(lang, [])) | (set() if redo else set(skipped().get(lang, {})))
    todo = [s for s in src if re.search(r"[A-Za-z]{2}", s) and s not in locked and (redo or s not in done)]
    code = re.compile(r"^\./|^[A-Z0-9&/ .+-]{2,8}$|^[a-z]+[-_.][a-z_.-]+$")        # a command, a code (EUR) or an id is not a word
    names = re.compile(r"^(Arjun|Priya|Mumbai|India|Amazon|Decathlon)$")
    return [s for s in dict.fromkeys(todo) if s.strip() not in KEEP and not names.search(s.strip()) and not code.search(s.strip())]


def ask_deepseek(prompt: str, items: dict, key: str, look: bool = False) -> dict:
    how = {"model": "deepseek-flash", "reasoning_effort": "low"} if look else {"model": "deepseek-v4-pro", "thinking": {"type": "disabled"}, "temperature": 0.2}
    body = json.dumps({**how, "max_tokens": 24000,
                       "response_format": {"type": "json_object"},
                       "messages": [{"role": "system", "content": prompt}, {"role": "user", "content": json.dumps(items, ensure_ascii=False)}]}).encode()
    why = ""
    for wait in (0, 5, 20):
        time.sleep(wait)
        req = urllib.request.Request(DEEPSEEK, data=body, headers={"Content-Type": "application/json", "Authorization": "Bearer " + key})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                got = json.loads(json.load(r)["choices"][0]["message"]["content"])
            if isinstance(got, dict):
                return got
            why = "not an object"
        except urllib.error.HTTPError as e:
            why = f"HTTP {e.code}"
            if e.code in (400, 401, 402, 403):
                break
        except (KeyError, IndexError, TypeError, ValueError, OSError) as e:
            why = type(e).__name__
    raise RuntimeError("deepseek: " + why)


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


LOOK = """You check {lang} translations of a calm personal-life app's interface. Each id has the English "en" and the {lang} "tr".
Report ONLY real faults that would mislead or embarrass: a wrong meaning or wrong sense of a word (for example "worked out for you"
means calculated, not exercise; "Runway" is months of savings, "Stack" and "Ask" are screens), a missing or added fact, a reversed
condition, or words no {lang} speaker would understand. Do NOT report style, formality, or loanwords in {lang} script.
Return a JSON object: only the faulty ids, each with a short reason in English. Return {{}} when all are fine."""


def second_look(lang: str, pairs: dict[str, str], key: str, call=ask_deepseek, workers: int = 1) -> dict[str, str]:
    """{English: what is wrong with its translation}, from a second model. A batch nobody could check counts as faulty: never a guess."""
    todo, bad = list(pairs), {}

    def batch(start: int) -> None:
        ids = {f"s{start + j}": s for j, s in enumerate(todo[start:start + BATCH])}
        try:
            got = call(LOOK.format(lang=LANGS[lang][0]), {k: {"en": s, "tr": pairs[s]} for k, s in ids.items()}, key, look=True)
        except RuntimeError:
            bad.update({s: "it could not be checked" for s in ids.values()})
            return
        bad.update({ids[k]: str(v)[:200] for k, v in got.items() if k in ids and v})

    with concurrent.futures.ThreadPoolExecutor(workers) as pool:
        list(pool.map(batch, range(0, len(todo), BATCH)))
    return bad


def translate(lang: str, todo: list[str], key: str, call=ask, workers: int = 1, hints: dict[str, str] | None = None) -> tuple[dict[str, str], dict[str, str]]:
    """(kept, refused with the reason). A provider that stops answering keeps what was already accepted."""
    have = words(lang)["strings"]
    ex = [k for k in load("reviewed.json").get(lang, []) if k in have]
    prompt = STYLE.format(lang=LANGS[lang][0], keep=", ".join(KEEP), examples="\n".join(f"- {k} = {have[k]}" for k in ex))
    prompt += "".join(f"\n- {w} = {t}" for w, t in glossary(lang)["terms"].items())
    kept: dict[str, str] = {}
    refused: dict[str, str] = {}
    stopped: list[str] = []

    def batch(start: int) -> None:
        ids = {f"s{start + j}": s for j, s in enumerate(todo[start:start + BATCH])}
        for again in (False, True):
            if not ids or stopped:
                return
            note = "".join(f"\n{k}: an earlier answer was refused: {refused.get(s) or (hints or {}).get(s)}" for k, s in ids.items() if again or hints)
            try:
                got = call(prompt + note, ids, key)
            except RuntimeError as e:
                stopped.append(str(e))
                return
            for k, s in list(ids.items()):
                if isinstance(got.get(k), str):
                    got[k] = got[k].translate(DIGITS)          # the script's own digits are right; sentences store one kind, like the amounts beside them
                bad = check(s, got.get(k), lang)
                if bad:
                    refused[s] = bad
                else:
                    kept[s] = got[k].strip()
                    refused.pop(s, None)
                    del ids[k]

    with concurrent.futures.ThreadPoolExecutor(workers) as pool:
        list(pool.map(batch, range(0, len(todo), BATCH)))
    if stopped:
        print(f"  {lang}: stopped, {stopped[0]}; {len(kept)} kept", file=sys.stderr)
    return kept, refused


SCAN_JS = r"""(list) => { const known = new Set(list); const own = /Zzfake/, out = new Set();
  const norm = (t) => { t = t.replace(/\s+/g, ' ').trim(); const m = t.match(/^([^0-9]*)([0-9]{1,4})([^0-9]*)$/);
    if (m && /\(\d+\)|^\d+ |more\)/.test(t)) return m[1] + '{n}' + m[3];
    let i = 0; return /\d/.test(t) && !known.has(t) ? t.replace(/[\u20b9$\u20ac\u00a3]?\d+(?:,\d+)*(?:\.\d+)?(?:(?:Cr|K|L|M)\b|\s(?:crore|lakh)\b)?/g, () => '{' + (++i) + '}') : t; };
  const add = (t) => { t = norm(t); if (/[A-Za-z]{2}/.test(t) && !own.test(t) && t.length <= 400 && !/(https?|file):|(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, /.test(t) && (t.match(/\{\d/g) || []).length < 9 && (t.replace(/\{\d\}/g, '').match(/\d/g) || []).length < 5) out.add(t); };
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
            found += pg.evaluate(SCAN_JS, load("lifeos.source.json")["strings"])
        b.close()
    src = load("lifeos.source.json")
    new = [s for s in dict.fromkeys(found) if s not in set(src["strings"])]
    src["strings"] += new
    save("lifeos.source.json", src)
    print(f"{len(set(found))} English texts seen, {len(new)} new, {len(src['strings'])} in the list")
    return 0


THOUGHTS = ROOT / "guiding-map" / "thoughts"
SAYING = """

These are short sayings for one quiet card a day, with the names of who said them and where. Say the MEANING the way a thoughtful native writer
would, short and natural, never word by word. Never swap a saying for another one, and never add a name or a claim. A name of a person, a book or
a scripture is written in the language's own script by its usual spelling; keep chapter and verse numbers exactly.
The reader may be a woman or a man: where the grammar shows it, choose wording that fits both.
"After X" as a source never means time: it says the line is inspired by X, so write the language's word for Inspiration, a colon, then the name.
"Attributed" means it is believed to be theirs. "Life OS" is a product name and stays as written."""


def ask_open(prompt: str, items: dict, key: str) -> dict:
    """The same free models through Google's OpenAI-style address, the one the estate's builder uses, so one key set up once serves both."""
    names = [m.strip() for m in os.environ.get("GEMINI_MODELS", "").split(",") if m.strip()] or MODELS
    why = ""
    for model in names:
        body = json.dumps({"model": model, "temperature": 0.2, "reasoning_effort": "low", "response_format": {"type": "json_object"},
                           "messages": [{"role": "system", "content": prompt}, {"role": "user", "content": json.dumps(items, ensure_ascii=False)}]}).encode()
        for wait in (0, 15, 65) if model == names[-1] else (0, 15):          # the last one waits out a limit by the minute
            time.sleep(wait)
            req = urllib.request.Request(URL.split("/models")[0] + "/openai/chat/completions", data=body, headers={"Content-Type": "application/json", "Authorization": "Bearer " + key})
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    got = json.loads(json.load(r)["choices"][0]["message"]["content"])
                if isinstance(got, dict):
                    return got
                why = f"{model}: not an object"
            except urllib.error.HTTPError as e:
                why = f"{model}: HTTP {e.code}"
                if e.code in (401, 403):
                    raise RuntimeError(why + ": the key was refused") from None
                if e.code not in ((429, 500, 502, 503, 504) if model == names[-1] else (500, 502, 503, 504)):
                    break          # out for today (429) or retired: the next model at once
            except (KeyError, IndexError, TypeError, ValueError, OSError) as e:
                why = f"{model}: {type(e).__name__}"
    raise RuntimeError(why)


def thoughts(lang: str, limit: int, key: str, call=ask_open) -> tuple[int, int, int]:
    """(new, refused, still missing). Kept by the English line itself, so a line that changes falls back to English, never to an old meaning."""
    f = I18N / "thoughts" / f"{lang}.json"
    f.parent.mkdir(exist_ok=True)
    have = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {"_meta": {"status": "beta", "note": f"machine draft; a native {LANGS[lang][0]} speaker reviews it before the global launch"}, "strings": {}}
    src = json.loads((THOUGHTS / "thoughts.json").read_text(encoding="utf-8"))["thoughts"]
    want = list(dict.fromkeys([x["text"] for x in src] + [x[k] for x in src for k in ("who", "src")]))
    want = [s for s in want if re.search(r"[A-Za-z]{2}", s) and s not in KEEP]
    have["strings"] = {s: v for s, v in have["strings"].items() if s in set(want)}
    todo = [s for s in want if s not in have["strings"]][:limit]

    def say(prompt: str, items: dict, k: str, look: bool = False) -> dict:
        return call(prompt + ("" if look else SAYING), items, k)

    kept, refused = translate(lang, todo, key, say)
    faults = second_look(lang, kept, key, say) if kept else {}
    again, _ = translate(lang, list(faults), key, say, hints=faults) if faults else ({}, {})
    still = second_look(lang, again, key, say) if again else {}
    kept = {s: v for s, v in kept.items() if s not in faults} | {s: v for s, v in again.items() if s not in still}
    have["strings"].update(kept)
    have["strings"] = {s: have["strings"][s] for s in want if s in have["strings"]}
    f.write_text(json.dumps(have, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return len(kept), len(refused), len(want) - len(have["strings"])


def main(argv: list[str]) -> int:
    cmd = argv[0] if argv else ""
    opt = {a.split("=")[0]: (argv[i + 1] if i + 1 < len(argv) else "") for i, a in enumerate(argv) if a.startswith("--")}
    langs = [x for x in (opt.get("--lang") or ",".join(BUILT_IN)).split(",") if x in LANGS]
    if cmd == "scan":
        return scan()
    if cmd == "plan":
        for lang in langs:
            todo = missing(lang)
            print(f"{LANGS[lang][0]}: {len(todo)} to translate, {sum(map(len, todo)):,} letters, {len(load('reviewed.json').get(lang, []))} reviewed and locked")
        return 0
    if cmd == "thoughts":
        gem = os.environ.get("GEMINI_API_KEY", "")
        if not gem:
            print("No GEMINI_API_KEY here, so nothing was translated. Those lines stay in English.")
            return 0
        for lang in langs:
            new, bad, left = thoughts(lang, int(opt.get("--limit") or 2000), gem)
            print(f"{LANGS[lang][0]}: {new} translated, {bad} refused, {left} left in English")
        return 0
    if cmd != "run":
        print(__doc__)
        return 2
    deep, gem = os.environ.get("DEEPSEEK_API_KEY", ""), os.environ.get("GEMINI_API_KEY", "")
    key, call = (deep, ask_deepseek) if deep else (gem, ask)
    if not key:
        print("No translation key here (DEEPSEEK_API_KEY or GEMINI_API_KEY), so nothing was translated. New words stay in English.")
        return 0
    total = 0
    for lang in langs:
        todo = missing(lang, "--redo" in opt)[:int(opt.get("--limit") or 100)]
        kept, refused = translate(lang, todo, key, call, workers=6)
        if deep:
            faults = second_look(lang, kept, key, workers=6)
            again, _ = translate(lang, list(faults), key, call, workers=6, hints=faults)
            still = second_look(lang, again, key, workers=6)
            for s in faults:
                kept.pop(s, None)
            kept.update({s: v for s, v in again.items() if s not in still})
            refused.update({s: "its meaning is still wrong: " + faults[s] for s in faults if s not in kept})
            print(f"{LANGS[lang][0]}: a second model found {len(faults)} with a wrong meaning; {sum(s in kept for s in faults)} were put right")
        cat = words(lang)
        cat["strings"].update(kept)
        (I18N / "more").mkdir(exist_ok=True)
        save(catalog(lang), cat)
        skip = skipped()
        skip[lang] = {**{s: w for s, w in skip.get(lang, {}).items() if s not in kept}, **{s: w[:120] for s, w in refused.items() if "could not be checked" not in w}}
        save("skipped.json", skip)
        total += len(kept)
        print(f"{LANGS[lang][0]}: {len(kept)} translated, {len(refused)} refused and left in English")
        for s, why in list(refused.items())[:8]:
            print(f"  - {s[:70]!r}: {why}")
    if not total and any(missing(x) for x in langs):
        print("Nothing new was kept (the provider may be out of credit: HTTP 402). The app is unchanged; those words stay in English.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
