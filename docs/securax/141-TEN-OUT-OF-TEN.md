# 141 · Ten out of ten: every page, every phone

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built 2026-12-27: every page is crawled and the main ones measured with Google Lighthouse on every build. The Life OS is at 95 or more; its first visit on a slow line has a dated plan. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The ask (owner, 2026-12-27):** every page and app at the top of every scale that matters, without losing quality, for good.

**See it:** `python3 tools/web_quality.py website` after a build, or with `--speed` for Google Lighthouse. Every build does both and stops when a page
gets worse. The floors are in `governance/web_quality.json`.

## What was measured first, and what changed

Google Lighthouse 13.9, a mid-range phone on slow 4G. Before is the live site on 2026-12-27; after is this build.

| Page | Speed before | Speed after | What was wrong |
|---|---|---|---|
| Documentation | 60 | 98 | a 1 MB diagram program came with every page, for two pages that have diagrams |
| Life OS | 38 | 95 to 97 | one 1.2 MB file had to arrive before anything was shown; a first visit now has words to read at once |
| How it was built (the film) | 70 | about 70 | the measuring machine has no graphics chip; a real phone draws it easily |
| Portal | 100 | 100 | texts that jumped into place, and pale letters |
| Every other page | 96 to 100 | 95 to 100 | missing descriptions, requests for files that are not there, a wrong address on one page |

Reading aids, good practice and search are at 100 on every page measured, except where the table in `governance/web_quality.json` says otherwise.

**What a person feels, a first visit on a slow line (1.6 Mbit/s, a phone four times slower than a laptop):** the first picture after half a second; the
Life OS ready after about 5 seconds instead of about 12, because the opening's pictures, film and sound no longer race the app for the same line.

## How

- **The Life OS stays one file** where it opens from a disk. Only the published copy sends its program as a second file, named after its content, so it
  is kept for a year and fetched again only when it changes. If a page asks for a program the host no longer has, it opens anew by itself, once.
- **Hindi, Marathi and Gujarati** come to the people who read them, as the other languages already did, and stay for no signal.
- **A slow or metered first visit** gets the same sunrise from the small picture inside the page: no film, no sound, no large pictures.
- **The first visit draws the app once,** not four times.
- **The public site asks no questions only a machine of yours can answer.**

## The tools people name, and which one does it here

| Tool | What it looks at | Here |
|---|---|---|
| PageSpeed Insights, GTmetrix, WebPageTest | speed | all three run Lighthouse or the same measures; it runs on every build |
| Screaming Frog, SE Ranking | titles, descriptions, addresses, links, pictures without words | `tools/web_quality.py` and `tools/linkcheck.py`, every page, every build |
| Google Search Console | how Google itself sees the site | needs the owner to prove the site is theirs; after the launch |

## The Android and iPhone apps

They are built from these same files, so they are held by the same floors. Their own workflow (`store-apps.yml`) builds both and opens them on a
simulated phone. A crash is noticed on the device itself (`shared/guard.js`).

## Not yet

- **Life OS usable in under 3 seconds on a slow line.** The score is 95 or more because the opening and its first words show at once, but on a first visit over a
  slow line the app itself still answers after about 5 seconds: the program is 750 KB, because every tool comes at once. The way there is to fetch the rarely used
  tools when their screen opens, after the launch (queue `lifeos-lazy-parts`).
- **A real phone.** These numbers come from Google's model of a phone, not from one in a hand.

## Sources

- [How Lighthouse works out its score](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
- [What changed in Lighthouse 13](https://developer.chrome.com/blog/lighthouse-13-0)
