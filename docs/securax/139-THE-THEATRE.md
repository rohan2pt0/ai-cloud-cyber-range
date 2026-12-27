# 139 · The Theatre: your own films and music, from your own machine

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built and tested in a real browser on a phone, a tablet and a laptop size; playing on a television needs a pen drive for now. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The ask (owner, 2026-12-27):** a streaming app of one's own, for good: films and music in the best quality, subtitles, downloads, and nothing
else to depend on.

**Open it:** `https://YOUR-SERVER/watch/` on any device signed in to your private network. From the Life OS: the menu, then Theatre. On a phone, add it to the home screen. The first person
to open it is its owner. `./securax media` says what is in it and how much room is left.

## What it does

| Films | Music |
|---|---|
| Continue watching, my list, new, and rows you name | Albums, loved songs, played lately |
| The best copy this line and this screen can carry, stepping down before it stops | The lossless original (FLAC, WAV), or 256 kbit/s to save data |
| Subtitles in any language, in three sizes; chapters; skip intro | The next song is ready before this one ends |
| A small picture of where you will land on the time bar | Shuffle, repeat, sleep timer, the lock screen's own buttons |
| Download the exact original, or a lighter copy | Download the original |

**Adding:** the plus button takes films, songs, subtitles (`film.hi.srt`) and covers from any device. A dropped line goes on where it stopped.
Add only what you made, bought or have a licence for.

## How it is built

- **One small program** (`governance/media.py`, standard library) and **one page** (`guiding-map/theatre/`, no library). It can move to another
  machine by copying one folder, `~/SecuRAX-Media`.
- **The original is never changed.** 1080p and 720p copies are made beside it by ffmpeg, one at a time, at the lowest priority. Without ffmpeg
  everything still plays, from the original only.
- **Limits:** 10 GB of the disk always stays free; the bin empties after 30 days; unfinished uploads go after 7.
- **Not in the nightly backup:** films are too large for it. Keep the originals you cannot replace on a second disk.

## What we took from the big apps, and what we left

Taken: the first screen that knows where you stopped, the big picture with one Play button, previews, ten-second jumps, skip intro (Netflix
[added it](https://www.businessinsider.in/tech/apps/news/netflix-says-that-the-world-saves-195-years-in-a-day-just-by-skipping-intro/articleshow/90294404.cms) after
seeing about one viewer in seven do it by hand), the music bar that stays.
Left out on purpose: playing the next film by itself is **off** until you turn it on ([a controlled study](https://arxiv.org/html/2412.16040v1) found it makes
people watch longer than they chose), and nobody counts what you watch.

## Not yet

- **A television by itself:** a television cannot join a private network, so use a pen drive, or a laptop on a cable.
- **Surround sound and films with several voices:** the first sound track plays.

## Sources

- [An experimental study of Netflix use and autoplay](https://arxiv.org/html/2412.16040v1)
- [Skip intro, in numbers](https://www.businessinsider.in/tech/apps/news/netflix-says-that-the-world-saves-195-years-in-a-day-just-by-skipping-intro/articleshow/90294404.cms)
