"""Three emergency codes, any two of which open the vault (threat model `provider-keys`). One lost code loses nothing; one stolen code
opens nothing. This is Shamir's secret sharing over GF(256), byte by byte: the secret is the value at 0 of a random straight line, and each
code is one more point on that line. Two points fix a line; one point says nothing at all about it, for any computer, quantum included.

A code reads SX1-2-K7QM-...: the number of the code, the set it belongs to (codes of an old set never mix with a new one), the share
and a check that catches a mistyped letter. Standard library only; keystore.py is the only caller.
"""
from __future__ import annotations

import base64
import hashlib
import re
import secrets

COUNT, NEED = 3, 2
_SWAP = str.maketrans("0189", "OIBG")          # digits base32 never uses, typed for the letters they look like


def _mul(a: int, b: int) -> int:
    """Multiply in GF(256) with the AES polynomial. No table and no data-dependent branch."""
    r = 0
    for _ in range(8):
        r ^= a & -(b & 1)
        a = ((a << 1) ^ (0x11B & -(a >> 7))) & 0x1FF
        b >>= 1
    return r & 0xFF


def _inv(a: int) -> int:
    r = 1
    for _ in range(254):                       # a^254 = a^-1
        r = _mul(r, a)
    return r


def _check(body: bytes) -> bytes:
    return hashlib.sha256(b"securax-breakglass" + body).digest()[:3]


def split(secret: bytes) -> list[str]:
    slope, set_id = secrets.token_bytes(len(secret)), secrets.token_bytes(5)
    out = []
    for x in range(1, COUNT + 1):
        body = bytes([x]) + set_id + bytes(s ^ _mul(k, x) for s, k in zip(secret, slope))
        text = base64.b32encode(body[1:] + _check(body)).decode()
        out.append(f"SX1-{x}-" + "-".join(text[i:i + 4] for i in range(0, len(text), 4)))
    return out


def parse(code: str) -> tuple[int, bytes, bytes]:
    """(number, set, share). A ValueError says in plain words what is wrong with this one code and never repeats it."""
    m = re.fullmatch(r"SX[1I][1-3I]([A-Z2-7]{64})", re.sub(r"[^A-Z0-9]", "", str(code).upper())[:4]
                     + re.sub(r"[^A-Z0-9]", "", str(code).upper())[4:].translate(_SWAP))
    if not m:
        raise ValueError("that is not a whole emergency code: it starts with SX1 and has 16 groups of 4 after its number")
    x = 1 if m.group(0)[3] == "I" else int(m.group(0)[3])
    raw = base64.b32decode(m.group(1))
    if _check(bytes([x]) + raw[:-3]) != raw[-3:]:
        raise ValueError(f"code {x} has a wrong letter in it: check it against your copy")
    return x, raw[:5], raw[5:-3]


def join(codes: list[str]) -> bytes:
    pts = {}
    for c in codes:
        x, set_id, share = parse(c)
        pts[x] = (set_id, share)
    if len(pts) < NEED:
        raise ValueError("two DIFFERENT codes are needed")
    (x1, (s1, y1)), (x2, (s2, y2)) = list(pts.items())[:2]
    if s1 != s2:
        raise ValueError("these codes come from two different sets: use two from the newest set")
    d = _inv(x1 ^ x2)
    a, b = _mul(x2, d), _mul(x1, d)
    return bytes(_mul(p, a) ^ _mul(q, b) for p, q in zip(y1, y2))
