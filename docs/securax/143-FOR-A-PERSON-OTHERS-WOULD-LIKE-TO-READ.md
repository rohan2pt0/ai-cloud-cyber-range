# 143 · For a person others would like to read

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built and tested in a real browser for the app itself. Sync the server cannot read is built and proven on its own file. Still open: the same outbound rule on the Command Center. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**Who it is for.** Someone whose life is worth reading to others: a senior official, a judge, a journalist, a family with much to lose.

**Never put classified or official material in SecuRAX.** That belongs only on systems your organisation has approved. SecuRAX is for your
own life: health, money, family, plans. It is not certified for official use, and no app is unbreakable.

## Switch it on

1. **More, then Privacy lock.** Your data on the device is then encrypted where the phone supports it (the card says so), and opens with your face or finger.
2. **Sealed mode**, just below. The app then talks only to your own machines.
3. **More, then Sync, then Seal my sync.** You get a family code. Save it first; each of your other devices needs it once. From then on your
   server keeps your data and cannot read it. If you lose every device and the code, nobody can open that copy. Private calendar links stop.

## What protects you

| The danger | What stops it |
|---|---|
| A hostile script sends your data to a stranger | The browser refuses every address but your own machines and services you switched on. Sealed mode refuses those too |
| A cloud AI reads your questions | The Ask tab asks only your own AI. In Chat, messages with identity numbers, cards, phones or e-mail addresses stay on your machine |
| Someone gets into your server, or its host looks | Sealed sync: names and values are encrypted on your devices, and the server never has the key |
| Someone looks at your phone | The app covers itself in the app switcher. In sealed mode a notification says only that something waits |
| Someone takes your phone | With the lock on, the data is encrypted on a device that supports it; the lock card says whether yours does |

## What it does not do yet

- **Your server still sees** how many entries you have, how big they are and when they changed. Not what they say, nor what they are called.
- **Backups made before you sealed** still hold what the server could read then. They are encrypted, and end by themselves.
- **The Command Center** and the plain pages at the same address do not have the narrower rule yet (queue `egress-every-page`).
- **A phone that is already taken over** shows a thief what it shows you. Keep it updated, and use its strongest setting: Lockdown Mode on an
  iPhone, Advanced Protection on Android.
- **Other questions in Chat** may go to the cloud model you chose. Choose the local one there for anything private.

The threat models are `egress` and `sealed-sync` in `governance/threat-models.json`; the proofs are `guiding-map/tests/test_nothing_leaves.py` and `guiding-map/tests/test_sealed_sync.py`.
