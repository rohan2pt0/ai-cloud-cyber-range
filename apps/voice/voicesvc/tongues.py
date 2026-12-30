"""Seven more languages of India, each from a small voice of its own (Indic Tiny TTS by Sulabh Katiyar, taught on AI4Bharat's Rasa recordings; both CC-BY-4.0). marathi.py holds the steps they share.

Here is what differs: how money, shares and numbers are said, and which of its letters the lips close or open for. Whole numbers come from AI4Bharat's indic-numtowords (MIT).
"""
import re
import unicodedata

from .marathi import LIP

# rupees, dollars, percent, the point, "to" between two years, the sizes a sum may carry (the longest first), and the short form of a kilometre
SAYS = {
    "gu": ("રૂપિયા", "ડૉલર", "ટકા", "પોઇન્ટ", "થી", "લાખ કરોડ|કરોડ|લાખ|હજાર|અબજ", ("કિમી|કિ\\.મી\\.", "કિલોમીટર")),
    "bn": ("টাকা", "ডলার", "শতাংশ", "দশমিক", "থেকে", "লক্ষ কোটি|লাখ কোটি|কোটি|লক্ষ|লাখ|হাজার|বিলিয়ন", ("কিমি|কি\\.মি\\.", "কিলোমিটার")),
    "ta": ("ரூபாய்", "டாலர்", "சதவீதம்", "புள்ளி", "முதல்", "லட்சம் கோடி|கோடி|லட்சம்|ஆயிரம்|பில்லியன்", ("கிமீ|கி\\.மீ\\.", "கிலோமீட்டர்")),
    "te": ("రూపాయలు", "డాలర్లు", "శాతం", "పాయింట్", "నుంచి", "లక్షల కోట్ల|లక్ష కోట్ల|లక్షల కోట్లు|కోట్లు|కోట్ల|కోటి|లక్షలు|లక్షల|లక్ష|వేలు|వేల|బిలియన్", ("కిమీ|కి\\.మీ\\.", "కిలోమీటర్లు")),
    "kn": ("ರೂಪಾಯಿ", "ಡಾಲರ್", "ಪ್ರತಿಶತ", "ಪಾಯಿಂಟ್", "ರಿಂದ", "ಲಕ್ಷ ಕೋಟಿ|ಕೋಟಿ|ಲಕ್ಷ|ಸಾವಿರ|ಬಿಲಿಯನ್", ("ಕಿಮೀ|ಕಿ\\.ಮೀ\\.", "ಕಿಲೋಮೀಟರ್")),
    "ml": ("രൂപ", "ഡോളർ", "ശതമാനം", "പോയിന്റ്", "മുതൽ", "ലക്ഷം കോടി|കോടി|ലക്ഷം|ആയിരം|ബില്യൺ", ("കിമീ|കി\\.മീ\\.", "കിലോമീറ്റർ")),
    "pa": ("ਰੁਪਏ", "ਡਾਲਰ", "ਫ਼ੀਸਦੀ", "ਪੁਆਇੰਟ", "ਤੋਂ", "ਲੱਖ ਕਰੋੜ|ਕਰੋੜ|ਲੱਖ|ਹਜ਼ਾਰ|ਅਰਬ", ("ਕਿਮੀ|ਕਿ\\.ਮੀ\\.", "ਕਿਲੋਮੀਟਰ")),
}
BLOCK = {"bn": 0x980, "pa": 0xA00, "gu": 0xA80, "ta": 0xB80, "te": 0xC00, "kn": 0xC80, "ml": 0xD00}
MEN = {"kn"}                                             # nothing says the woman recorded for Kannada agreed to it; the man's recordings are Rasa's, like the others


# Slips in the library's tables, and the ending a round number has only when something follows it
RIGHT = {"pa": (("ਪਚਹੱਤ\\b(?!ਰ)", "ਪਚਹੱਤਰ"), ("ਤਹੇਹਰ", "ਤਿਹੱਤਰ"), ("ਉਨਾਹਟ", "ਉਨਾਹਠ")), "te": (("ఒక వెయ్యి", "వెయ్యి"),)}


HUNDREDS = "ನೂರು ಇನ್ನೂರು ಮುನ್ನೂರು ನಾನೂರು ಐನೂರು ಆರುನೂರು ಏಳುನೂರು ಎಂಟುನೂರು ಒಂಬೈನೂರು".split()


