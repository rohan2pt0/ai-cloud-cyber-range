"""The architecture map: one page that shows how SecuRAX is built and defended, rebuilt from the repository on every build.

    python3 tools/architecture_map.py                 write guiding-map/map.html (served next to the Life OS; not in git)
    python3 tools/architecture_map.py OUT.html        write it somewhere else (tools/pwa_publish.py writes app/map.html)
    python3 tools/architecture_map.py --json          print the computed data, for a quick look

What is computed, so it can never drift from the code: the threat counts per component, the STRIDE heatmap, the
accepted-risk register (governance/threat-models.json), the sign-in doors (governance/identity.json), the open security
work (governance/queue.json, gate "security") and the version stamp (governance/buildinfo.py: release, changes since it,
commit, date). What is drawn by hand lives in tools/architecture_map/template.html: the parts of the estate, ports, data
stores, defence layers, the regulatory map and the diagrams. When the diagrams in doc 138 change after the pictures
were drawn, the page says so and points to the documentation rather than showing an old picture as current.
Standard library only; no network.
"""
from __future__ import annotations

import calendar
import datetime as dt
import hashlib
import importlib.util
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "tools" / "architecture_map" / "template.html"
DIAGRAMS_DRAWN = ROOT / "tools" / "architecture_map" / "diagrams.sha256"   # hash of doc 138's mermaid when the SVGs were drawn
DOC138 = ROOT / "docs" / "securax" / "138-ARCHITECTURE-MAP.md"
DEFAULT_OUT = ROOT / "guiding-map" / "map.html"

SHORT = {   # short labels for the heatmap; a new model without one falls back to its name, cut at a word
    "move-phone": "Move to another phone", "sync-mailbox": "Two-way sync mailbox (design)",
    "wind-flag": "Life OS summit flag (weather)", "command-door": "Command Center door",
    "kit-lock": "Kit app lock (Vantage)", "hosted-apps": "Hosted Life OS and Vantage + OneDrive",
    "lifeos-backup": "Life OS backup file", "threat-news": "Threats in the news", "lifeos-lock": "Life OS privacy lock",
    "lifeos-share-in": "Share into the Life OS", "life-os-bank-mail": "Bank alerts from Outlook",
    "estate-sms-inbox": "Estate SMS inbox", "estate-web-push": "Estate web push", "scheme-watch": "Scheme watch",
    "deterministic-backbone": "Deterministic backbone (AI gate)", "ci-mirror-and-second-host": "CI mirror and second host",
}
PROVIDER = {"microsoft": "Microsoft", "google": "Google", "cloudflare": "Cloudflare Access", "tailscale": "Tailscale",
            "azure": "Azure", "aws": "AWS", "gcp": "Google Cloud", "github": "GitHub", "various": "Several", "none": "none"}
PROTOCOL = {"oauth2-pkce": "OAuth 2.0 + PKCE", "oidc": "OIDC", "device-code": "device code", "api-key": "API key", "none": "none"}


def _load(rel: str) -> dict:
    return json.loads((ROOT / rel).read_text("utf-8"))


def _cut(text: str, n: int) -> str:
    text = " ".join(str(text).split())
    return text if len(text) <= n else text[: text.rfind(" ", 0, n)].rstrip(",;:") + "…"


def _short(mid: str, name: str) -> str:
    return SHORT.get(mid) or _cut(name.split(":")[0], 40)


