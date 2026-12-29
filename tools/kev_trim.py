#!/usr/bin/env python3
"""KEV ON A PHONE: trim CISA's Known Exploited Vulnerabilities feed to the few fields we keep, so "is this CVE
exploited?" can be answered offline from a small file that travels with the app (queue kev-on-phone).

    python3 tools/kev_trim.py [--from FILE_OR_URL] [--out FILE]

--from reads a file or an https URL and defaults to CISA's published feed; --out defaults to guiding-map/kev.json.
The snapshot is compact JSON: {"made": dateReleased, "rows": [[cveID, vendor, product, dateAdded, ransomware]]},
newest first. Text has "<" and ">" removed. A row that is not a CVE id is dropped, and the whole run is refused when
fewer than 95% of the rows already in --out survive, so a truncated or empty feed can never replace a good snapshot.
Standard library only.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CISA_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
CVE_ID = re.compile(r"^CVE-\d{4}-\d{4,}$")


def _clean(value: object) -> str:
    """The text as a plain string, with the angle brackets that could be read as markup removed."""
    return str(value or "").replace("<", "").replace(">", "").strip()


def trim(raw: dict, old_count: int) -> dict:
    """The small snapshot from a parsed KEV feed: newest first, bad ids dropped, and no more than 5% lost."""
    if not isinstance(raw, dict) or not isinstance(raw.get("vulnerabilities"), list):
        raise ValueError("the feed is not a KEV object with a vulnerabilities list")
    rows = []
    for v in raw["vulnerabilities"]:
        if not isinstance(v, dict):
            continue
        cve = _clean(v.get("cveID"))
        if not CVE_ID.match(cve):
            continue
        ransom = 1 if _clean(v.get("knownRansomwareCampaignUse")) == "Known" else 0
        rows.append([cve, _clean(v.get("vendorProject")), _clean(v.get("product")), _clean(v.get("dateAdded")), ransom])
    rows.sort(key=lambda r: r[3], reverse=True)
    if not rows or len(rows) < 0.95 * old_count:
        raise ValueError(f"only {len(rows)} rows survive, from {old_count} before; refusing to shrink the snapshot")
    return {"made": _clean(raw.get("dateReleased"))[:10], "rows": rows}


def _read(src: str) -> dict:
    """The parsed feed from an https URL or a local file."""
    if src.startswith("http://"):
        raise ValueError("use an https URL or a file path")
    if src.startswith("https://"):
        req = urllib.request.Request(src, headers={"User-Agent": "securax-kev-trim"})
        with urllib.request.urlopen(req, timeout=60) as resp:  # noqa: S310 - the one documented refresh call
            return json.loads(resp.read().decode("utf-8"))
    return json.loads(pathlib.Path(src).read_text("utf-8"))


def _old_count(out: pathlib.Path) -> int:
    """How many rows the snapshot at OUT holds now; 0 when it is not there yet. A snapshot we cannot read is refused."""
    if not out.exists():
        return 0
    data = json.loads(out.read_text("utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("rows"), list):
        raise ValueError(f"{out} is not a KEV snapshot; refusing to overwrite it")
    return len(data["rows"])


def _write(out: pathlib.Path, snapshot: dict) -> None:
    """Write the snapshot beside OUT and swap it in, so a failed write can never leave a half file behind."""
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.name + ".tmp")
    try:
        tmp.write_text(json.dumps(snapshot, separators=(",", ":")), "utf-8")
        os.replace(tmp, out)
    finally:
        if tmp.exists():
            tmp.unlink()


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="kev_trim", description=__doc__.split("\n\n")[0])
    ap.add_argument("--from", dest="src", default=CISA_URL, help="the KEV feed: a file or an https URL (default: CISA)")
    ap.add_argument("--out", default=str(ROOT / "guiding-map" / "kev.json"), help="where the snapshot is written")
    a = ap.parse_args(argv)
    out = pathlib.Path(a.out)
    try:
        snapshot = trim(_read(a.src), _old_count(out))
        _write(out, snapshot)
    except (ValueError, OSError) as exc:
        print(f"kev_trim: {exc}", file=sys.stderr)
        return 1
    print(f"kev_trim: {len(snapshot['rows'])} rows -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