def kannada(n: int) -> str:
    """The library loses the tens after a hundred and says eighty-two for eighty-three (test_tongues.py found both), so only its first hundred words are used, set right."""
    from indic_numtowords import num2words
    if n < 100:
        return {83: "ಎಂಬತ್ತಮೂರು", 84: "ಎಂಬತ್ತನಾಲ್ಕು"}.get(n) or num2words(n, lang="kn")
    if n < 1000:
        word = HUNDREDS[n // 100 - 1]
        return word[:-1] + " " + kannada(n % 100) if n % 100 else word
    for size, whole, more in ((10**7, "ಕೋಟಿ", "ಕೋಟಿ"), (10**5, "ಲಕ್ಷ", "ಲಕ್ಷದ"), (1000, "ಸಾವಿರ", "ಸಾವಿರದ")):
        if n >= size:
            return kannada(n // size) + " " + (more + " " + kannada(n % size) if n % size else whole)
    raise ValueError(n)


def count(n: int, code: str) -> str:
    from indic_numtowords import num2words
    if code == "kn" and n < 10**9:
        return kannada(n)
    try:
        said = num2words(n, lang=code)
    except Exception:  # noqa: BLE001 - a number it has no name for is read digit by digit
        said = " ".join(num2words(int(c), lang=code) for c in str(n))
    said = " ".join(re.sub("[\u200b-\u200d]", "", said).split())
    for slip, right in RIGHT.get(code, ()):
        said = re.sub(slip, right, said)
    return said


def joined(m: re.Match, code: str) -> str:
    """A number and the ending written onto it (14টি, 2027లో): said as one word, as they are written."""
    said, end = count(int(m[1][-12:]), code), m[2] or ""
    if code == "ta" and end in ("ம்", "ஆம்") and said.endswith("ு"):
        return said[:-1] + "ாம்"                                   # 25-ம்: the twenty-fifth
    if code == "ml" and end.startswith("ൽ") and said.endswith("്"):
        return said[:-1] + "ിൽ" + end[1:]                          # 2027ൽ: in 2027
    if code == "kn" and end[:1] in ("ರ", "ಕ್") and said.endswith("ು"):
        return said[:-1] + end
    return said + end


def plain(text: str, code: str) -> str:
    """A line as this language says it: no digit and no sign is left."""
    rupee, dollar, share, point, to, sizes, (short, km) = SAYS[code]
    at = BLOCK[code]
    t = unicodedata.normalize("NFC", text).translate({at + 0x66 + i: str(i) for i in range(10)})
    sizes = unicodedata.normalize("NFC", sizes)
    for sign, name in (("₹", rupee), (r"\$", dollar)):
        t = re.sub(sign + rf"\s?([\d.,]*\d)(\s?(?:{sizes}))?", rf"\1\2 {name}", t)
    t = re.sub(r"(\d),(?=\d)", r"\1", t).replace("%", f" {share} ")
    t = re.sub(short, km, t)
    t = re.sub(r"(\d)\s?[–-]\s?(?=\d)", rf"\1 {to} ", t)
    t = re.sub(r"(\d+)\.(\d+)", lambda m: f"{count(int(m[1][-12:]), code)} {point} {' '.join(count(int(c), code) for c in m[2][:4])}", t)
    t = re.sub(r"[;—–]", ",", t).replace("।", ".")
    keep = re.escape(chr(at)) + "-" + re.escape(chr(at + 0x7F))
    t = re.sub(rf"(\d+)(?:-?([{keep}]+))?", lambda m: joined(m, code), t)
    if code == "te":                                                 # crores of rupees, not crores rupees
        t = re.sub("(కోట్|లక్ష|వే)(?:లు|్లు) (?=రూపాయలు|డాలర్లు)", lambda m: {"కోట్": "కోట్ల ", "లక్ష": "లక్షల ", "వే": "వేల "}[m[1]], t)
    return re.sub(r"\s+([.,])", r"\1", re.sub(r"\s+", " ", re.sub(rf"[^{keep}\s.,:!?-]", " ", unicodedata.normalize("NFC", t)))).strip()


def lip(c: str) -> str:
    """The scripts of India stand in the same order in Unicode, so one table serves them all; Malayalam's bare consonants stand apart."""
    if "ൺ" <= c <= "ൿ":
        return {"ൺ": "nn", "ൻ": "nn", "ർ": "RR", "ൽ": "nn", "ൾ": "nn", "ൿ": "KK"}[c]
    return LIP.get(chr(0x900 + (ord(c) & 0x7F)), "") if 0x980 <= ord(c) < 0xD80 else LIP.get(c, "")
