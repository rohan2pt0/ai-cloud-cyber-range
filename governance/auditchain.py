#!/usr/bin/env python3
"""Verify the gateway's tamper-evident audit log (UK CAF C1.b; the hash-chain in apps/llm-gateway/app/main.py).

    ./securax audit verify [--rotated]    reads the running gateway's log
    python3 governance/auditchain.py [--rotated] < FILE
    python3 governance/auditchain.py files PATH    PATH.3, PATH.2, PATH.1 then PATH, oldest first, as ONE chain (a deleted or edited rotated file is named)
    python3 governance/auditchain.py anchor HEAD OFFDIR [YYYY-MM-DD]
    python3 governance/auditchain.py check-anchor OFFDIR < log   (the check prints and exits non-zero on a problem)

Every audit event carries {boot, seq, prev} and its own hash `h`. The chain continues across restarts: the first event of a
new run links to the last hash of the run before it, and the sequence number goes on. So a line that was edited, deleted,
inserted or reordered breaks the chain at that point, and so does a tail deleted before a restart. The gateway also writes an
`audit_gap` event when its stored head and the log disagree; the verifier always reports it. A log that begins mid-chain is a
failure (the first lines are missing); pass --rotated when the log was rotated on purpose.

The head lives on the same machine as the log, so someone who can rewrite both could rewrite history and stay consistent.
`anchor` copies the tiny head (boot, seq, last hash, time — never log content) to the off-site folder on every backup, and
`check-anchor` proves the log still holds that line: an edit or a cut after the anchor was taken is named. Standard library only.
"""
from __future__ import annotations

import datetime
import hashlib
import json
import pathlib
import re
import sys

ANCHOR_DIR = "audit-anchors"
MAX_ROTATED = 99           # highest rotated file number looked for
MAX_ANCHORS = 400          # a daily anchor for over a year, then the oldest goes: enough to catch a rewrite, small to carry


def chain_hash(event: dict) -> str:          # must match apps/llm-gateway/app/main.py
    return hashlib.sha256(json.dumps(event, sort_keys=True, default=str, separators=(",", ":")).encode()).hexdigest()


def verify(lines, rotated: bool = False) -> tuple[int, list[str]]:
    """(events checked, problems). Lines that are not chained audit events are ignored."""
    last: tuple[str, int, str] | None = None      # (run, seq, hash) of the event before this one
    n, out = 0, []
    for raw in lines:
        raw = raw.strip()
        i = raw.find("{")
        if i < 0:
            continue
        try:
            ev = json.loads(raw[i:])
        except ValueError:
            continue
        if not isinstance(ev, dict) or "chain" not in ev or "h" not in ev:
            continue
        n += 1
        h = ev.pop("h")
        c = ev["chain"]
        boot, seq, prev = c.get("boot"), c.get("seq"), c.get("prev")
        where = f"run {boot} event {seq}"
        if chain_hash(ev) != h:
            out.append(f"{where}: the event was changed after it was written")
        if ev.get("decision") == "audit_gap":
            out.append(f"{where}: the gateway recorded a gap in the chain at a restart ({ev.get('reason', 'head and log disagree')}); "
                       "events were deleted or changed before this point, and this record stays for good")
        if not isinstance(seq, int):
            out.append(f"{where}: no usable sequence number")
        elif last is None:
            if not rotated and not (seq == 1 and prev == "0" * 64):
                out.append(f"{where}: the log starts here, not at the beginning: the first line(s) are missing "
                           "(use --rotated if the log was rotated on purpose)")
        elif boot == last[0]:
            if seq != last[1] + 1:
                out.append(f"{where}: {seq - last[1] - 1} event(s) missing or out of order before this one")
            elif prev != last[2]:
                out.append(f"{where}: does not follow the event before it (a line was replaced)")
        else:                                       # the gateway restarted: the new run must continue the old one
            if prev == "0" * 64 and seq == 1:
                if not (ev.get("decision") == "boot" and ev.get("first_boot") is True):
                    out.append(f"{where}: the gateway restarted with a fresh chain and no link to run {last[0]} "
                               "(a log from before restart-proof chaining, or the end of the log was deleted)")
            elif seq != last[1] + 1 or prev != last[2]:
                gone = seq - last[1] - 1
                out.append(f"{where}: does not continue from run {last[0]} event {last[1]}: "
                           + (f"{gone} event(s) at the end of the previous run were deleted before the restart"
                              if gone > 0 else "the end of the previous run was changed or replaced"))
        if isinstance(seq, int):
            last = (boot, seq, h)
    return n, out


def verify_files(path) -> tuple[int, list[str]]:
    """Verify the rotated set PATH.N ... PATH.1, PATH as one chain, oldest first. Numbers that do not exist are skipped
    (a deleted middle file then shows as missing events); the oldest kept file may start mid-chain."""
    base = str(path)
    names = [f"{base}.{i}" for i in range(MAX_ROTATED, 0, -1)] + [base]       # a missing number is skipped, so a deleted file shows as a gap
    lines: list[str] = []
    for nm in names:
        try:
            lines.extend(pathlib.Path(nm).read_text("utf-8", errors="replace").splitlines())
        except OSError:
            continue
    return verify(lines, rotated=True)