def _buildinfo() -> dict:
    spec = importlib.util.spec_from_file_location("securax_buildinfo", ROOT / "governance" / "buildinfo.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.info(ROOT)


def diagrams_hash(doc: pathlib.Path | None = None) -> str:
    """sha256 of the mermaid blocks in doc 138 ("" when the doc is absent): what the drawn pictures must match."""
    doc = doc or DOC138
    if not doc.is_file():
        return ""
    blocks = re.findall(r"```mermaid\n(.*?)```", doc.read_text("utf-8"), re.S)
    return hashlib.sha256("\n---\n".join(b.strip() for b in blocks).encode()).hexdigest() if blocks else ""


def compute(build: dict | None = None) -> dict:
    build = dict(build or _buildinfo())
    day = dt.date.fromisoformat(build.get("date") or dt.date.today().isoformat())
    month_end = day.replace(day=calendar.monthrange(day.year, day.month)[1])

    models = _load("governance/threat-models.json")["models"]
    tm, heat, accepted = {}, [], []
    for mid, m in models.items():
        ts = m["threats"]
        st = [sum(t["status"] == s for t in ts) for s in ("mitigated", "accepted", "not-applicable")]
        tm[mid] = [len(ts), *st]
        row = {"id": mid, "n": _short(mid, m["name"])}
        for letter in "STRIDE":
            these = [t for t in ts if t["stride"] == letter]
            row[letter] = [len(these), sum(t["status"] == "accepted" for t in these)]
        heat.append(row)
        accepted += [[t.get("review", ""), mid, t["id"], t["stride"], t["threat"], t.get("reason", "")]
                     for t in ts if t["status"] == "accepted"]
    accepted.sort()
    due_month = sum(1 for a in accepted if a[0] and a[0] <= month_end.isoformat())

    services = _load("governance/identity.json")["services"]
    ids, separate = [], []
    for s in services.values():
        scopes = ", ".join(s.get("scopes") or []) or "none"
        later = s.get("asked_when_used") or {}
        if later:
            scopes += "; " + ", ".join(later) + " only when used"
        ids.append([s["name"], PROVIDER.get(s.get("provider", ""), s.get("provider", "")),
                    PROTOCOL.get(s.get("protocol", ""), s.get("protocol", "")), scopes, s.get("login", "")])
        if s.get("login") == "separate":
            separate.append(PROVIDER.get(s.get("provider", ""), s["name"]) if s.get("provider") != "various" else "AI keys")

    gaps = [[_cut(i["ask"], 220), _cut(i.get("next", ""), 240), i.get("due", ""), "queue: " + i["id"]]
            for i in _load("governance/queue.json")["items"] if i.get("gate") == "security" and i.get("state") == "open"]
    if due_month:
        gaps.append([f"{due_month} accepted risks are due for review by {month_end:%d %B %Y}",
                     "Review each: mitigate it, accept it again with a new date and reason, or rule it out",
                     month_end.isoformat(), "governance/threat-models.json"])
    gaps.sort(key=lambda g: (g[2] or "9999", g[0]))

    totals = [sum(v[i] for v in tm.values()) for i in range(4)]
    drawn = DIAGRAMS_DRAWN.read_text("utf-8").strip() if DIAGRAMS_DRAWN.is_file() else ""
    now = diagrams_hash()
    build["diagramsStale"] = bool(now and drawn and now != drawn)
    return {
        "TM": tm, "SEC": {"H": heat, "A": accepted}, "IDS": ids, "GAPS": gaps, "BUILD": build,
        "K": {"threats": totals[0], "mitigated": totals[1], "accepted": totals[2], "ruledOut": totals[3],
              "models": len(models), "dueMonth": due_month, "today": day.isoformat(), "monthEnd": month_end.isoformat(),
              "monthEndText": f"{month_end.day} {month_end:%B %Y}", "separate": len(separate),
              "separateNames": ", ".join(separate) or "none"},
    }


def _js(value) -> str:
    """JSON that is safe inside a <script>: no early </script>, no HTML comment opener."""
    return json.dumps(value, ensure_ascii=False).replace("</", "<\\/").replace("<!--", "<\\!--")


def render(data: dict, template: str | None = None) -> str:
    page = template if template is not None else TEMPLATE.read_text("utf-8")
    for key in ("TM", "SEC", "IDS", "GAPS", "K", "BUILD"):
        page, n = re.subn(r"/\*@" + key + r"@\*/(\{[^;\n]*?\}|\[\])", lambda _m, k=key: _js(data[k]), page, count=1)
        if n != 1:
            raise ValueError(f"template has no /*@{key}@*/ placeholder")
    return page


def build(out: pathlib.Path = DEFAULT_OUT, info: dict | None = None) -> pathlib.Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(render(compute(info)), "utf-8")
    return out


def main(argv: list[str]) -> int:
    if argv[:1] == ["--json"]:
        print(json.dumps(compute(), indent=1, ensure_ascii=False))
        return 0
    if argv[:1] == ["--drawn"]:          # after redrawing the diagrams from doc 138: record what they were drawn from
        DIAGRAMS_DRAWN.write_text(diagrams_hash() + "\n", "utf-8")
        print("recorded the diagrams' source hash")
        return 0
    out = build(pathlib.Path(argv[0]) if argv else DEFAULT_OUT)
    k = compute()["K"]
    print(f"architecture map: {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}  "
          f"({k['models']} threat models, {k['threats']} threats, {k['accepted']} accepted, {k['dueMonth']} due this month)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
