"""Models kept for named people (owner 2027-01-01; threat model open-mind). A model that refuses less is useful to the one person who asked
for it and wrong for everyone else, so the gateway, not a page, decides who may reach it: nobody, until OPENMIND_FOR names them.

    OPENMIND_FOR   sign-in subjects, comma-separated. The word `here` stands for a gateway with sign-in off (one person's own machine).

It only ever talks: whatever tools a caller offers are taken away, so it can never act. Every other rail stays as it is for all models:
redaction, data residency, the injection checks, the allowance, the kill switch and the audit chain.
"""
from __future__ import annotations

import fnmatch
import os

ALIASES = ("open-mind*",)
ACTS = ("tools", "tool_choice", "functions", "function_call", "parallel_tool_calls")


def is_reserved(model: str) -> bool:
    # a router may be asked with a prefix or in capitals; the name decides, wherever it stands
    return any(fnmatch.fnmatchcase(part, a) for part in str(model or "").strip().lower().split("/") for a in ALIASES)


def allowed(ident) -> bool:
    named = {x.strip() for x in os.getenv("OPENMIND_FOR", "").split(",") if x.strip()}
    if ident.method == "none":
        return "here" in named and os.getenv("AUTH_MODE", "off").strip().lower() == "off"
    return ident.method == "jwt" and ident.subject in named          # a person's own sign-in; a program's key never counts


def talk_only(payload: dict) -> dict:
    for k in ACTS:
        payload.pop(k, None)
    return payload
