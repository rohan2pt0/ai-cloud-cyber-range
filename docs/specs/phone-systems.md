# The best of every phone system, and what SecuRAX takes from it

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟢 Built.** What every phone system does well and what SecuRAX took from it, with the tools added; held by test_just_type, test_find_everything, test_writing_help and test_pdf_tools. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

Owner, 2026-12-29: "Research all phone operating systems across the globe and adopt the great features." This is the short answer: what each
system does well, whether the Life OS had it, and what was built. The rule is the same as `borrow-the-best`: take the mechanism, never the brand.

## Who uses what

Android carries about 94 to 95 in 100 of India's mobile web use and iOS about 5 ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/india));
worldwide Android has about 70 in 100. HarmonyOS is about 5 in 100 of phones sold, nearly all in China
([figures compared](https://www.erbak.net/2026/08/android-ios-and-harmonyos-market-shares.html)). The small systems matter for their ideas, not their numbers.

## What each does well

| System | The idea worth taking | In the Life OS |
|---|---|---|
| iOS ([27](https://gadgets.beebom.com/guides/best-ios-27-features-list)) | One search box that also [works out sums and units](https://iphone-tricks.com/tutorial/3980-spotlight-advanced-calculation-conversion-iphone-ipad) | **Built now:** Find answers sums, lakhs and crores, and units |
| webOS ([Just Type](https://engadget.com/2010/10/19/webos-2-0-review)) | Type first, choose what it is after | **Built now:** the same words become a reminder, a note or a question |
| OxygenOS 16 ([Mind Space](https://mobilesyrup.com/2025/10/16/oneplus-oxygenos-16-plus-mind/)) | Keep a screenshot, and offer the date found in it | **Built now:** share a picture or PDF; it is read on the device and offered with its date |
| iOS and iPadOS, computers | A number on the icon | **Built now:** what is due today or late ([Android shows only its own dot](https://openpwa.net/reference/installation/badging/)) |
| Android 17 ([features](https://blog.google/products-and-platforms/platforms/android/android-17-features/)) | App lock with a fingerprint; a pause before a distracting app | The lock was here; pausing other apps is not open to a web app |
| Android, iOS | Actions from the icon, sharing text in, undo | Already here |
| One UI, HyperOS, HarmonyOS | One screen of what matters now; live cards | Today and the overview are this; live cards outside the app are not open to a web app |
| GrapheneOS ([features](https://grapheneos.store/blog/grapheneos-security-features)) | A second code for use under pressure; narrow permissions | Permissions were here; the second code is queued as `quiet-second-code`, opening a made-up life and never erasing |
| Sailfish OS, Ubuntu Touch | Privacy that can be seen; one system on every size of screen | Already here: sealed mode, and phone to wide screen |
| KaiOS | Everything by keys alone, on a tiny screen | Keyboard use is here; a 240-pixel screen is not tested |

## The tools added

- **MiniSearch** (MIT): ranked search that forgives a slip in spelling.
- **chrono** (MIT, English, 46 KB): "next Friday at 5" becomes a date. The commonest Marathi and Hindi words for days are read too.
- **Harper** (Apache-2.0): spelling and grammar in Indian English, about 8 MB, fetched once and only when asked for ([its makers](https://github.com/Automattic/harper)).
- **pdf-lib** (MIT): join, keep some pages, sign.
- **Scanic** (MIT) with its 1.7 MB page finder: the scanner, on a page of its own. Measured on 72 made-up hard photos before it was let in.
- **A small calculator of our own:** typed text is never run as code.

PDF.js and Tesseract, the two larger tools of this kind, were here before. Left out on purpose: a database engine (nothing measured is slow: with
three years of data most screens open in 0.1 to 0.6 seconds on a slowed-down phone), and AI models inside the page (hundreds of megabytes for what code does here).

Held by `guiding-map/tests/test_just_type.js` and `guiding-map/tests/test_find_everything.js`.
