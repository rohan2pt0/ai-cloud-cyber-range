#!/usr/bin/env python3
"""The payment hub: every way money comes in and goes out, at home and abroad, on one page, with one next step.

    ./securax pay                                            this month: in, out, budgets, what is due, and the one thing to do
    ./securax pay keep PRICE [CUR] [--from abroad]           what you keep of a price on each route, after its fees
    ./securax pay in AMOUNT [CUR] "what" --via dodo [--from abroad] [--product ID] [--customer NAME] [--ref REF]
    ./securax pay out AMOUNT [CUR] "what" [--for hosting]    money you spent, under a budget
    ./securax pay budget NAME=AMOUNT ...                     a monthly budget in rupees, for example hosting=2000 ads=5000 (0 removes it)
    ./securax pay due NAME AMOUNT DATE [--every month|year]  a bill or renewal, for example: pay due "Domain" 1200 2027-03-01 --every year
    ./securax pay paid NAME                                  that bill is paid: it goes in the ledger and moves to its next date
    ./securax pay rate USD=88.5                              the exchange rate you use, with today's date (nothing is fetched)
    ./securax pay routes                                     the ways to be paid, what each costs and when to use it
    ./securax pay json                                       the same page for a dashboard

It is a book-keeper and never a till: it moves no money, holds no card, account or key, and calls nobody. Customers pay on the
provider's own page. One ledger, never two: every entry is also Venture's (vault/venture.json), so break-even and the failure
guards see it at once. Budgets, bills and rates are private, in vault/payhub.json. Standard library only. Exit codes: 0 ok, 2 bad usage.
"""
from __future__ import annotations

import datetime as dt
import json
import math
import os
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import venture  # noqa: E402  (its ledger is the one ledger)

FACTS = json.loads((pathlib.Path(__file__).resolve().parent / "payhub.json").read_text("utf-8"))
ROUTES, LIMITS = FACTS["routes"], FACTS["limits"]


def today() -> dt.date:
    return dt.date.today()


