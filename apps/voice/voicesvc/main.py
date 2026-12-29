"""The voice of this machine (doc 53): a line of words in, its sound and lips out. No account, no cloud, no record: the words live only while they are being said."""
import base64
import contextlib
import os
import pathlib
import threading

from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool

from .speak import VOICES, Speaker, mp3

MOST, WAITING = 420, 6                      # letters in one line; lines that may wait their turn
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
_one, _queue, _speaker = threading.Lock(), threading.BoundedSemaphore(WAITING), None


def speaker() -> Speaker:
    global _speaker
    if _speaker is None:
        _speaker = Speaker(pathlib.Path(os.environ.get("VOICE_MODELS", "/models")), int(os.environ.get("VOICE_THREADS", "2")))
    return _speaker


def _say(text: str, voice: str) -> dict:
    with _one:
        pcm, shapes = speaker().say(text, voice)
    return {"sound": base64.b64encode(mp3(pcm)).decode(), "lips": shapes}


@app.get("/voice/healthz")
def healthz() -> dict:
    return {"ok": True}


@app.post("/voice/say")
async def say(request: Request) -> dict:
    # Only a page of this very address may ask: another site can neither send JSON here nor pretend to be ours
    if request.headers.get("sec-fetch-site", "same-origin") != "same-origin" or not request.headers.get("content-type", "").startswith("application/json"):
        raise HTTPException(403, "this voice answers its own pages only")
    if int(request.headers.get("content-length") or 0) > 4000:
        raise HTTPException(413, "one line at a time")
    b = await request.json()
    text, voice = (b.get("text"), b.get("voice")) if isinstance(b, dict) else (None, None)
    if not isinstance(text, str) or not text.strip() or len(text) > MOST or voice not in VOICES:
        raise HTTPException(422, f"one line of up to {MOST} letters, in a voice this machine has")
    if not _queue.acquire(blocking=False):
        raise HTTPException(429, "too many lines at once", headers={"Retry-After": "3"})
    try:
        return await run_in_threadpool(_say, text, voice)
    except ValueError as e:
        raise HTTPException(422, "there is nothing in that line to say") from e
    finally:
        with contextlib.suppress(ValueError):
            _queue.release()
