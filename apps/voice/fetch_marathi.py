"""Run once while the image is built: the Marathi voice and the seven others of its maker, each one exact version, every file checked against its fingerprint. A wrong or missing file stops the build."""
import hashlib
import pathlib
import sys
import time
import urllib.request

FROM = "https://huggingface.co/sulabhkatiyar/indic-tiny-tts-marathi/resolve/350f922dbd6b0b6d4f54cbc26e804ce7f24bca6d/"
FILES = {
    "config.json": "3e1bc9c93e394a35e7277905b5992bfe435700f2895c4fa769a8ca83fd8aa73e",
    "onnx/text_encoder.onnx": "32d26cf216f744cb23e8899d1aae9250a54fbff6e5a6e1a7a2cac0e6b5cfd8e3",
    "onnx/flow_decoder.onnx": "a3c746cb8560955d478bef28b059ec25f719cffc72bc6eea014c2f42a356c806",
    "onnx/vocoder.onnx": "44d36238a761750447038895ab194e2378f6f4ba2c2d089a4766fa52810ef353",
}


# The seven other languages: the maker's name for it, one exact version, and the fingerprints of config.json, the text encoder and the flow decoder. The last step, to sound, is the same file for all
MORE = {
    "gu": ("gujarati", "95992eb98bdf0c1c173752f26783410747a9e724",
           "5458b348635d4788db3cd17f18c717dbadba45e7598e27ebd6e150f1dc8276d7",
           "275820514eace183d8028a8a726cd69c8c3fe2eeec9ba8bbc71cc03162b5bc63",
           "4bd15fafdc493974198a6cfa9e9797da3b6c7b00ff12536ae8a1283e2aa58f19"),
    "bn": ("bengali", "7e1ca2947179f676e964de3dc9ff484c6948f71a",
           "d1fb3a15c2a5d6c10de5111934bfada8c2c3cba18ca64bae7e07d18b200e4ee9",
           "d045dfbf357db187f92cb8c231610f0d5e04134f3a5202dfc540e093405f20f6",
           "1e29b324d5ee35945b22932184f8e44ab4de8bd656e2528749602ac071e505cf"),
    "ta": ("tamil", "17681b67fe591d4594a9d2da2efe116ce49575fd",
           "d113ecb455b9936654f48e73553a267048944f9999437316322c834a87be14c8",
           "913df02b6f584c6725ee74c955d7c55544ae5aab62bf66e3f8eb422612f41b67",
           "0cd773b1069dae3a79b9925026a9529a2bb2c4277f219ff76d469a7fcab1eabe"),
    "te": ("telugu", "135ea08dcf0ecae4c6df164598e9cc1d3091fbc4",
           "ef321553a2be00d932d2741ed03c83d7fd01901aebe00b4fe6e43bafdaab67e0",
           "728d9c2529e00d30de480c598369fad24919f83cd0ac44994a64724bbd3e3839",
           "a523c39fe6b5df3a8cc76953fce9572ea6b7d3b8677d9232a4d5968fec75c40d"),
    "kn": ("kannada", "94eeabb26d06168ea4c9a0e5fe0b0cefa7a65bfa",
           "5176a5db4b2151441b5fbae047245917929f770618d47a8cf0316c10f3a32627",
           "e730135421376088175852c081a6288ee70520fa7a162917cca7a5cd5573c668",
           "0d9d29de65f443c07e3f415537651145ed827c440a81bed8ce6c207570fb522c"),
    "ml": ("malayalam", "4a95a196354826c52729065d46da2fa3d4d1dd31",
           "ed92c6bab592ca156d18914bc1610aceee42c17eae4a0feb9a3d1cc4aeacc91a",
           "0effe5e255503c531b4fdc53d7f77ce1e8d03055f5d99e1b8db9d98a335b2c75",
           "b8bed09b9c34d9dc8495e05a3b85ca1f8ad1fa0c8828cd8d6c0269a4d4b86ae8"),
    "pa": ("punjabi", "0a5769ef4ff9ec823cd64ba6b216bd6c8f3c4ca3",
           "60e8debacfc7cdd7e3f3005a27e189d4e52ab4757700b007cb7d80c8aa33a55a",
           "b4ba056dc085d64d159edffcf4c48638786f78d5724e26bccdfe03f5c0504abc",
           "3138e1ccd3d88dedcfee07633e574261c2735408eff23b7fac5e5c16e055af6a"),
}


def main(to: pathlib.Path) -> int:
    fetch(to, FROM, FILES)
    for code, (name, version, *prints) in MORE.items():
        fetch(to.parent / "tongues" / code, f"https://huggingface.co/sulabhkatiyar/indic-tiny-tts-{name}/resolve/{version}/", dict(zip(("config.json", "onnx/text_encoder.onnx", "onnx/flow_decoder.onnx"), prints, strict=True)))
    return 0


def fetch(to: pathlib.Path, base: str, files: dict) -> None:
    to.mkdir(parents=True, exist_ok=True)
    for name, print_ in files.items():
        for again in range(4):
            try:
                with urllib.request.urlopen(base + name, timeout=120) as r:      # noqa: S310 (one fixed https address)
                    data = r.read(80_000_000)
                break
            except OSError:
                if again == 3:
                    raise
                time.sleep(5 * (again + 1))
        if hashlib.sha256(data).hexdigest() != print_:
            sys.exit(f"{name} is not the file that was checked; nothing is built with it")
        f = to / pathlib.PurePosixPath(name).name
        f.write_bytes(data)
        f.chmod(0o644)


if __name__ == "__main__":
    sys.exit(main(pathlib.Path(sys.argv[1])))