def mine() -> dict:
    try:
        d = json.loads((venture.vault() / "payhub.json").read_text("utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def save(d: dict) -> None:
    p = venture.vault() / "payhub.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(d, indent=1, ensure_ascii=False), "utf-8")
    os.chmod(tmp, 0o600)
    tmp.replace(p)


def rs(x: float) -> str:
    """Rupees the Indian way: 1,23,456."""
    n = f"{abs(round(x)):d}"
    head, tail = n[:-3], n[-3:]
    head = re.sub(r"(?<=\d)(?=(\d\d)+$)", ",", head)
    return ("-" if x < 0 else "") + "\u20b9" + (head + "," if head else "") + tail


def rate(cur: str, d: dict) -> float:
    """Rupees for one unit. Raises ValueError with the next step when it is not set."""
    if cur == "INR":
        return 1.0
    r = (d.get("rates") or {}).get(cur)
    if not r:
        raise ValueError(f"No rate for {cur} yet. Set the one you use, for example: ./securax pay rate {cur}=88.5")
    return float(r["inr"])


def number(s: str) -> float:
    v = float(s.replace(",", ""))
    if not math.isfinite(v) or v < 0:
        raise ValueError("The amount must be a number, zero or more.")
    return v


def keep(price: float, cur: str, abroad: bool, d: dict) -> list[dict]:
    """What is left of one sale on each route, in rupees, best first."""
    gross, side, out = price * rate(cur, d), "abroad" if abroad else "home", []
    for k, r in ROUTES.items():
        fee = gross * r["pct_" + side] / 100 + (r["fixed_" + side] * rate(r["fixed_cur"], d) if r["fixed_" + side] else 0)
        out.append({"route": k, "name": r["name"], "gross": gross, "fee": fee, "keep": gross - fee, "use": r["use"]})
    return sorted(out, key=lambda x: -x["keep"])


def fy_start(t: dt.date) -> str:
    return f"{t.year if t.month >= 4 else t.year - 1}-04-01"


def after(d: dt.date, every: str) -> dt.date:
    """The next date; the 31st becomes the last day of a shorter month."""
    y, m = (d.year + 1, d.month) if every == "year" else (d.year + d.month // 12, d.month % 12 + 1)
    for day in range(d.day, 27, -1):
        try:
            return dt.date(y, m, day)
        except ValueError:
            continue
    return dt.date(y, m, min(d.day, 28))


def page() -> dict:
    t, d = today(), mine()
    log = [e for e in venture._mine().get("log", []) if e.get("kind") in ("revenue", "money")]
    month = [e for e in log if str(e.get("d", "")).startswith(t.isoformat()[:7])]
    fy = [e for e in log if str(e.get("d", "")) >= fy_start(t)]
    total = lambda es, kind: sum(float(e["amount"]) for e in es if e["kind"] == kind)   # noqa: E731
    by = {}
    for e in fy:
        if e["kind"] == "revenue":
            by[e.get("via") or "not said"] = by.get(e.get("via") or "not said", 0) + float(e["amount"])
    abroad = sum(float(e["amount"]) for e in fy if e["kind"] == "revenue" and e.get("from") == "abroad")
    spent = {}
    for e in month:
        if e["kind"] == "money":
            spent[e.get("for") or "other"] = spent.get(e.get("for") or "other", 0) + float(e["amount"])
    budgets = [{"name": k, "budget": v, "spent": spent.get(k, 0), "pct": round(100 * spent.get(k, 0) / v)} for k, v in sorted((d.get("budgets") or {}).items()) if v]
    due = sorted(({**x, "days": (dt.date.fromisoformat(x["date"]) - t).days} for x in d.get("due", [])), key=lambda x: x["date"])
    res = {"month": t.isoformat()[:7], "in": total(month, "revenue"), "out": total(month, "money"), "year_in": total(fy, "revenue"), "year_out": total(fy, "money"),
           "year_abroad": abroad, "by_route": by, "budgets": budgets, "unbudgeted": {k: v for k, v in spent.items() if k not in (d.get("budgets") or {})},
           "due": due, "rates": d.get("rates") or {}}
    res["todo"] = todo(res)
    return res


def todo(p: dict) -> list[str]:
    """What needs the person, worst first. The first is the one open action."""
    out = [f"{x['name']} ({rs(x['amount'])}) was due {-x['days']} days ago. Pay it, then: ./securax pay paid \"{x['name']}\"" for x in p["due"] if x["days"] < 0]
    if p["year_in"] >= LIMITS["gst_warn"]:
        out.append(f"{rs(p['year_in'])} has come in this financial year. {FACTS['gst']['say']}")
    out += [f"{b['name']} is over its budget: {rs(b['spent'])} of {rs(b['budget'])}. Stop it, or raise the budget on purpose." for b in p["budgets"] if b["pct"] > 100]
    out += [f"{x['name']} ({rs(x['amount'])}) is due {'today' if not x['days'] else 'in ' + str(x['days']) + ' days'}." for x in p["due"] if 0 <= x["days"] <= LIMITS["due_days"]]
    out += [f"{b['name']} has used {b['pct']}% of its budget." for b in p["budgets"] if LIMITS["budget_warn_pct"] <= b["pct"] <= 100]
    top = max(p["by_route"].items(), key=lambda x: x[1], default=("", 0))
    if p["year_in"] and top[0] in ROUTES and 100 * top[1] / p["year_in"] > LIMITS["one_route_share"] and p["year_in"] > 100000:
        out.append(f"Almost all income comes through {ROUTES[top[0]]['name']}. If it pauses your account, sales stop. Open a second route: ./securax pay routes")
    out += [f"The {c} rate is {(today() - dt.date.fromisoformat(r['d'])).days} days old. Update it: ./securax pay rate {c}=..." for c, r in p["rates"].items() if (today() - dt.date.fromisoformat(r["d"])).days > LIMITS["rate_days"]]
    if not out and not p["budgets"]:
        out.append("Set your first monthly budget, for example: ./securax pay budget hosting=2000 ads=5000")
    return out


def show(p: dict) -> None:
    print(f"\nPayment hub, {p['month']}\n")
    print(f"  In   {rs(p['in']):>12}     this financial year {rs(p['year_in'])}, of which abroad {rs(p['year_abroad'])}")
    print(f"  Out  {rs(p['out']):>12}     this financial year {rs(p['year_out'])}")
    print(f"  Left {rs(p['in'] - p['out']):>12}")
    for b in p["budgets"]:
        print(f"  {b['name'][:16]:<16} {'#' * min(20, round(b['pct'] / 5)):<20} {rs(b['spent'])} of {rs(b['budget'])}")
    for k, v in p["unbudgeted"].items():
        print(f"  {k[:16]:<16} {'no budget yet':<20} {rs(v)}")
    nxt = [x for x in p["due"] if x["days"] >= 0][:1]
    if nxt:
        print(f"  Next bill: {nxt[0]['name']}, {rs(nxt[0]['amount'])}, {nxt[0]['date']}")
    if p["todo"]:
        print(f"\nDo this now: {p['todo'][0]}")
        if len(p["todo"]) > 1:
            print(f"Later ({len(p['todo']) - 1}): " + " | ".join(p["todo"][1:]))
    else:
        print("\nNothing needs you.")


def options(args: list[str], known: tuple) -> tuple[list[str], dict]:
    rest, opt, i = [], {}, 0
    while i < len(args):
        if args[i].startswith("--"):
            if args[i][2:] not in known or i + 1 >= len(args):
                raise ValueError(f"{args[i]} is not known here, or has no value.")
            opt[args[i][2:]] = args[i + 1][:80]
            i += 1
        else:
            rest.append(args[i])
        i += 1
    if opt.get("from", "home") not in ("home", "abroad"):
        raise ValueError("--from is home or abroad.")
    return rest, opt


def book(kind: str, inr: float, what: str, tags: dict) -> None:
    v = venture._mine()
    v["log"] = (v.get("log", []) + [{"d": today().isoformat(), "kind": kind, "amount": round(inr, 2), "what": what[:200], **{k: x for k, x in tags.items() if x}}])[-5000:]
    venture._save(v)


def act(cmd: str, args: list[str]) -> int:
    d = mine()
    if cmd in ("keep", "in", "out"):
        rest, o = options(args, {"keep": ("from",), "in": ("via", "from", "product", "customer", "ref"), "out": ("for",)}[cmd])
        if not rest:
            raise ValueError("Say the amount, for example: ./securax pay " + {"keep": "keep 999", "in": 'in 999 "Personal plan" --via dodo', "out": 'out 500 "Hosting" --for hosting'}[cmd])
        amount, rest = number(rest[0]), rest[1:]
        cur = rest.pop(0) if rest and re.fullmatch(r"[A-Z]{3}", rest[0]) else "INR"
        if cmd == "keep":
            for k in keep(amount, cur, o.get("from") == "abroad", d):
                print(f"  {k['name']:<36} you keep {rs(k['keep']):>10}   fee {rs(k['fee'])}   {k['use']}")
            print("\nBefore your own tax and the bank's exchange margin. Fees as read on the date in: ./securax pay routes")
            return 0
        inr = amount * rate(cur, d)
        paid = {"cur": cur, "paid": amount} if cur != "INR" else {}
        if cmd == "in":
            if o.get("via") not in ROUTES:
                raise ValueError("Say how it came, with --via " + ", ".join(ROUTES))
            book("revenue", inr, " ".join(rest), {**paid, "via": o["via"], "from": o.get("from", "home"), **{k: o.get(k) for k in ("product", "customer", "ref")}})
        else:
            book("money", inr, " ".join(rest), {**paid, "for": (o.get("for") or "other").lower()})
        print(f"\u2714 {rs(inr)} {'in' if cmd == 'in' else 'out'} (private, one ledger with Venture)")
        return 0
    if cmd == "budget":
        for kv in args:
            k, eq, v = kv.partition("=")
            if not eq or not k.strip():
                raise ValueError("Use NAME=AMOUNT, for example hosting=2000")
            d.setdefault("budgets", {})[k.strip().lower()[:40]] = number(v)
        d["budgets"] = {k: v for k, v in (d.get("budgets") or {}).items() if v}
        save(d)
        show(page())
        return 0
    if cmd == "rate":
        for kv in args:
            m = re.fullmatch(r"([A-Z]{3})=([\d.,]+)", kv)
            if not m or m[1] == "INR" or not number(m[2]):
                raise ValueError("Use the currency's three letters, for example USD=88.5")
            d.setdefault("rates", {})[m[1]] = {"inr": number(m[2]), "d": today().isoformat()}
        save(d)
        print("\u2714 " + ", ".join(f"1 {c} = {r['inr']:g} rupees ({r['d']})" for c, r in (d.get("rates") or {}).items()))
        return 0
    if cmd == "due":
        rest, o = options(args, ("every",))
        if len(rest) != 3 or o.get("every", "month") not in ("month", "year"):
            raise ValueError('Use: ./securax pay due "Domain" 1200 2027-03-01 --every year')
        try:
            when = dt.date.fromisoformat(rest[2])
        except ValueError:
            raise ValueError("The date is written year-month-day, for example 2027-03-01") from None
        d["due"] = [x for x in d.get("due", []) if x["name"].lower() != rest[0].lower()][-199:] + [{"name": rest[0][:80], "amount": number(rest[1]), "date": when.isoformat(), "every": o.get("every", "")}]
        save(d)
        print(f"\u2714 {rest[0]}: {rs(number(rest[1]))} on {when.isoformat()}" + (f", every {o['every']}" if o.get("every") else ""))
        return 0
    if cmd == "paid":
        hit = [x for x in d.get("due", []) if x["name"].lower() == " ".join(args).lower()]
        if not hit:
            raise ValueError("No bill has that name. Yours: " + (", ".join(x["name"] for x in d.get("due", [])) or "none yet"))
        x = hit[0]
        book("money", x["amount"], x["name"], {"for": "bills"})
        if x.get("every"):
            x["date"] = after(dt.date.fromisoformat(x["date"]), x["every"]).isoformat()
        else:
            d["due"].remove(x)
        save(d)
        print(f"\u2714 {x['name']} paid, {rs(x['amount'])}." + (f" Next: {x['date']}" if x.get("every") else ""))
        return 0
    if cmd == "routes":
        for r in ROUTES.values():
            print(f"\n{r['name']}: {r['use']}\n  {r['seller']}.\n  {r['note']}.\n  Seen {r['seen']}" + (f", {r['source']}" if r["source"] else ""))
        print(f"\nTax: {FACTS['gst']['say']}")
        return 0
    raise ValueError(f"{cmd!r} is not a payment hub command. See: ./securax pay help")


def main(argv: list[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    cmd = args.pop(0) if args else "page"
    if cmd in ("help", "-h", "--help"):
        print(__doc__)
        return 0
    try:
        if cmd == "json":
            print(json.dumps(page(), indent=1, ensure_ascii=False))
            return 0
        if cmd == "page":
            show(page())
            return 0
        return act(cmd, args)
    except ValueError as e:
        print(str(e) if "could not convert" not in str(e) else "The amount must be a number.", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
