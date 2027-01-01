# Third-party notices

Parts of SecuRAX made by someone else, with their licences. Each licence text travels with the files it covers.

## Tesseract.js text reader and its core wasm

- **What:** the offline text reader bundled in the Life OS (reading text out of an image you paste in), and the WebAssembly engine core it runs.
- **Files:** `guiding-map/ocr/tesseract.min.js`, `guiding-map/ocr/worker.min.js`, `guiding-map/ocr/tesseract-core-simd-lstm.wasm.js`
- **Name and version:** Tesseract.js 5.1.1 (the reader and its worker) and its WebAssembly core (tesseract.js-core)
- **Licence:** Apache License 2.0 — the full text is in `guiding-map/ocr/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/naptha/tesseract.js and https://github.com/naptha/tesseract.js-core
- **Where it is used:** the Life OS text reader (`guiding-map/ocr/`), entirely on the device.

## TinyASR, speech to words on the device

- **What:** the engine that writes down what a person says, inside the browser, with no connection; and the languages it uses, which the person's own machine fetches once and hands to their phone. They are not in this repository.
- **Files:** `guiding-map/hear/tinyasr.js`, `guiding-map/hear/wasm/`
- **Name and version:** tinyasr-web 0.1.0, which carries the unchanged WebAssembly build of TinyASR; the languages at revision 0b8ad96c; Silero VAD (MIT), which finds the speech
- **Licence:** Apache License 2.0 since 29 December 2026 (GPL-3.0 before): the full text is in `guiding-map/hear/LICENSE-APACHE-2.0.txt`, the notice in `guiding-map/hear/NOTICE.txt`
- **Upstream:** https://github.com/dkaraush/tinyasr, https://huggingface.co/TelegramMessenger/TinyASR and https://github.com/hksharma2004/tinyasr-web
- **Where it is used:** the microphone of a note and of the Inbox in the Life OS (`guiding-map/hear/hear.js`), entirely on the device.

## MiniSearch

- **What:** the full-text search engine behind Find in the Life OS: ranked answers, forgiving of a slip in spelling, on the device.
- **Files:** `guiding-map/vendor/minisearch.min.js` (built into `guiding-map/index.html`)
- **Name and version:** MiniSearch 7.3.0 (Luca Ongaro)
- **Licence:** MIT License; the full text is in `guiding-map/vendor/minisearch-LICENSE.txt`
- **Upstream:** https://github.com/lucaong/minisearch
- **Where it is used:** the Life OS, entirely on the device; nothing typed into Find is sent anywhere.

## MediaPipe Tasks Vision

- **What:** the engine and the model that find 33 points of a moving body, for the trainer that watches.
- **Files:** none in this repository; `governance/see.py` fetches them, unchanged, to the person's own machine
- **Name and version:** @mediapipe/tasks-vision 0.10.21 and Pose Landmarker lite (The MediaPipe Authors)
- **Licence:** Apache License 2.0; the full text is in `guiding-map/see/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/google-ai-edge/mediapipe
- **Where it is used:** the Life OS, entirely on the device. The version is pinned to one that reports its use to nobody.

## TinyTranslate

