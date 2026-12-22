# Glass and clarity: beautiful, and easy to read

<!-- status:start (from docs/status.yml; edit that file, then run docs/sync_status.py) -->
> **Status: 🟡 Partly built.** Principle, research and checks in; the shared glass fallback (slice 2) waits for the open Life OS rebuilds. [What the lights mean](../index.md#the-status-lights)
<!-- status:end -->

**Principle:** `glass-and-clarity` (owner, 2026-12-08). **Held by:** `lifecycle/clarity.py` (fitness `glass-and-clarity`),
`guiding-map/tests/clarity_audit.py` (a real browser), `governance/tests/test_glass_and_clarity.py`.

The owner asked for glow, frosted glass, zoom where it helps, clear reading and rich, calm colour, done the way the best
platform designers do it, and always serving its purpose. This note is the research behind the rule. It is in our own
words; the sources are linked, not copied.

## What the best platforms agree on

| Source | What it says, in short | What it means for us |
|---|---|---|
| [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials) and [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) | Glass blurs and dims what is behind it so the text on top stays readable. Use the dimmer, "regular" glass where there is a lot of text. Use glass sparingly, on controls and navigation that float. Reduce Transparency and Increase Contrast change it. | Glass only on layers that float (bars, sheets, the tab bar). Text on glass gets a dimming layer under it. |
| Liquid Glass reception ([overview](https://en.wikipedia.org/wiki/Liquid_Glass), [how to reduce it](https://www.macrumors.com/how-to/ios-reduce-transparency-liquid-glass-effect/)) | The first release drew complaints that text over clear glass was hard to read. Apple made bars more opaque and added a setting to tone the effect down. | Even the best designers had to pull back. Legibility comes first and the effect comes second. |
| [Material 3](https://m3.material.io/styles/color/roles) and [Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research) | Colour comes from roles: tonal surfaces in a few neutral steps and a small set of accents. The expressive designs looked better to people, but usability fell wherever a basic pattern broke (for example, icons without their labels). | Tonal surfaces and one restrained accent. Expression never replaces a label or a familiar pattern. |
| [Fluent 2: Material](https://fluent2.microsoft.design/material), [Acrylic](https://learn.microsoft.com/windows/apps/design/style/acrylic), [Mica](https://learn.microsoft.com/windows/apps/design/style/mica) | Frosted glass (Acrylic) is for short-lived surfaces such as menus and pop-ups. The long-lived base uses an opaque tinted material (Mica). Never stack glass on glass. Glass turns solid in Battery Saver and high contrast. | At most three glass layers on screen, never glass on glass, and a solid surface whenever the device or the person asks for one. |
| [Samsung One UI: basic layout](https://developer.samsung.com/one-ui/layout/basic.html) | The top of the screen is for looking: titles and content. The lower part is for touching: actions within a thumb's reach. | The main action sits low, where a thumb reaches it. The top shows the answer, not buttons. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/): 1.4.3, 1.4.11, 1.4.4, 1.4.10, 2.5.8, 2.3.3 | Text contrast at least 4.5:1 (3:1 for large text and for the edges of controls). Text works at 200% zoom. No sideways scroll at 320 px. Targets at least 24 px (AA). Motion triggered by an interaction can be turned off. | We keep a stricter bar: 44 px targets (Apple's 44 pt; Material asks 48 dp). Zoom is never blocked. Reduced motion is honoured everywhere. |
| [MDN: prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency), [Chrome](https://developer.chrome.com/blog/css-prefers-reduced-transparency) | Chromium browsers support it. Safari does not, so an iPhone's Reduce Transparency setting never reaches a web page. | **The fallback cannot be the only defence.** Glass must be readable with no blur at all: an opaque floor of 0.9 or more under text. The media query is a second layer on top. |
| [NN/g: Glassmorphism](https://www.nngroup.com/articles/glassmorphism/) | The main failure of glass is text that sits over busy or many-coloured backgrounds. | Test contrast against the busiest part of what lies behind. Never put text straight on a photo or a moving scene without a scrim. |
| [NN/g: 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Show the system's status, match the real world, recognition over recall, minimalist design. | Beauty serves these: every effect must make status, grouping or focus clearer, or it goes. |
| Colour and calm ([NN/g: colour in UX](https://www.nngroup.com/articles/color-enhance-design/)) | Colour draws the eye and carries meaning, but colour alone excludes people who see colour differently. Saturated, high-energy palettes tire the eye. | Calm: low-chroma surfaces, one accent, status in colour **and** words, never pure black or pure white in large areas. |

## The vital few (the 20% that gives 80%)

1. **Purpose first.** Every look choice must make reading or the task easier. An effect that does neither is removed.
2. **Readable with no effect at all.** Glass sits on an opaque floor (0.9 or more, the `glass` token in `governance/design.json`).
   Blur adds depth, never legibility. This holds on Safari, old phones and Battery Saver, where blur is missing.
3. **A solid way back.** Every `backdrop-filter` has a `prefers-reduced-transparency: reduce` fallback in the same file
   (`lifecycle/clarity.py` counts the misses; the count only goes down).
4. **Glass only where it floats.** Bars, the tab bar, sheets and dialogs. Never cards or page sections, never glass on glass,
   and at most three layers on screen (`max_layers`). Too many live blurs also run phones out of GPU memory (LESSONS 2026-12-02).
5. **Glow means something.** A soft glow marks the one thing that is chosen, lit or live (the aura, the bloom, the seal).
   One per surface, from the shared primitives in `guiding-map/shared/lux.css`, and still under reduced motion.
6. **Zoom is never blocked.** No `user-scalable=no` and no `maximum-scale` under 5. Dense pictures (maps, charts) get pinch,
   pan and "fit".
7. **Clear reading.** Body text 16 px or more on a 390 px phone. Contrast 4.5:1 or more in both themes. Lines of 45 to 75
   characters. No text over a busy background without a scrim.
8. **Calm colour.** Tonal surfaces and one restrained accent. Status in colour and words. Dark is dark grey, not black.
9. **Reach and touch.** Targets 44 px or more. The main action sits within a thumb's reach, and the top of the screen shows
   the answer.
10. **Motion that settles.** Springs and fades that come to rest. Nothing loops for attention. Everything stops under
    reduced motion.

## How it is held

- **Every change, in seconds:** fitness `glass-and-clarity` runs `lifecycle/clarity.py`. A zoom blocker fails at once.
  Glass with no fallback fails if it pushes the count over `glass_unfenced_baseline` in `lifecycle/fitness.json`.
- **In a real browser:** `guiding-map/tests/clarity_audit.py` opens the pages on the design standard at 390 px in both themes.
  It fails on body text under 16 px, reading text under 16 px, any contrast miss and any sideways scroll. It runs in the
  sandbox journey `guiding_map_full_use`. The Life OS and the product site are measured too; their small-text counts only
  go down.
- **Before any build:** `./securax brief` names the principle and its checks for any UI task, and so does the delegate
  skill's golden brief.

## What the design community learned (owner, 2026-12-08: "global community intelligence")

**What makes glass beautiful.**
- Something real to frost: glass over a flat colour is just grey. It needs depth behind it, such as the night sky, the aura or a photo.
- A thin bright rim on the top edge, like light catching real glass.
- A slight tint from the surface below, and a little extra saturation in what shows through.
- Restraint: one or two floating layers, never a page made of glass.

**What makes it unreadable.**
- Low opacity, so text sits on whatever scrolls past.
- Thin type on glass.
- Light-on-light: reviewers found Apple's "clear light" look the hardest to read.
- Text straight on a busy picture.
- Contrast tools that skip blurred layers. A Firefox bug notes its checker does not see them, so we measure in Chromium.

**What makes it slow.**
- Many live blurs at once, large blurred areas, animating the blur, and blur over content that scrolls.
- One blurred bar has been reported to use most of a phone's GPU, and desktop GPUs hide the cost.
- Our own lesson: 22 glass tiles blanked an Android phone (LESSONS 2026-12-02).
- WebGL "liquid glass" libraries (refraction, chromatic aberration) look striking, but they add code, a dependency and battery drain. That breaks offline-first and light-on-the-device, so we take the look, not the library.

Sources:
- [web.dev: backdrop-filter](https://web.dev/articles/backdrop-filter)
- [Chrome: animating a blur](https://developer.chrome.com/blog/animated-blur)
- [Mozilla bug 1912395](https://bugzilla.mozilla.org/show_bug.cgi?id=1912395)
- [Figma: glassmorphism](https://www.figma.com/resource-library/glassmorphism/)
- [Axess Lab: can glass be inclusive?](https://axesslab.com/?p=5111)
- [Infinum: Liquid Glass and accessibility](https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/)
- [MacRumors: user critiques](https://www.macrumors.com/2025/09/17/ios-26-liquid-glass-critiques/)
- [UX Collective: fragile UX](https://uxdesign.cc/liquid-glass-fragile-ux-and-why-i-wanted-2-weeks-before-writing-about-it-5dccafb5c28f)
- [MacStories: early reactions](https://www.macstories.net/links/opinionated-design-early-reactions-to-apples-liquid-glass-design-language/)
- open-source kits we studied, not adopted: [GlassKit](https://www.jsdelivr.com/package/npm/@jungherz-de/glasskit), [liquidGL](https://github.com/naughtyduk/liquidGL)

## Lens glass: Apple's Liquid Glass as the lead reference (owner, 2026-12-08)

Our material is called **lens glass**. We adopt the principles of Apple's guidance
([HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials),
[Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass),
[WWDC25 "Meet Liquid Glass"](https://developer.apple.com/videos/play/wwdc2025/219/)). We never use Apple's names, icons, images or code.

**Adopted.**
- Glass is the floating navigation and control layer: the bottom bar, the header, sheets and the + button. It is never the content.
- It bends what is behind it, and a highlight at its edge catches the light.
- It adapts its tint to what lies underneath, so text stays readable.
- Its shapes nest inside the screen's rounded corners.
- Controls flow into one another (the + button opens into its sheet), with springs that settle.
- Reduced transparency, more contrast and reduced motion are always honoured.

**How it reaches the web, in layers.**
1. Everywhere: blur, saturation and a bright top edge from the `lux.css` tokens.
2. Where the browser can (Chromium): real refraction through the one renderer we already have, `SXMat.glass` in
   `guiding-map/shared/materials.js`. We do not write a second one.
3. Everywhere else, and under reduced transparency: a solid, readable surface.

**Left out, and why.**
- Live refraction on every element, and refraction that follows the device's tilt: too heavy for a mid-range Android phone (we measure it), and no web standard.
- The "clear" variant over light content: reviewers found it the hardest to read.
- Apple's names and icons: they are theirs.

## The rollout, ranked 80/20 (human layer first)

Each move uses the shared tokens in `guiding-map/shared/lux.css`. Each has a solid fallback, keeps the contrast floor and works in both themes, phone first. Cost is for a mid-range Android phone.

| # | Surface | The move that gives most of the feel | Cost | Readability guard |
|---|---|---|---|---|
| 1 | All apps (shared) | **The solid way back.** One `prefers-reduced-transparency` block plus an opaque floor of 0.9 or more for every glass layer in `lux.css`. It makes moves 2 to 6 safe. | none (it removes work) | the source ratchet falls from 67 to about 7 |
| 2 | Life OS: header and tab bar | **True frosted bars with a rim of light.** One blur per bar, at most two on screen, a top-edge highlight, the aura showing through. | 2 live blurs; fixed, not animated | opaque floor; the clarity audit at 390 px |
| 3 | Life OS: sheets and pop-ups (Ask, More, Ops) | **Glass sheet over a dimmed scrim**, so the page behind recedes and the sheet is the one thing in focus. Body text sits on the opaque floor. | 1 blur while open; none when closed | scrim plus floor; close by Back, Escape or a tap outside (test218) |
| 4 | Life OS: Today, Wheel, Pillars | **Glow for the one chosen or lit thing** (the ring, the chosen pillar), from the aura tokens. No glass on cards. | paint only, no blur | still under reduced motion; never colour alone |
| 5 | Vantage and the kit | The same three shared moves arrive by rebuild (reuse-first). | as above | kit_audit |
| 6 | Command Center, website, docs | Frosted top bar only. Content stays solid. | 1 blur | site ui_audit |

Never: glass on cards or long text, animated blur, more than three glass layers, a WebGL glass library.

The moves are built as Claude slices in that order, one PR each, test first, once the open Life OS pull requests that rebuild `index.html` have merged (queue `glass-and-clarity`).

## What waits

- Lux fallback, slice 2: one `prefers-reduced-transparency` block in `shared/lux.css` removes about 60 of the 67 misses.
  It waits until the open Life OS pull requests that rebuild `index.html` have merged.
- Life OS body text is 15 px on a phone. Raising it to 16 px belongs to the visual sweep, and the audit's ratchet holds it
  until then.
- `prefers-contrast: more`: a higher-contrast token set. It is queued.

## The one dated exception: liquid glass on the wide overview (owner, 2026-12-22)

The owner asked for clear, see-through glass over a real scene on the wide overview. It is the only place where glass sits
on a page that does not float, and rule 3 of `lifecycle/clarity.py` keeps it inside `body.gm-glass` (1024 px and wider, the
overview only, turned on by the wide frame in `guiding-map/ops.js`). How it is built, and where each idea comes from:

- **Translucent, it refracts its surroundings, with a specular highlight and colour taken from what is behind**: Apple's
  description of Liquid Glass (Apple Newsroom, June 2025, "Apple introduces a delightful and elegant new software design").
- **Blur plus saturation for the frosted body; an SVG displacement map (`feImage` + `feDisplacementMap`) for the bent edge,
  which only Chromium accepts inside `backdrop-filter`; a plain blur elsewhere**: LogRocket, "How to create Liquid Glass
  effects with CSS and SVG"; dev.to, "Liquid Glass on the web: 6 ways"; ekino on Medium, "Liquid glass in CSS and SVG";
  Aave, "Building glass for the web" (aave.com/design).
- **Reading wins over the look**: each panel's scrim is the least alpha at which every ink on it reaches 4.5:1 against the
  scene behind it (`SXSky.glassAlpha`, which also counts the backdrop's saturation), worked out again on scroll and resize,
  with room for the rim light. A pixel check with the words hidden proves it in four scenes (dusk, night, morning, afternoon)
  and two scroll positions. Reduced transparency and more contrast turn every panel solid.
- **Light**: one blur per panel, no panel inside another, the scene drawn once and cached, the displacement maps shared per
  panel shape, and no animation loop.
