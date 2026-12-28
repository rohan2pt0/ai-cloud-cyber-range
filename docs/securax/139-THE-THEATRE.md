# 139 · The Theatre: your own films, music, photos and books, from your own machine

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** Built and tested in a real browser on a phone, a tablet and a laptop size; playing on a television needs a pen drive for now. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**The ask (owner, 2026-12-27):** a streaming app of one's own, for good: films and music in the best quality, subtitles, downloads, and nothing
else to depend on.

**Open it:** `https://YOUR-SERVER/watch/` on any device signed in to your private network, or `/theatre/` behind your own front door (doc 140), with no private network at all. From the Life OS: the menu, then Theatre. On a phone, add it to the home screen. The first person
to open it is its owner. `./securax media` says what is in it and how much room is left.

## What it does

| Films | Music |
|---|---|
| Continue watching, my list, new, and rows you name | Albums, loved songs, played lately |
| The best copy this line and this screen can carry, stepping down before it stops | The lossless original (FLAC, WAV), or 256 kbit/s to save data |
| Subtitles in any language, in three sizes; chapters; skip intro | The next song is ready before this one ends |
| A small picture of where you will land on the time bar | Shuffle, repeat, sleep timer, the lock screen's own buttons |
| Download the exact original, or a lighter copy | Download the original |

| Photos | Shelf |
|---|---|
| Newest first by month, or by the year when there are few; albums you name | Podcasts, audiobooks and talks: each keeps your place, and goes on a few seconds before it |
| Full screen: swipe, pinch, two taps, arrow keys, slide show | Back 15 seconds, on 30, speed, chapters, sleep timer |
| A light copy for the screen; the exact original comes in when you look closer | PDFs open in the browser's own reader; e-books go to your reading app |

**Adding:** the plus button takes films, songs, photos, audiobooks, PDFs, e-books, subtitles (`film.hi.srt`) and covers from any device, as many
as you like at once. After several photos it asks one thing: which album. A sound longer than 25 minutes goes to the shelf; Change moves it. A dropped line goes on where it stopped.
Add only what you made, bought or have a licence for.

## How it is built

- **One small program** (`governance/media.py`, standard library) and **one page** (`guiding-map/theatre/`, no library). It can move to another
  machine by copying one folder, `~/SecuRAX-Media`.
- **The original is never changed.** 1080p and 720p copies are made beside it by ffmpeg, one at a time, at the lowest priority. Without ffmpeg
  everything still plays, from the original only.
- **Photos keep their secrets at home:** the copies for the screen carry no place and no camera details. The original does, so remember that when
  you download one and send it on.
- **A file is what its name says** or it is refused: pictures and books are checked before they are kept. SVG is never taken: it can carry a program.
- **Limits:** 10 GB of the disk always stays free; the bin empties after 30 days; unfinished uploads go after 7.
- **Not in the nightly backup:** films are too large for it. Keep the originals you cannot replace on a second disk.

## What we took from the big apps, and what we left

Taken: the first screen that knows where you stopped, the big picture with one Play button, previews, ten-second jumps, skip intro (Netflix
[added it](https://www.businessinsider.in/tech/apps/news/netflix-says-that-the-world-saves-195-years-in-a-day-just-by-skipping-intro/articleshow/90294404.cms) after
seeing about one viewer in seven do it by hand), the music bar that stays.
Left out on purpose: playing the next film by itself is **off** until you turn it on ([a controlled study](https://arxiv.org/html/2412.16040v1) found it makes
people watch longer than they chose), and nobody counts what you watch.

## Which kinds, and why these

Three kinds were added on 2026-12-27, chosen by how many people use them every week against how little there is to build:

1. **Photos and a viewer:** everyone has them, and Immich and Jellyfin [lead the lists of what people host for themselves](https://pinggy.io/blog/best_self_hosted_apps/).
2. **Things told:** in the United States [58% listen to a podcast in a month](https://ppc.land/58-of-americans-now-listen-to-podcasts-monthly-a-record/). It is the music player plus a kept place.
3. **PDFs and e-books:** a shelf and a door to the reader the device already has. Writing a reader of our own would cost much and add little.

## Not yet

- **iPhone photos in HEIC:** share them as JPEG. The page asks the iPhone for JPEG, which it normally gives by itself.
- **Your page in a book:** the browser's reader does not tell us.
- **Faces, maps and search by what is in a photo:** they need a larger machine.
- **Very large collections:** the whole list is sent at once, so it is meant for a few thousand things, not a hundred thousand.

- **A television by itself:** a television cannot join a private network, so use a pen drive, or a laptop on a cable.
- **Surround sound and films with several voices:** the first sound track plays.

## Sources

- [An experimental study of Netflix use and autoplay](https://arxiv.org/html/2412.16040v1)
- [Skip intro, in numbers](https://www.businessinsider.in/tech/apps/news/netflix-says-that-the-world-saves-195-years-in-a-day-just-by-skipping-intro/articleshow/90294404.cms)