- **What:** the engine and the languages that turn a note into another language on the device.
- **Files:** `guiding-map/translate/wasm/` (the makers' builds, unchanged), `guiding-map/translate/worker.js` (follows theirs); the languages are fetched by `governance/translate.py` and are not in this repository
- **Name and version:** TinyTranslate, as published on 2026-12-30 (each file pinned by its fingerprint)
- **Licence:** Apache License 2.0, model files included; the full text is in `guiding-map/translate/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/dkaraush/tinytranslate
- **Where it is used:** the Life OS, entirely on the device.

## FSRS-6

- **What:** the open method that works out when a thing you want to remember comes back (Remember for good).
- **Files:** `guiding-map/remember.js` (its published formula and weights, written again here and held to the original's numbers by `guiding-map/tests/test_remember.js`)
- **Name and version:** FSRS-6, as in ts-fsrs 6.0.1 (Open Spaced Repetition)
- **Licence:** MIT License; the full text is in `guiding-map/vendor/fsrs-LICENSE.txt`
- **Upstream:** https://github.com/open-spaced-repetition/ts-fsrs
- **Where it is used:** the Life OS, entirely on the device.

## chrono

- **What:** the reader that turns "next Friday at 5" into a date, in Find, in notes and in what is shared or scanned.
- **Files:** `guiding-map/vendor/chrono-en.min.js` (English only, bundled from the package; built into `guiding-map/index.html`)
- **Name and version:** chrono-node 2.10.3 (Wanasit Tanakitrungruang)
- **Licence:** MIT License; the full text is in `guiding-map/vendor/chrono-LICENSE.txt`
- **Upstream:** https://github.com/wanasit/chrono
- **Where it is used:** the Life OS, entirely on the device.

## Harper

- **What:** the spelling and grammar checker for notes, with Indian English.
- **Files:** `guiding-map/write/harper.worker.js` (bundled from `tools/harper/worker.source.mjs` and the package), `guiding-map/write/harper.wasm.gz`
- **Name and version:** Harper 3.2.0 (Automattic)
- **Licence:** Apache License 2.0; the full text is in `guiding-map/write/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/Automattic/harper
- **Where it is used:** the Life OS, entirely on the device, fetched only when the person first asks for a check.

## Scanic and its corner finder

- **Files:** `guiding-map/scan/scanic.js`, `guiding-map/scan/scanic-mlDetector.js`, `guiding-map/scan/scanic-wasm_nn_st_*.js`, `guiding-map/scan/doccornernet_lean.bin`
- **Name and version:** scanic 2.0.0 and scanic-ml 0.3.0 (marquaye); two small changes: its default address for the model is this folder instead of another site, and an unused blur is taken out; the threaded build is left out
- **Licence:** MIT License; the full text is in `guiding-map/scan/LICENSE-scanic-MIT.txt`
- **Upstream:** https://github.com/marquaye/scanic

## pdf-lib

- **What:** joins, picks pages from and signs PDFs.
- **Files:** `guiding-map/pdf/pdf-lib.min.js`
- **Name and version:** pdf-lib 1.17.1 (Andrew Dillon)
- **Licence:** MIT License; the full text is in `guiding-map/pdf/pdf-lib-LICENSE.md`
- **Upstream:** https://github.com/Hopding/pdf-lib
- **Where it is used:** the Life OS, entirely on the device.

## English tessdata language file

- **What:** the English trained language data the text reader needs.
- **Files:** `guiding-map/ocr/eng.traineddata.gz`
- **Name and version:** the English traineddata for Tesseract, from the tessdata project (the 4.0.0 set Tesseract.js loads by default)
- **Licence:** Apache License 2.0 — the full text is in `guiding-map/ocr/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/tesseract-ocr/tessdata (packaged at https://github.com/naptha/tesseract.js-data)
- **Where it is used:** the Life OS text reader (`guiding-map/ocr/`), entirely on the device.

## Tessdata files for the other languages

- **What:** the trained language data that reads a printed paper in each of the app's languages; one file is fetched only when a paper needs it.
- **Files:** `guiding-map/ocr/mar.traineddata.gz` (Marathi, also used for Hindi), `guiding-map/ocr/guj.traineddata.gz` (Gujarati), `guiding-map/ocr/ben.traineddata.gz` (Bengali), `guiding-map/ocr/tam.traineddata.gz` (Tamil), `guiding-map/ocr/tel.traineddata.gz` (Telugu), `guiding-map/ocr/kan.traineddata.gz` (Kannada), `guiding-map/ocr/mal.traineddata.gz` (Malayalam), `guiding-map/ocr/pan.traineddata.gz` (Punjabi), `guiding-map/ocr/urd.traineddata.gz` (Urdu), `guiding-map/ocr/ori.traineddata.gz` (Odia), `guiding-map/ocr/deu.traineddata.gz` (German), `guiding-map/ocr/spa.traineddata.gz` (Spanish), `guiding-map/ocr/fra.traineddata.gz` (French), `guiding-map/ocr/por.traineddata.gz` (Portuguese), `guiding-map/ocr/ind.traineddata.gz` (Indonesian), `guiding-map/ocr/rus.traineddata.gz` (Russian), `guiding-map/ocr/jpn.traineddata.gz` (Japanese), `guiding-map/ocr/chi_sim.traineddata.gz` (Chinese)
- **Name and version:** traineddata for Tesseract, from the tessdata projects (npm `@tesseract.js-data/<language>` 1.0.0; the 4.0.0 set for Marathi, the smaller 4.0.0 best_int set for the rest)
- **Licence:** Apache License 2.0 — the full text is in `guiding-map/ocr/LICENSE-APACHE-2.0.txt`
- **Upstream:** https://github.com/tesseract-ocr/tessdata_best (packaged at https://github.com/naptha/tesseract.js-data)
- **Where it is used:** the Life OS text reader (`guiding-map/ocr/`), entirely on the device.

## Typefaces: Jost and Instrument Serif

- **What:** the two typefaces the Life OS is set in.
- **Files:** `guiding-map/fonts/Jost-Variable.woff2` with its licence in `guiding-map/fonts/Jost-OFL.txt`; `guiding-map/fonts/InstrumentSerif-Regular.woff2` with its licence in `guiding-map/fonts/Instrument_Serif-OFL.txt`
- **Name and version:** Jost (The Jost Project Authors, 2020); Instrument Serif (The Instrument Serif Project Authors, 2022)
- **Licence:** SIL Open Font License, Version 1.1 — the full text of each sits beside the font file it covers
- **Upstream:** https://github.com/indestructible-type/Jost and https://github.com/Instrument/instrument-serif
- **Where it is used:** every screen of the Life OS (`guiding-map/`) and the product site (`website/`, copied there as `sans.woff2` and `serif.woff2` at build time), self-hosted; no font is fetched from the network.

## NASA maps in the opening picture

- **What:** the city lights, ground and clouds in the picture the Life OS opens on, and in its icon.
- **Files:** `guiding-map/first-light.webp`, `guiding-map/light-192.png`, `guiding-map/light-512.png`, drawn by `tools/first_light.py`
- **Name and version:** Black Marble (2016), Blue Marble Next Generation, and MODIS Corrected Reflectance (20 and 21 December 2024)
- **Credit:** NASA Earth Observatory; NASA EOSDIS Global Imagery Browse Services (GIBS). NASA does not endorse this product.
- **Licence:** NASA material, free to reuse with credit (https://earthobservatory.nasa.gov/ImageUse)
- **Where it is used:** the opening scene and the home-screen icon of the Life OS (`guiding-map/`), self-hosted.

## The opening's score (guiding-map/first-light.mp3)

Notes and mix are ours (`tools/first_light_score.py`, and `tools/story_score.py` for `guiding-map/story/score.mp3`). The recorded instruments are from the MuseScore_General SoundFont, © 2018-2021
S. Christian Collins, an adaptation of FluidR3 Mono (© 2014-2017 Michael Cowgill) and Fluid (R3) GM (© 2000-2002, 2008 Frank Wen), under
the MIT licence, with some parts in the public domain or CC0, the Splendid grand piano among them. The SoundFont itself is not shipped.

## The anatomical figure, the heart and the chest (guiding-map/moves/3d/figure.glb, heart.bin, chest.bin, guiding-map/moves/*.webp)

- **What:** the muscles, tendons and bones of the figure who shows the strength moves.
- **Credit:** BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
- **Licence:** https://creativecommons.org/licenses/by/4.0/ (the database's own page: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)
- **What we changed:** made lighter, joined into named muscles, hung on joints fitted to the bones and set in motion; latissimus dorsi is modelled by us,
  and rectus abdominis is parted from the external oblique. In the chest, two short tubes we drew join each neck artery where the atlas leaves a gap. His head is from MakeHuman (CC0).
- **The person** (guiding-map/moves/3d/person.glb) is made with MakeHuman's body, skins, hair, eyes and shoes, all CC0; which muscle lies under each point of him comes
  from the atlas above.
- **Made by:** `tools/anatomy/`. The credit is also shown in the app, on every muscle's card.

## The people in Face the room (guiding-map/moves/people)

- **The people:** Microsoft Rocketbox Avatar Library, Copyright (c) 2020 Microsoft, MIT License: https://github.com/microsoft/Microsoft-Rocketbox. The licence text is
  `guiding-map/moves/people/LICENSE.txt`. Paper: Gonzalez-Franco et al., Frontiers in Virtual Reality 2020, doi:10.3389/frvir.2020.561558. They are models, not real people.
- **What we changed:** made lighter, 26 of 175 face movements kept, two shirts recoloured, eyelids painted, the shade in the folds worked out once and laid in. The saree, kurtas, dupatta and waistcoats (`guiding-map/moves/people/wear`) are our own, fitted to these models.
- **The rooms:** Photo Studio Loft Hall, Lythwood Lounge, Wooden Lounge and Reading Room, Poly Haven, CC0: https://polyhaven.com/license
- **The people on film** (`guiding-map/moves/film`): the newsreader and the two trainers are invented people, pictured and filmed with paid AI services for this project in January 2027, with no real person as a model. The screen says "Made with AI" while they are shown.
- **The new cast** (`guiding-map/moves/cast`): a second newsreader and two more trainers, invented people too, made and filmed the same way in January 2027.
- **The interview panel** (`guiding-map/moves/panel`): two more invented people, filmed and voiced the same way in January 2027; the wall behind them was put there by this project's own tools.
- **The voices:** made once with Kokoro-82M (Apache-2.0): https://huggingface.co/hexgrad/Kokoro-82M. The trainer's spoken lines (`guiding-map/moves/coach`) were made the same way. The app ships only the sound it made; the machine's own voice (`apps/voice`) fetches the model itself when it is built, and carries one Hindi voice of the same model (`apps/voice/voices/hf_beta.bin`, Apache-2.0, unchanged but for its file format).
- **The Marathi news voice** (`apps/voice`): Indic Tiny TTS, Marathi, by Sulabh Katiyar, https://huggingface.co/sulabhkatiyar/indic-tiny-tts-marathi, licensed CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. It was taught on the Rasa recordings by AI4Bharat (CC BY 4.0), and its last step is a Vocos vocoder (MIT). The machine fetches the model unchanged when it is built; the steps that run it are our own code. Only the woman's voice is used.
- **The news voices of seven more languages** (`apps/voice`): Indic Tiny TTS for Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi, by the same maker, on the same terms (CC BY 4.0) and from the same Rasa recordings; fetched unchanged when the image is built. Numbers in words: indic-numtowords by AI4Bharat (MIT), https://github.com/AI4Bharat/indic-numtowords.
- **The day in a minute in Marathi** (`guiding-map/moves/people/voice/mr`): spoken once with Svara TTS v1 by Kenpath Technologies (Apache-2.0), https://huggingface.co/kenpath/svara-tts-v1, and the SNAC decoder by Hubert Siuzdak (MIT), https://huggingface.co/hubertsiuzdak/snac_24khz. The app ships only the sound; no real person's voice was copied.
- **The day in a minute in Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi** (`guiding-map/moves/people/voice/gu`, `bn`, `ta`, `te`, `kn`, `ml`, `pa`): spoken once with Indic Tiny TTS by Sulabh Katiyar, https://huggingface.co/sulabhkatiyar (`indic-tiny-tts-gujarati`, `-bengali`, `-tamil`, `-telugu`, `-kannada`, `-malayalam`, `-punjabi`), CC BY 4.0, https://creativecommons.org/licenses/by/4.0/, taught on the Rasa recordings by AI4Bharat (CC BY 4.0). The app ships only the sound, evened in loudness.
- **How words sound:** espeak-ng (GPL-3.0), https://github.com/espeak-ng/espeak-ng, a separate program inside the voice's container, called as one and never joined to our code.
- **Made by:** `tools/figures/people.py`, `tools/figures/room3d.js`, `tools/figures/voices.py`.

## The band: recorded instruments for the music (guiding-map/wall/band.bin)

- **Strings, horn and harp:** VSCO 2 Community Edition by Versilian Studios and Sam Gossner, CC0 1.0: https://versilian-studios.com/vsco-community/
- **Piano:** Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0: https://creativecommons.org/licenses/by/3.0/ (the recordings: https://archive.org/details/SalamanderGrandPianoV3)
- **What we changed:** 39 notes chosen, trimmed, made even in loudness and packed small; held notes are made to go round without a seam. The tunes and the hall are our own.
- **Made by:** `tools/band/band.py`.

## The bigger PDF tools (apps/pdf-suite)

- **What:** BentoPDF, a separate program served at an address of its own and only linked from the app. Its published image is used as it is, but for where its parts are
  fetched from (`apps/pdf-suite/prepare.sh`).
- **Licence:** GNU Affero General Public License 3.0. **Source:** https://github.com/alam00000/bentopdf
- **Its parts:** `@bentopdf/gs-wasm` (Ghostscript), `@bentopdf/pymupdf-wasm` (MuPDF) and `coherentpdf`, all AGPL-3.0; `@embedpdf/pdfium` (MIT, PDFium BSD-3-Clause);
  Tesseract.js, its core and its English, Hindi and Marathi data (Apache-2.0); Noto Sans and Noto Sans Devanagari (SIL Open Font License 1.1).

## The photographs a person meets when a page is not there (local/compose/door-edge/kind)

From Unsplash, under its licence (https://unsplash.com/license), resized: the puppy by André Spieker, the fawn by E+N Photographies, the pug in a blanket by Matthew Wiebe
and the deer at first light by Paul Earle.
