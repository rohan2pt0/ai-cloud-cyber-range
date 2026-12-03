# 139. Breach runbook: who to tell, by when, and how to prove it

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built 2026-12-03: one hour-by-hour page that starts every regulator clock, decides if a notice applies (household exemption), files the 6-hour notices, tells each person in plain words and rehearses it; the DPDP clocks stay flagged unverified until checked against the Gazette. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

One page for the worst hour. It ties together what the estate already has (the regulator clock, the playbooks, the
crisis kit) and says, in order, what to do when personal data may have leaked. It is an engineering runbook, not legal
advice: the decision to notify is yours and your counsel's. Regulations are cited by reference and paraphrased.

## First: does a notice apply at all?

Answer these three in order. Stop at the first "no".

1. **Was it personal data?** Data about an identifiable person: a name with a phone number, an account, a document,
   a health note. Logs that name nobody are an incident, not a personal data breach.
2. **Who decided why and how it was processed?** That party is the *data fiduciary* and owes the notices.
   - **You, for your own and your family's life (the Life OS on your phone):** DPDP does not apply to personal data
     processed for a purely personal or domestic purpose (the household exemption in section 3). Nothing to file.
     Still run the playbook: rotate, wipe, restore.
   - **An organisation (the Vantage edition, a SOC using the range, a firm holding client data):** it is the fiduciary,
     or it processes for one. Go on.
3. **Was it a breach?** Unauthorised processing, or accidental disclosure, acquisition, sharing, use, alteration,
   destruction or loss of access that compromises confidentiality, integrity or availability (DPDP section 2(u)).
   A lost phone that was locked and encrypted may still count: write down why you decided either way.

## The clocks

One detection starts every clock at once. `./securax incident open` computes each deadline from these rule files and
freezes the rule in the case, so a later edit does not move a running deadline.

| Who | What | By when | Rule file | Checked against the primary text |
|---|---|---|---|---|
| CERT-In | Report the cyber incident | 6 hours from detection | `governance/regulators/cert-in.json` | yes, 14 Oct 2026 |
| RBI (NBFC) | Report on DAKSH, and to CERT-In | 6 hours | `rbi-nbfc.json` | yes, 14 Oct 2026 |
| SEBI (CSCRF) | E-mail SEBI; then the incident portal | 6 hours; 24 hours | `sebi-cscrf.json` | yes, 14 Oct 2026 |
| Data Protection Board | Intimation of the breach | without delay | `dpdp.json` | **no**: secondary sources |
| Data Protection Board | Detailed report: cause, mitigation, findings, notices sent | 72 hours | `dpdp.json` | **no** |
| Each affected person | A notice in plain words | without delay | `dpdp.json` | **no** |

The DPDP rows come from summaries of Rule 7 of the DPDP Rules, 2025, and the breach rule's start date is phased.
Every output from `incident` flags them as unverified until `dpdp.json` is checked against the Gazette text
(queue `dpdp-rule-verify`). CERT-In's Directions of April 2022 also ask service providers and body corporates to keep
ICT system logs for 180 days within India (queue `audit-log-180d`).

## The hour, step by step

Start the run first, so every step is recorded with who and when:

```bash
./securax playbook start data-exfiltration "what happened, in one line"   # or: lost-device, ransomware, zero-day
./securax incident open "what happened" --regulators dpdp,cert-in          # add rbi-nbfc or sebi-cscrf if you are regulated
```

| Minute | Step | Command or action | Proof it happened |
|---|---|---|---|
| 0 | Open the case and start the clocks | the two commands above | the case log, hash-chained (`./securax incident verify`) |
| 0-15 | Stop the bleeding | cut the path, revoke the token or account; `./securax ai stop all --reason "breach"` if a model sent data out; `./securax down` for the estate | the gateway audit chain records the kill switch |
| 15-45 | Preserve evidence before changing more | `./securax backup`; copy `watch.log` and the gateway audit log; the crisis kit for a machine (doc 78) | sealed evidence hashes in the case |
| 30-90 | Scope it | what data, whose, how many people, which path, since when; collected with `./securax respond kit CASE /media/usb` and `respond intake`, then `./securax respond triage CASE` looks for the IOCs and signs of compromise | the case's facts |
| by hour 6 | File the 6-hour notices | `./securax incident due`, then `draft`, then file through the named channel and record it | the filing is marked on time or late |
| same day | Tell each affected person | the notice below, through a channel they already use | a dated copy in the case |
| by hour 72 | Detailed report to the Board | `incident draft` with the cause, the fix and the notices sent | the filing recorded |
| within a week | Learn | `./securax playbook retro`, then a permanent probe with `./securax adversary` | the postmortem and the new test |

## The notice to each person

DPDP asks the notice to say what happened, when and where, what it means for them, what you have done, what they can do,
and whom to contact. Plain words, no blame, nothing to download, no link to sign in through (a breach is when phishing
starts):

> On **[date]** we found that **[what data, for example your name and phone number]** was **[seen / copied / lost]**
> because **[one-line cause]**. It may mean **[the real risk, for example calls pretending to be us]**.
> We have **[the fix, for example closed the gap and changed every key]**.
> You can **[one clear step, for example ignore any call asking for an OTP; we never ask for one]**.
> Questions: **[a named person and a phone number]**. We will write again by **[date]** with what we learn.

## Rehearse it (the drill)

A runbook nobody has run fails on the day. Twice a year, and after any real incident:

1. `./securax playbook start lost-device "drill: phone left in a taxi"` and tick each step for real, except the erase.
2. `./securax incident open "Drill: lost device" --regulators dpdp,cert-in`, draft each notice, and time it. Do not file.
3. Close with `./securax playbook retro`. Anything that took longer than its clock becomes a finding with a date.

## Where the pieces live

- The regulator clock: `governance/incident.py` and the rule files in `governance/regulators/` (doc 36, section 2).
- The playbooks (ransomware, data exfiltration, lost device, zero-day): `governance/playbooks.json` (doc 123).
- First moves for a leaked key or an AI-plane exposure: doc 27.
- Collecting evidence from a machine properly: doc 78.
- What each component's threats are, and which are accepted: `governance/threat-models.json` and the security view of
  the estate map (doc 138).
