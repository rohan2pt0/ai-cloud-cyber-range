"""The languages of your own machine (doc 53): what a phone needs to translate by itself, kept here so no phone ever asks an outside site.

  ./securax voice ears        fetches these too (about 240 MB, once), beside what a phone needs to listen

TinyTranslate (Apache-2.0, model files included), one exact version, each file checked against its fingerprint before it takes its place. If the makers change or
remove a file, what is here stays and the new one is not taken. A machine without them changes nothing: the app then does not offer to translate.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from governance.hear import _get, right  # noqa: E402

HERE = ROOT / "guiding-map" / "translate" / "packs"
BASE = "https://dkaraush.github.io/tinytranslate/models/"
# file: (bytes, fingerprint). A language is three files: its words, the part that reads it and the part that writes it.
FILES = {
    "core": (25417297, "3c018c6c600e34404f85a8b31a82ffb93d2373e8672c84a063d5e667d8221d07"),
    "en": (3379341, "86a555b72fd433fd9e113449ac5d7ba07de886238d8c4177b2783f7f8fbda34b"),
    "en_in": (7045355, "3fa24794a4f2da8e5e7b62ca816a629f4e8b86a402beae0d3a28f9256f1761f7"),
    "en_out": (7479962, "ef7520183495692863a3308e9a60d87630ba10479b420b2e8e224f07fa6fc9a2"),
    "hi": (3403029, "361eda6c85e461f1bfb92988467b4af79526c21c15b31f29b456bb4264abce38"),
    "hi_in": (7006245, "82d1c8ff3802810100791722f37ef6d68ddb6c43486bc7a9a8928ecb3aa76ffa"),
    "hi_out": (7438581, "1d8919d12169eb0c711d9654441656276508a2814d582eda6029e57979e30a94"),
    "mr": (3401585, "6bc009d32213874055cba2c3f89dcc1d142a67c187bc23382b9b1ff8cc9fcbc5"),
    "mr_in": (6991631, "f8baca72e96e7124f22ed50bd9b6a6b79c9acd32e1450e6a19ecf4fdb5f1bf8a"),
    "mr_out": (7438991, "077106087fdc0e138087df497f0447ebf78d789a324d421525a10edcf59c3c58"),
    "gu": (3392050, "7954e673819410d1c440ef72ec0b398b5cb2056c65b8beb13a5f7af7811c3e98"),
    "gu_in": (6988932, "da725b8fb94f6defdafa6e13e7f7db656ea1e29e3d5f4607c0ec7428948c50b3"),
    "gu_out": (7436269, "3e8cdcd8c6638c82dc67aa486b7ed016c39e48f1b691a15c213436cc7a326648"),
    "bn": (3404511, "9a2ab8b8b098c437137695c212310b174f2e0b12503e8434d9654b40789f6fd3"),
    "bn_in": (7002511, "fbdc73ad1d0bc8ef418fbf0f6adcbb151004c21e2bb39b541bca48c1e1c72d00"),
    "bn_out": (7400232, "52a924b26525ec59e918bdb158eab3b770c963068543bcff5092c4fdd3955425"),
    "ta": (3396960, "45d16374d3617e8913857df7e593417acf3c8f01ff0a954dcb56635f9edb2ac5"),
    "ta_in": (6996051, "51ecd2f0f3ca0f25df4170c712f9cda0729408f9f82143225e3561afaf2f008a"),
    "ta_out": (7401013, "88a4ea5b76cf618f5370eb2785b94e8ac98c49b5a6ae6a368660c55897dc2875"),
    "te": (3405337, "cdf6f83590fc070edc5b6c4c1bac1eb47ab72ade63359507e030f7a476b4ee91"),
    "te_in": (6998664, "71e5cbfe86f8a091995003d18d619c7ce659b3c1dc3bf0f8603c4a2cf4d8fec9"),
    "te_out": (7398404, "511d8605add65de8f0f94a440e9e3a22b9bf79190c50bbfb3b66240231b83840"),
    "kn": (3396591, "3c6b25c660112ec576f6a416615cf0e50148f55df70d4dfc55852eb35c089482"),
    "kn_in": (6993443, "23e9f6ca214d6912926695363580dfdc84d1926255121b657af542d1f8499cee"),
    "kn_out": (7398539, "9dc579c3bd7ac91fa31aad6f39950b21aa5221035f31e68a3dddf75cb2d86504"),
    "ml": (3395453, "a6486caec9f3c8db177854dccd94d99d00a8ae27686fdfa9f06d91e811c5baed"),
    "ml_in": (6999399, "cea9c4be6eadaaa34c8060a5bd20ac07532d85737ea7fb3c6ced9408fce8da6b"),
    "ml_out": (7398829, "3fca5785e701359a1b91998da1af53b450869c4cb65e88faa8ae03d7575e2b24"),
    "pa": (3388779, "42c643c5b644c12dc0ba22bd50f1e091d17e01de342e598384adf79d2f89f80a"),
    "pa_in": (6986550, "1e405e884e2fd78812b723c97bb49ab87807940954a396565206892792045ed2"),
    "pa_out": (7437529, "c4fcbb3f58495e1a42f0147db3cb2aa96ae83f04c9d077b39aa8eb7103d3664b"),
    "ur": (3383618, "1ba75d0da261dbe9d50325a256336e5e19606a3c20686ba518e4f6e5e5ef96cf"),
    "ur_in": (7011668, "595be19e7c0bcfddce2a1f3a8e16a3daf2d2548b6a02bea562df54acf92e553a"),
    "ur_out": (7440682, "586fe42357037f836b73323285357d3e73972d131a2a694af87e3efb4d9e8971"),
    "or": (3410192, "b1fe095dd5b87a3c235c0080e0028ce6a9c89747f8df8ccb7481c639a319b838"),
    "or_in": (6990995, "8ab580095fd633dac22b685224be91307a3d460874543bf48e893c465cd5e213"),
    "or_out": (7396038, "f6c5a1b6e7e0aa40e7646ee23b17a3ed9c8ef5a0a45f069dfe57336ff6c96015"),
}


def fetch(get=_get, here: pathlib.Path = HERE) -> list:
    """Bring what is missing. ready.json names only the languages that are whole and here; it is what the app reads."""
    here.mkdir(parents=True, exist_ok=True)
    ok = set()
    for name, (size, print_) in FILES.items():
        f = here / (name + ".ttpack.gz")
        try:
            if not (f.is_file() and right(f.read_bytes(), size, print_)):
                data = get(BASE + f.name)
                if not right(data, size, print_):
                    continue
                part = here / (name + ".part")
                part.write_bytes(data)
                part.chmod(0o644)
                part.replace(f)
            ok.add(name)
        except OSError:
            continue
    langs = [n for n in FILES if "_" not in n and n != "core" and {n, n + "_in", n + "_out"} <= ok] if "core" in ok else []
    keep = {"core", *langs, *(n + e for n in langs for e in ("_in", "_out"))} if langs else set()
    part = here / "ready.json.part"
    part.write_text(json.dumps({"langs": langs, "files": {n: FILES[n] for n in FILES if n in keep}}), "utf-8")
    part.chmod(0o644)
    part.replace(here / "ready.json")
    return langs
