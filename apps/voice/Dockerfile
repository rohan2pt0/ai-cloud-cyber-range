# The voice of this machine: Kokoro-82M on its own processor. Non-root, writes nothing, and runs with no way out to the internet.
FROM python:3.13-slim AS build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
# The voices of Marathi and seven more languages (CC-BY-4.0), checked against their fingerprints as they arrive
COPY fetch_marathi.py .
RUN python fetch_marathi.py /marathi

FROM python:3.13-slim
LABEL org.opencontainers.image.source="https://github.com/rohan2pt0/ai-cloud-cyber-range" \
      org.opencontainers.image.description="SecuRAX voice (words in, speech and lip shapes out; keeps nothing)"
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 LANG=C.UTF-8 VOICE_MODELS=/models HOME=/tmp
# espeak-ng says how a word sounds; it is a program of its own (GPL-3.0), called as one, never part of our code
RUN apt-get update && apt-get install -y --no-install-recommends espeak-ng && rm -rf /var/lib/apt/lists/*
# made first: a folder made by the copy itself would take the files' mode, and nobody could step into it
RUN mkdir -p /models
# The model (Apache-2.0), one exact version, each file checked against its fingerprint
ADD --chmod=644 --checksum=sha256:8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/onnx/model.onnx /models/model.onnx
ADD --chmod=644 --checksum=sha256:669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73 https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/voices/bf_emma.bin /models/bf_emma.bin
ADD --chmod=644 --checksum=sha256:d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/voices/af_heart.bin /models/af_heart.bin
ADD --chmod=644 --checksum=sha256:c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/voices/bm_george.bin /models/bm_george.bin
ADD --chmod=644 --checksum=sha256:1d1f21dd8da39c30705cd4c75d039d265e9bc4a2a93ed09bc9e1b1225eb95ba1 https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/voices/am_michael.bin /models/am_michael.bin
# The Hindi voice of the same model travels with the code: half a megabyte, one download fewer (its fingerprint is held by tests/test_voice.py)
COPY --chmod=644 voices/hf_beta.bin /models/hf_beta.bin
COPY --from=build /marathi /models/marathi
COPY --from=build /tongues /models/tongues
COPY --from=build /install /usr/local
WORKDIR /app
COPY voicesvc ./voicesvc
# not named "voice": Debian already has a group of that name
RUN useradd --uid 10004 --no-create-home --shell /usr/sbin/nologin speaker
USER 10004
EXPOSE 8091
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8091/voice/healthz')"
CMD ["uvicorn", "voicesvc.main:app", "--host", "0.0.0.0", "--port", "8091", "--no-server-header", "--no-access-log"]
