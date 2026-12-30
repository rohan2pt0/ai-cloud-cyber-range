"""Run once while the image is built: the Marathi voice, one exact version, each file checked against its fingerprint. A wrong or missing file stops the build."""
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


def main(to: pathlib.Path) -> int:
    to.mkdir(parents=True, exist_ok=True)
    for name, print_ in FILES.items():
        for again in range(4):
            try:
                with urllib.request.urlopen(FROM + name, timeout=120) as r:      # noqa: S310 (one fixed https address)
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
    return 0


if __name__ == "__main__":
    sys.exit(main(pathlib.Path(sys.argv[1])))
