# 143 · For a person others would like to read

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built and tested in a real browser for the app itself. Still open: sync the server cannot read, and the same rule on the other pages. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**Who it is for.** Someone whose life is worth reading to others: a senior official, a judge, a journalist, a family with much to lose.

**Never put classified or official material in SecuRAX.** That belongs only on systems your organisation has approved. SecuRAX is for your
own life: health, money, family, plans. It is not certified for official use, and no app is unbreakable.

## Switch it on

1. **More, then Privacy lock.** Your data on the device is then encrypted where the phone supports it (the card says so), and opens with your face or finger.
2. **Sealed mode**, just below. The app then talks only to your own machines.

## What protects you

| The danger | What stops it |
|---|---|
| A hostile script sends your data to a stranger | The browser refuses every address but your own machines and services you switched on. Sealed mode refuses those too |
| A cloud AI reads your questions | In sealed mode the Ask tab asks only your own AI, and your week review always does. Identity numbers and cards are blacked out before any question leaves; after `./securax residency enable` on your server, a message that holds one does not leave at all |
| Someone looks at your phone | The app covers itself in the app switcher. In sealed mode a notification says only that something waits |
| Someone takes your phone | With the lock on, the data is encrypted on a device that supports it; the lock card says whether yours does |

## What it does not do yet

- **Your own server can read what you sync to it.** Sealing it so that the server cannot is the next step (queue `estate-sync-at-rest`).
- **The Command Center** and the plain pages at the same address do not have the narrower rule yet (queue `egress-every-page`).
- **A phone that is already taken over** shows a thief what it shows you. Keep it updated, and use its strongest setting: Lockdown Mode on an
  iPhone, Advanced Protection on Android.
- **Other questions**, in Chat or in Ask without sealed mode, may go to a cloud model you set up. Seal the app, or choose the local model in
  Chat, for anything private.

The threat model is `egress` in `governance/threat-models.json`; the proof is `guiding-map/tests/test_nothing_leaves.py`.
