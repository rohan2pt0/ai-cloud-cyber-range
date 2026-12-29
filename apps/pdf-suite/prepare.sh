#!/bin/sh
# prepare.sh HTML NODE_MODULES: BentoPDF's published pages, made to live on one's own machine. Its code is not changed but for one thing: the address of a
# public code host becomes this machine's own. What nobody here reads (other languages, manuals) is left out, which more than halves its size.
set -eu
H="$1"; N="$2"
[ -f "$H/index.html" ] && [ -d "$N/tesseract.js" ] || { echo "usage: prepare.sh HTML NODE_MODULES" >&2; exit 1; }
for d in ar be blog ca da de docs es fa fr id it ja ko nl pl pt ru sk sv tr uk vi zh zh-TW; do rm -rf "$H/$d"; done
part() { mkdir -p "$H/cdn/$2"; cp -R "$N/$1/." "$H/cdn/$2/"; }
v() { sed -n 's/^ *"version": "\([^"]*\)".*/\1/p' "$N/$1/package.json" | head -1; }
for p in @bentopdf/gs-wasm @bentopdf/pymupdf-wasm @embedpdf/pdfium coherentpdf; do part "$p" "$p@$(v "$p")"; done
part tesseract.js "tesseract.js@v$(v tesseract.js)"; part tesseract.js-core "tesseract.js-core@v$(v tesseract.js-core)"
for l in eng hin mar; do part "@tesseract.js-data/$l" "@tesseract.js-data/$l"; done
# the letters it writes under a scan, so that the words can be found and copied: English and Devanagari
mkdir -p "$H/cdn/fonts"; cp "$N/@expo-google-fonts/noto-sans/400Regular/NotoSans_400Regular.ttf" "$H/cdn/fonts/NotoSans-Regular.ttf"; cp "$N/@expo-google-fonts/noto-sans-devanagari/400Regular/NotoSansDevanagari_400Regular.ttf" "$H/cdn/fonts/NotoSansDevanagari-Regular.ttf"
for f in $(grep -l 'rawcdn\.githack\.com' "$H"/assets/*.js); do sed -i -E 's#https://rawcdn\.githack\.com/googlefonts/noto-fonts/[0-9a-f]+/[a-z]+/ttf/(NotoSans|NotoSansDevanagari)/#/cdn/fonts/#g' "$f"; done
# the reader runs in a worker made from memory, where a short address means nothing: there it is given the whole one
W="$H/cdn/tesseract.js@v$(v tesseract.js)/dist/worker.min.js"
sed -i 's#"https://cdn\.jsdelivr\.net/npm/#self.location.origin+"/cdn/#g' "$W"
find "$H" \( -name '*.js' -o -name '*.mjs' -o -name '*.html' \) -type f -exec grep -l 'https://cdn\.jsdelivr\.net/npm/' {} + | while read -r f; do sed -i 's#https://cdn\.jsdelivr\.net/npm/#/cdn/#g' "$f"; rm -f "$f.gz" "$f.br"; done
# every part the pages name must be here, or be known to be missing: an update that wants another version stops the build, not a person
miss=0
for a in $(grep -rhoE '/cdn/(@bentopdf|coherentpdf|@embedpdf/pdfium)[^"`'"'"'\\ )<$]*' "$H/assets" | sort -u); do [ -e "$H$a" ] || { echo "missing: $a" >&2; miss=1; }; done
[ "$miss" = 0 ] || exit 1
echo "ready: $(du -sm "$H" | cut -f1) MB"
