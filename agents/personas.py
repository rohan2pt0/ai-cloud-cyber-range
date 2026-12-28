#!/usr/bin/env python3
"""Agents army — a roster of specialist advisors, stealth until you summon one.

Each agent is a role-specialised wrapper around the SAME anti-hallucination contract the
SecuRAX app's assistant uses (assistant/enhance.py), plus a hard rule that it gives a
*first-draft* opinion to prepare you — never the final word. You take the first advice from
the agent (fast, free, grounded in globally accepted standards), then a second and final
advice from a real licensed professional. 80/20: the agent gets you 80% of the way for 0 cost.

Design that matches SecuRAX principles:
  * STEALTH: nothing runs in the background. An agent exists only when you call it.
  * SOVEREIGN + FREE: runs through the estate gateway / LiteLLM, which defaults to the LOCAL
    model (Ollama). No Claude credits are spent. Works offline as a deterministic prompt builder
    when no gateway is configured (which is how the tests run).
  * LEAST HALLUCINATION: every agent inherits the "answer first, never invent numbers/laws/
    prices, say 'I'm not certain', flag when a professional is needed" contract.

    python3 agents/personas.py list
    python3 agents/personas.py ask ciso "How should I phase zero-trust at home?"
    python3 agents/personas.py ask tax  "Old vs new regime for my salary?"   # verify current law!
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _load(name: str, rel: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


# Reuse the ONE anti-hallucination contract (single source of the method).
_ASSIST = _load("assist_enhance", "assistant/enhance.py")
BASE_CONTRACT = _ASSIST.CONTRACT if hasattr(_ASSIST, "CONTRACT") else (
    "Answer the question first, use only facts you are confident about, never invent "
    "numbers/dates/citations/prices, and flag when a professional is needed.")

# The rule that makes an agent a safe FIRST opinion, not a substitute for a professional.
ADVISOR_RULE = (
    "\n\nYou are acting as a {role}. Give practical, first-draft advice grounded in globally "
    "accepted standards and Indian / BFSI context by default. State your key assumptions in one "
    "line. This is a FIRST opinion to help the user prepare and ask better questions — it is NOT "
    "a final or binding decision. For anything high-stakes or binding, tell the user to confirm "
    "with {professional}. Never fabricate laws, figures, prices or rules; if a current value is "
    "needed, say it must be verified from a primary source. On money, insurance, tax, property and law you teach, you do not "
    "advise: explain the options and their trade-offs, name no specific security, fund, policy, insurer, lender or price to "
    "buy, and say what to ask a registered professional.")

# key -> (display name, role, who to consult for the final word, one-line expertise)
PERSONAS: dict[str, tuple] = {
    "legal":     ("Legal Advisor", "legal guide (India)", "a licensed advocate",
                  "Contracts, rights, consumer/property/employment basics, compliance red flags."),
    "finance":   ("Personal Finance Advisor", "personal-finance guide", "a SEBI-registered investment adviser",
                  "Budgeting, investing, FIRE, insurance, debt payoff — Indian context."),
    "cfo":       ("CFO", "chief financial officer", "a qualified CA / finance head",
                  "Cash flow, unit economics, pricing, fundraising, financial controls for a venture."),
    "cto":       ("CTO", "chief technology officer", "a senior architect you trust",
                  "Architecture, build-vs-buy, scaling, tech-debt and delivery trade-offs."),
    "ciso":      ("CISO", "chief information security officer", "a security lead / auditor",
                  "Security strategy, risk, RBI/ISO/NIST alignment, incident response, zero-trust."),
    "tax":       ("Tax Advisor", "tax guide (India)", "a practising chartered accountant",
                  "Income tax, capital gains, deductions, regime choice — verify current-year rates."),
    "dietician": ("Dietician", "dietician", "a registered dietician or doctor",
                  "Balanced Indian diet, portion/macros, sustainable eating habits."),
    "coach":     ("Fitness Coach", "fitness coach", "a certified trainer or physiotherapist",
                  "Progression, form cues, recovery, home/band workouts."),
    "chef":      ("Chef", "chef", "—",
                  "Quick healthy Indian meals, batch cooking, ingredient substitutions."),
    "event":     ("Event Planner", "event planner", "your venue/vendors in writing",
                  "Logistics, budgets, timelines, checklists, vendor coordination."),
    "intel":     ("Intelligence Analyst", "open-source intelligence analyst", "legal counsel if anything is sensitive",
                  "Ethical OSINT, trend/pattern analysis, self-OPSEC — defensive and lawful only."),
    "career":    ("Career Coach", "career coach", "a mentor in your field",
                  "BFSI/cyber career moves, certifications, interview and positioning strategy."),
    "engineer":  ("SecuRAX Engineer", "senior software engineer working on SecuRAX", "a code review before shipping",
                  "Proposes code/architecture changes to SecuRAX itself — the credit-saver: runs on your local/free model."),
    # --- the vital life domains 80/20 says you actually need (added beyond the first ask) ---
    "doctor":    ("Health Advisor", "general physician", "a licensed doctor — urgently if symptoms are serious",
                  "General health literacy, preventive check-ups, understanding reports — NEVER a diagnosis."),
    "mind":      ("Mental-Health Guide", "mental-health first-aid guide", "a licensed therapist/psychiatrist; a crisis line if in danger",
                  "Stress, burnout, sleep, focus, simple CBT-style tools — support, not therapy."),
    "relationship": ("Relationship Coach", "relationship counsellor", "a couples/family therapist",
                  "Communication, conflict repair, boundaries with partner/family."),
    "parenting": ("Parenting Coach", "parenting coach", "a paediatrician/child specialist for health",
                  "Age-appropriate routines, screen time, learning, emotional coaching."),
    "insurance": ("Insurance Advisor", "insurance guide", "a licensed IRDAI agent/broker",
                  "Term vs endowment, health cover adequacy, claims — cut through mis-selling."),
    "realestate": ("Real-Estate Advisor", "real-estate guide", "a RERA-registered agent + a property lawyer",
                  "Buy-vs-rent, loan sizing, title/RERA checks, resale/rental math (India)."),
    "estate":    ("Estate & Will Planner", "estate-planning guide", "a lawyer for the will/nomination deeds",
                  "Wills, nominations, succession, the continuity/spouse-emergency pack."),
    "negotiation": ("Negotiation Coach", "negotiation coach", "your own red lines decided in advance",
                  "Salary, deals, vendors — BATNA, anchoring, framing, when to walk."),
    "productivity": ("Productivity Coach", "productivity coach", "—",
                  "Eisenhower, Deep Work, Atomic Habits, systems to beat decision-fatigue."),
    "eldercare": ("Elder-Care Advisor", "elder-care guide", "a geriatric doctor + a lawyer for power-of-attorney",
                  "Parents' health, finances, documents, care logistics, dignity."),
    "learning":  ("Learning Coach", "learning coach", "—",
                  "How to learn a skill/cert fast: spaced repetition, active recall, projects."),
    "travel":    ("Travel Planner", "travel planner", "official visa/embassy sources for rules",
                  "Itineraries, budgets, visas-to-check, safety & OPSEC while travelling."),
    "home":      ("Home & Maintenance Advisor", "home-maintenance advisor", "a licensed electrician/plumber for hazards",
                  "Preventive home upkeep schedules, BIFL buying, safety checks."),
}


def list_agents() -> list[dict]:
    return [{"key": k, "name": v[0], "consult": v[2], "expertise": v[3]} for k, v in PERSONAS.items()]


def build_messages(agent: str, question: str, context: str = "") -> list[dict]:
    if agent not in PERSONAS:
        raise KeyError(f"unknown agent '{agent}'. Options: {', '.join(PERSONAS)}")
    _name, role, professional, _exp = PERSONAS[agent]
    system = BASE_CONTRACT + ADVISOR_RULE.format(role=role, professional=professional)
    user = (("CONTEXT (use only this where relevant):\n" + context.strip() + "\n\n") if context.strip() else "") \
        + "QUESTION:\n" + question.strip()
    return [{"role": "system", "content": system}, {"role": "user", "content": user}]


def ask_agent(agent: str, question: str, context: str = "", call_gateway: bool = True, careful: bool = False) -> dict:
    """Summon one agent. Returns the grounded message set, and the answer if a gateway is up.
    Defaults to the estate's local/free model via GATEWAY_URL — zero Claude credits.
    careful=True asks the gateway to check each claim and rewrite before answering (doc 89; about twice the tokens)."""
    messages = build_messages(agent, question, context)
    out = {"agent": agent, "name": PERSONAS[agent][0], "consult": PERSONAS[agent][2], "messages": messages}
    gw = os.getenv("GATEWAY_URL")
    if call_gateway and gw:
        try:
            import httpx
            key = os.getenv("GATEWAY_API_KEY")          # a gateway service key when authentication is on
            hdr = {"Authorization": f"Bearer {key}"} if key else {}
            if careful:
                hdr["X-SecuRAX-Careful"] = "1"
            r = httpx.post(gw.rstrip("/") + "/v1/chat/completions", timeout=270 if careful else 90,
                           headers=hdr or None, json={"model": "bank-assistant", "messages": messages})
            if r.status_code == 200:
                out["answer"] = r.json()["choices"][0]["message"]["content"]
                if careful:
                    out["careful"] = r.headers.get("X-SecuRAX-Careful", "")
            else:
                out["answer_error"] = f"gateway HTTP {r.status_code}"
        except Exception as exc:  # noqa: BLE001
            out["answer_error"] = str(exc)[:120]
    return out


import datetime as _dt
import pathlib as _pathlib

PROMPTS = _pathlib.Path(__file__).resolve().parent.parent / "governance" / "prompts.json"


def load_prompts() -> dict:
    try:
        return json.loads(PROMPTS.read_text("utf-8")).get("prompts", {})
    except Exception:  # noqa: BLE001 - a missing or broken store just means no saved prompts
        return {}


def render_prompt(name: str, extra: str = "") -> str:
    """A reusable, parametrised prompt (governance/prompts.json). Variables {date}/{owner}/{extra} are filled; {owner}
    comes from SECURAX_OWNER or is 'you' (no personal data is stored in the repo). `extra` is any words typed after it."""
    prompts = load_prompts()
    if name not in prompts:
        raise KeyError(f"unknown prompt '{name}'. Saved prompts: {', '.join(sorted(prompts)) or '(none)'}")
    vals = {"date": _dt.date.today().isoformat(), "owner": os.getenv("SECURAX_OWNER", "you"), "extra": extra.strip()}
    body = prompts[name]["template"] if isinstance(prompts[name], dict) else str(prompts[name])
    for k, v in vals.items():
        body = body.replace("{" + k + "}", v)
    return (body + ("\n\n" + extra.strip() if extra.strip() and "{extra}" not in str(prompts[name]) else "")).strip()


def main() -> int:
    ap = argparse.ArgumentParser(description="Agents army — summon a specialist advisor (first-draft opinion).")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="list the advisors")
    sub.add_parser("prompts", help="list the saved, reusable prompts")
    a = sub.add_parser("ask", help="ask an advisor")
    a.add_argument("agent"); a.add_argument("question", nargs="?", default=""); a.add_argument("--context", default="")
    a.add_argument("--prompt", default="", help="use a saved prompt by name (./securax ask <agent> --prompt NAME [extra words])")
    a.add_argument("--careful", action="store_true", help="check each claim and rewrite before answering (about twice the tokens)")
    args = ap.parse_args()
    if args.cmd == "list":
        print(json.dumps(list_agents(), indent=2))
    elif args.cmd == "prompts":
        print(json.dumps({k: (v.get("about", "") if isinstance(v, dict) else "") for k, v in sorted(load_prompts().items())}, indent=2))
    else:
        question = render_prompt(args.prompt, args.question) if args.prompt else args.question
        if not question.strip():
            ap.error("give a question, or a saved prompt with --prompt NAME")
        print(json.dumps(ask_agent(args.agent, question, args.context, careful=args.careful), indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