def anchor(head_path, offdir, today) -> str | None:
    """Copy the gateway's chain head (boot, seq, prev, ts only — never log content) into offdir/audit-anchors/<today>.json.
    The head sits on the same machine as the log, so this copy rides the off-site backup: a rewrite of both here is caught.
    Keeps at most MAX_ANCHORS files. Returns the path written, or None when there is no readable head or the date is bad
    (never a failure)."""
    try:
        head = json.loads(pathlib.Path(head_path).read_text("utf-8"))
    except (OSError, ValueError):
        return None
    if not (isinstance(head, dict) and isinstance(head.get("boot"), str) and isinstance(head.get("seq"), int)
            and isinstance(head.get("prev"), str) and isinstance(head.get("ts"), str)):
        return None
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", today or ""):       # the date is the filename: never a path out of the folder
        return None
    d = pathlib.Path(offdir) / ANCHOR_DIR
    out = d / f"{today}.json"
    try:
        d.mkdir(parents=True, exist_ok=True)
        older = sorted(p for p in d.glob("*.json") if p != out)       # drop the oldest first; never the one being written
        for old in older[: max(0, len(older) + 1 - MAX_ANCHORS)]:
            try:
                old.unlink()
            except OSError:
                pass
        out.write_text(json.dumps({k: head[k] for k in ("boot", "seq", "prev", "ts")}, separators=(",", ":")) + "\n")
    except OSError:
        return None
    return str(out)


def check_anchor(offdir, log_lines) -> tuple[int, list[str]]:
    """(anchors checked, problems): the newest off-site anchor must still be a line of the log. Names the anchor when the
    event it points at was changed after it was written, or cut from the log. No anchors yet returns (0, []) — there is
    simply nothing anchored to check; the command line still exits non-zero, because it could not prove the log."""
    d = pathlib.Path(offdir) / ANCHOR_DIR
    files = sorted(d.glob("*.json"))
    if not files:
        return 0, []
    newest = files[-1]
    try:
        a = json.loads(newest.read_text("utf-8"))
    except (OSError, ValueError):
        return 1, [f"{newest.stem} anchor: the anchor file cannot be read (is it damaged?)"]
    if not isinstance(a, dict):
        return 1, [f"{newest.stem} anchor: the anchor file is not a readable head (is it damaged?)"]
    want = (a.get("boot"), a.get("seq"))
    for raw in log_lines:
        raw = raw.strip()
        i = raw.find("{")
        if i < 0:
            continue
        try:
            ev = json.loads(raw[i:])
        except ValueError:
            continue
        c = ev.get("chain") if isinstance(ev, dict) else None
        if isinstance(c, dict) and (c.get("boot"), c.get("seq")) == want:
            body = {k: v for k, v in ev.items() if k != "h"}       # the hash the off-site anchor holds must be this line's
            if ev.get("h") == a.get("prev") and chain_hash(body) == a.get("prev"):
                return 1, []
            return 1, [f"{newest.stem} anchor: the anchored event was changed after it was written "
                       "(the log and the saved head were rewritten together)"]
    return 1, [f"{newest.stem} anchor: the anchored event is missing from the log — the tail was cut after the anchor was taken"]


def _anchor_cli(args) -> int:                             # anchor HEAD OFFDIR [YYYY-MM-DD]
    if len(args) < 3:
        print("usage: python3 governance/auditchain.py anchor HEAD OFFDIR [YYYY-MM-DD]")
        return 2
    today = args[3] if len(args) > 3 else datetime.date.today().isoformat()
    out = anchor(args[1], args[2], today)
    if not out:
        print("✗ no readable chain head to anchor (is the gateway running?)")
        return 1
    print(f"✔ audit chain anchored: {out}")
    return 0


def _check_anchor_cli(args) -> int:                       # check-anchor OFFDIR < log
    if len(args) < 2:
        print("usage: python3 governance/auditchain.py check-anchor OFFDIR < log")
        return 2
    n, probs = check_anchor(args[1], sys.stdin)
    for p in probs:
        print("✗ " + p)
    if not n:
        print("no off-site audit anchors found (take a backup with an off-site folder set)")
        return 1
    print(f"{'✗' if probs else '✔'} newest off-site anchor checked: "
          + (f"{len(probs)} problem(s)" if probs else "the log still holds it"))
    return 1 if probs else 0


def main() -> int:
    args = sys.argv[1:]
    if args[:1] == ["anchor"]:
        return _anchor_cli(args)
    if args[:1] == ["check-anchor"]:
        return _check_anchor_cli(args)
    if args[:1] == ["files"]:
        if len(args) < 2:
            print("usage: python3 governance/auditchain.py files PATH")
            return 2
        n, probs = verify_files(args[1])
    else:
        n, probs = verify(sys.stdin, rotated="--rotated" in args)
    for p in probs:
        print("✗ " + p)
    if not n:
        print("no chained audit events found (is the gateway running a version with the tamper-evident log?)")
        return 1
    print(f"{'✗' if probs else '✔'} {n} audit events checked: " + (f"{len(probs)} problem(s)" if probs else "the chain is intact"))
    return 1 if probs else 0


if __name__ == "__main__":
    sys.exit(main())
