#!/usr/bin/env python3
"""THE TRANSLATION ENGINE: any public text (an article, a post, a page, subtitles) into many languages, checked, in one command.

    ./securax translate languages                                   the languages it knows
    ./securax translate FILE --to bn,ta,es [--kind article]         translate a text file; the result goes to vault/translations/
    ./securax translate "a short text" --to all                     the same for a line of text

    --kind    article, post, subtitles, page or legal: it sets the voice, never the facts
    --out DIR where to write instead of vault/translations/

What happens to each language, in order: a model writes it as a native would, code checks it (every number, link, {placeholder},
bullet and line kept; the right script), a second model looks only for a wrong meaning, one repair, and the text is read back
into English so that a person who does not know the language can judge it. A text that still fails is marked CHECK, never hidden.

Only for words meant to be public: a text with a phone number, an e-mail address or an identity number in it is refused before
anything is sent. The providers and the per-script checks are the app's own (tools/translate_ui.py): one engine, two doors.
Keys: with both, Gemini writes (its prose reads more natively) and DeepSeek checks; with one, it does both.
(DEEPSEEK_API_KEY, GEMINI_API_KEY.) Exit codes: 0 done, 1 something needs a look, 2 bad usage or no key.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import json
import os
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import translate_ui as ui  # noqa: E402  (a sibling module: tools/ is not a package)

ROOT = ui.ROOT
MAX = 12000          # letters: longer texts are split by the person, at a chapter
KINDS = {"article": "a good daily newspaper: natural idiom, local headline style, short sentences",
         "post": "a warm post on a phone: spoken, short, no slang that will date",
         "subtitles": "film subtitles: the same number of lines, at most about 42 letters a line, one voice from first to last",
         "page": "a clear web page for ordinary people",
         "legal": "plain, exact legal wording: never soften or strengthen a duty; a lawyer still approves it"}
WRITE = """You are a senior editor and a native {lang} speaker. Write the user's English text in {lang} as if it had first been written
in {lang}, for {kind}. No literal calques, no bookish words. Keep every fact and number, add no claim, drop nothing, and keep the
layout: the same paragraphs, bullets and line count. Copy {{placeholders}}, links and names exactly. A person whose gender is not
stated stays neutral or respectful. Return a JSON object: {{"text": "..."}}"""
LOOK = """You check a {lang} translation against its English. Report ONLY real faults: a wrong, added or missing meaning, wrong grammar
or spelling, or words no {lang} speaker would say. Not taste. Return a JSON object: {{"faults": ["exact words: short reason"]}}, with an
empty list when it is fine. Also return "back": the {lang} text put back into plain English, literally."""
PRIVATE = [(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", "an e-mail address"), (r"(?<!\d)(?:\+91[ -]?)?[6-9]\d{4}[ -]?\d{5}(?!\d)", "a phone number"),
           (r"(?<!\d)\d{4}[ -]\d{4}[ -]\d{4}(?!\d)", "an identity number"), (r"\b[A-Z]{5}\d{4}[A-Z]\b", "a PAN")]


def private(text: str) -> str:
    """What makes this text private, or "" when it may be sent."""
    return next((what for pat, what in PRIVATE if re.search(pat, text)), "")


def marks(s: str) -> list[str]:
    """What must survive: placeholders, links and every number (whatever script or separators it is written in)."""
    s = s.translate(ui.DIGITS)
    held = re.findall(r"\{\w+\}|https?://[^\s)]+", s)
    rest = re.sub(r"\{\w+\}|https?://[^\s)]+", " ", s)
    return sorted(held + [re.sub(r"\D", "", n) for n in re.findall(r"\d[\d.,\u00a0\u202f]*\d|\d", rest)])


def check(en: str, out: object, lang: str, kind: str = "article") -> str:
    """Why this translation needs a look, or ""."""
    if not isinstance(out, str) or not out.strip():
        return "it is empty"
    if not re.search("[" + ui.LANGS[lang][1] + "]", out) or out.strip() == en.strip():
        return "it is not in the language"
    lost = [m for m in dict.fromkeys(marks(en)) if marks(out).count(m) < marks(en).count(m)]
    if lost:
        return "missing or changed: " + ", ".join(lost[:6])
    if en.count("\u2022") != out.count("\u2022"):
        return "a bullet was lost or added"
    if kind == "subtitles" and len(en.strip().splitlines()) != len(out.strip().splitlines()):
        return "the number of lines changed"
    if not 0.25 < len(out) / len(en) < 2.6:
        return "far too short or too long"
    return ""


def one(text: str, lang: str, kind: str, key: str, call, checker=None) -> dict:
    """{"text", "back", "note"}: note is empty when code and the second model both accept it."""
    name, prompt, hint, best = ui.LANGS[lang][0], WRITE.format(lang=ui.LANGS[lang][0], kind=KINDS[kind]), "", None
    look, look_key = checker or (call, key)
    for _ in range(2):
        out = call(prompt + hint, {"text": text}, key).get("text")
        why, back = check(text, out, lang, kind), ""
        if not why:
            seen = look(LOOK.format(lang=name), {"en": text, "tr": out}, look_key, **({"look": True} if look is ui.ask_deepseek else {}))
            faults = [str(f)[:200] for f in seen.get("faults") or []] if isinstance(seen.get("faults"), list) else ["it could not be checked"]
            back, why = str(seen.get("back") or ""), "; ".join(faults[:6])
        best = {"text": out if isinstance(out, str) else "", "back": back, "note": why}
        if not why:
            break
        hint = "\nAn earlier attempt was refused. Put these right: " + why
    return best


def run(text: str, langs: list[str], kind: str, key: str, call, checker=None, workers: int = 8) -> dict[str, dict]:
    def safe(lang: str) -> tuple[str, dict]:
        try:
            return lang, one(text, lang, kind, key, call, checker)
        except RuntimeError as e:
            return lang, {"text": "", "back": "", "note": f"no answer ({e})"}
    with concurrent.futures.ThreadPoolExecutor(workers) as pool:
        return dict(pool.map(safe, langs))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="securax translate", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("text", nargs="?", default="languages")
    ap.add_argument("--to", default="")
    ap.add_argument("--kind", default="article", choices=list(KINDS))
    ap.add_argument("--out", default="")
    a = ap.parse_args(argv)
    if a.text == "languages":
        print("\n".join(f"  {k}  {v[0]}" for k, v in ui.LANGS.items()))
        print('\nNext: ./securax translate "Hello, how are you?" --to hi,es')
        return 0
    f = pathlib.Path(a.text)
    try:
        text, name = (f.read_text(encoding="utf-8-sig"), f.stem) if len(a.text) < 1000 and f.is_file() else (a.text, "text")
    except (OSError, UnicodeDecodeError):
        print("That file could not be read as plain text. Save it as a .txt file and try again.", file=sys.stderr)
        return 2
    langs = list(ui.LANGS) if a.to == "all" else [x.strip() for x in a.to.split(",") if x.strip()]
    if not langs or [x for x in langs if x not in ui.LANGS]:
        print("Say which languages, for example --to hi,ta,es or --to all. The list: ./securax translate languages", file=sys.stderr)
        return 2
    if private(text):
        print(f"Not sent: the text holds {private(text)}. Put a {{placeholder}} there and fill it in afterwards.", file=sys.stderr)
        return 2
    if len(text) > MAX:
        print(f"The text is {len(text):,} letters; the most at once is {MAX:,}. Split it at a chapter.", file=sys.stderr)
        return 2
    deep, gem = os.environ.get("DEEPSEEK_API_KEY", ""), os.environ.get("GEMINI_API_KEY", "")
    if not deep and not gem:
        print("No translation key here. Add DEEPSEEK_API_KEY or GEMINI_API_KEY with: ./securax keys", file=sys.stderr)
        return 2
    done = run(text, langs, a.kind, gem or deep, ui.ask if gem else ui.ask_deepseek, (ui.ask_deepseek, deep) if deep else None)
    vault = pathlib.Path(os.environ.get("SECURAX_VAULT_DIR") or ROOT / "vault")
    out = pathlib.Path(a.out) if a.out else vault / "translations" / f"{dt.date.today().isoformat()}-{re.sub(r'[^A-Za-z0-9-]+', '-', name)[:40]}"
    out.mkdir(parents=True, exist_ok=True)
    for lang, r in done.items():
        if r["text"]:
            (out / f"{lang}.txt").write_text(r["text"].strip() + "\n", encoding="utf-8")
    (out / "read-back.json").write_text(json.dumps({"english": text, "languages": done}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for lang, r in done.items():
        print(f"  {'CHECK' if r['note'] else 'ok   '} {ui.LANGS[lang][0]}" + (f": {r['note'][:160]}" if r["note"] else ""))
    print(f"\nSaved in {out}. read-back.json shows each one in plain English again. A native reader still looks before you publish.")
    return 1 if any(r["note"] for r in done.values()) else 0


if __name__ == "__main__":
    sys.exit(main())
