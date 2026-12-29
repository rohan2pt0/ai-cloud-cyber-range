# 140 · Your own front door

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Built, and proven on the real server under its real name with a real certificate, reached privately. Its certificate now arrives and renews by itself (rehearsed against Let's Encrypt's own test authority). Open to the internet on the owner's server since 2026-12-28; amber until a drill with the private network off. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**What it is for.** Today a phone reaches your machine through a private network, which needs an app on every device and one company's
sign-in to add a device. The front door is a second way in: one web address of your own. You open it with your face, your finger or your
device's code. There is nothing to install and no password.

The private network stays. If one way is down, the other still works.

## Try it now, on this machine only

1. `./securax door try` starts it at `https://localhost:9445`. Nobody else can reach it.
2. `./securax door code` prints a link. Open it and tap **Add this device**. The link works once, for ten minutes.
3. The app opens, already connected to your data.

To add another device, open the door's page on one you already use and tap **Add another device**. Point the new device's camera at the code, or send the link.

| To do this | Run |
|---|---|
| See your devices and what happened lately | `./securax door devices` |
| Shut out a lost device | tap **Remove** on the door's page, or `./securax door remove ID` |
| Sign every device out | `./securax door signout` |
| Stop it | `./securax door off` |

## What it lets through, and what it never does

- **A stranger** sees the sign-in page and nothing else.
- **You, signed in,** get the Life OS, your sync and the AI gateway.
- **Never through this door,** signed in or not: the vault, the AI keys, the code editor and the lists of your machines. Those stay on the private network.
- **No Tailscale needed, from any copy of the app.** An app or a Theatre icon saved from the private network finds this door by itself when that network is off: the machine tells
  each of your devices the address while it is reachable, and a device that never heard it asks you for it once. The vault and the keys stay on the private network on purpose.
- **The Theatre opens here too,** at `/theatre/`, for a device you let in. It comes over a file on the machine, not a port, so nothing else can be
  reached that way. Your list and your place in each film are the same by either way in.
- **No dead ends.** A page of yours that lives on the private network only is asked first: if it does not answer, the app takes the front door by
  itself where it can, and else says what to turn on. You never land on "This site can't be reached".
- **You are signed out** after 12 hours without use, after a week, or at once when a device is removed.

## Opening it to the internet

It is closed until you open it, on purpose. It needs two things from you:
1. A name (a domain) that does not point back to you, if that matters to you.
2. Your yes to open one port on the server.

`./securax door on` followed by your name starts the door under that name, still for this machine only. Point the name at the server (one A
record), then `./securax door open` says what will change, asks you to type OPEN, and opens the one port. If your hosting company has a firewall of its own in front
of the server, let TCP 443 in there too: until then the certificate cannot arrive. `./securax door close` closes it
again. Once its port is open the door gets a
certificate by itself, over that same port, and renews it for ever: no second port, no password for the domain on the server, no date to
remember. If a renewal ever stops, your phone is told about a week before the certificate ends. `./securax door status` says how long is left.

A passkey belongs to one exact name, so choose the name once: changing it means adding each device again.

**What stays a risk then:** the server becomes visible, so it will be scanned and tried all day. Every request is refused before it reaches
your data, tries are slowed, and the door's web server holds nothing else. A flood big enough to fill the line would still make it slow;
the private network would keep working.

## How it is proven

- `apps/front-door/tests/test_front_door.py`: a made-up passkey with real cryptography, and every way round it.
- `apps/front-door/tests/test_door_web_server.py`: the real web server, path by path.
- The sandbox journey `front_door`: a virtual owner, a virtual tablet and a virtual stranger in real browsers, from the first link to a lost device.
- `python3 sandbox/door_rehearsal.py`: the real web server gets and renews a certificate from Let's Encrypt's own test authority, in under a minute.
- The threat model is `front-door` in `governance/threat-models.json`.

## Share a paper safely

At your own front door, **Scan papers** and **PDF tools** have **Share safely**. Write across the copy who it is for, choose when the link ends and how often it
may be opened, and send it. Under **Out now** you see whether it was opened, and one tap takes it back.

- **What your machine keeps:** a locked file, when it ends and how often it was opened. Not its name, not who it is for, and not the key: that is in the part of the link a browser never sends.
- **What it cannot do:** take back a copy somebody has already saved. That is why the purpose is written across every page.
- **Limits:** 24 MB a paper, 100 papers at a time, a month at most. What has ended is deleted.

## More PDF tools, at an address of their own

`./securax door pdf pdf.example.org` (your own name there) starts over a hundred PDF tools: Word to PDF and back, smaller to a set size, reading a scan, repair,
page numbers. First point that name at your machine (one A record). In the app they are under **PDF tools**, then **More PDF tools**. `./securax door pdf off` takes
them away.

- Every tool runs in your browser. No paper is sent, not even to your own machine, and the page is not allowed to reach any other address.
- They live at another address on purpose: a browser then keeps them apart from your app, its data and its sign-in.
- The program is BentoPDF (AGPL-3.0), a separate open-source project; its page links to its source.

## When something is asleep

If the app, the Theatre or the cyber range is not up, you meet one calm page instead of an error. It says what is safe, tries again by itself, and opens the
moment the machine is back.
