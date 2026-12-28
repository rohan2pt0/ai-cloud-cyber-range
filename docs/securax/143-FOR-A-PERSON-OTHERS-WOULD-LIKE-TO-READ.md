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
3. **More, then Sync, then Seal my sync.** You get a family code. Save it, and type its last part back to show that you did; each of your
   other devices needs it once. From then on your server cannot read what you sync. Nothing is erased, and you can go back (below).

## What protects you

| The danger | What stops it |
|---|---|
| A hostile script sends your data to a stranger | The browser refuses every address but your own machines and services you switched on. Sealed mode refuses those too |
| A cloud AI reads your questions | In sealed mode the Ask tab asks only your own AI, and your week review always does. Identity numbers and cards are blacked out before any question leaves; after `./securax residency enable` on your server, a message that holds one does not leave at all |
| Someone gets into your server, or its host looks | Sealed sync: names and values are encrypted on your devices, and the server never has the key |
| Someone looks at your phone | The app covers itself in the app switcher. In sealed mode a notification says only that something waits |
| Someone takes your phone | With the lock on, the data is encrypted on a device that supports it; the lock card says whether yours does |

## If you lose the code, or every device

Sealing never erases anything by itself. There are four ways back, and the Sync card shows which of them you have **shown to work**:

1. **Another device** that already syncs shows the code.
2. **The code you saved.** The card lets you check it against your paper at any time.
3. **Someone you trust** holds a piece. Alone it opens nothing, and your server alone cannot use its half either. Together they open your data.
4. **The copy from before sealing** stays on your server. One tap brings it back with no code at all. What you added since stays there sealed.

The old copy can be erased only when you ask, after 30 days, with two different ways from this list proven. The server itself refuses sooner.
**Until you erase it, someone who gets into your server can still read that old copy.** Everything you sync after sealing they cannot.
After you erase it, losing every device, the code and your trusted person's piece means that nobody can open what the server keeps.
You can turn sealing off on any device, at any time.

## What it does not do yet

- **A calendar link**, if you use one, still holds its dates in readable form: a calendar app cannot open a sealed one. Remove the link in the Calendar card.

- **Your server still sees** how many entries you have, how big they are and when they changed. Not what they say, nor what they are called.
- **Backups made before you sealed** still hold what the server could read then. They are encrypted, and end by themselves.
- **The Command Center** and the plain pages at the same address do not have the narrower rule yet (queue `egress-every-page`).
- **A phone that is already taken over** shows a thief what it shows you. Keep it updated, and use its strongest setting: Lockdown Mode on an
  iPhone, Advanced Protection on Android.
- **Other questions**, in Chat or in Ask without sealed mode, may go to a cloud model you set up. Seal the app, or choose the local model in
  Chat, for anything private.

The threat models are `egress` and `sealed-sync` in `governance/threat-models.json`; the proofs are `guiding-map/tests/test_nothing_leaves.py` and `guiding-map/tests/test_sealed_sync.py`.
