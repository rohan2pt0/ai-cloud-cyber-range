#!/usr/bin/env bash
# Static build for the product site at / and the documentation at /docs/ (any static host: Cloudflare Pages, GitHub
# Pages, Netlify, S3...). Brand, domain and contact address come from brand.env (or the environment), never from here.
#   Build command  bash website/build.sh   ·   output directory  website
set -euo pipefail
cd "$(dirname "$0")/.."
eval "$(python3 governance/config.py env)"           # BRAND_NAME, SITE_DOMAIN, CONTACT_EMAIL ... from brand.env
# {{SITE_DOMAIN}}, {{CONTACT_EMAIL}}, {{BRAND_NAME}} ... in the pages become your values (in this build checkout only).
python3 governance/config.py render $(find website -maxdepth 3 \( -name '*.html' -o -name '*.js' -o -name '_headers' -o -name 'robots.txt' -o -name 'sitemap.xml' -o -name 'install.txt' \) -not -path 'website/docs/*')
[ "${CODE_PUBLIC:-}" != no ] || rm -f website/install.txt   # it only says how to fetch the code
pip install -q -r docs/requirements.txt
python3 docs/gen_cli_reference.py
export DOCS_SITE_URL="${DOCS_SITE_URL:-${SITE_URL:+${SITE_URL}docs/}}"   # your domain once live, else GitHub Pages (doc 99)
export DOCS_COPYRIGHT="${PRODUCT_NAME}${BRAND_NAME:+ by $BRAND_NAME} · FSL-1.1-MIT (each release becomes MIT after two years)"
mkdocs build --strict -d website/docs
python3 tools/pwa_publish.py website                  # the Life OS and Vantage, hosted off any one machine (doc 130)
# Threats in the news, next to the hosted Life OS: drills always; live headlines when THREAT_FETCH=1 (the daily build on main).
python3 intel/threatwatch.py pack ${THREAT_FETCH:+--fetch} --state "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/threatwatch.json" --out website/app/intel.json || echo "threat pack skipped: the app still carries every drill"
# The newest official notices for Beat the odds (JoSAA, NTA, UPSC, the medical cells); the app works without them.
if [ -n "${THREAT_FETCH:-}" ]; then python3 intel/oddswatch.py --out website/app/odds.json || echo "official notices skipped: every plan still works"; fi
python3 governance/comeback_file.py website/comeback.sh   # everything back on an empty server without GitHub (doc 131): one file, served from here too
cp guiding-map/fonts/InstrumentSerif-Regular.woff2 website/serif.woff2   # the site's display serif, next to site.css (one copy in the repo)
mkdir -p website/shared && cp guiding-map/shared/lux.css guiding-map/shared/sky.js website/shared/   # the shared look and night sky (reuse-first; one copy in the repo)
cp guiding-map/shared/scene.css guiding-map/shared/night-*.webp guiding-map/shared/share.jpg local/compose/door-edge/kind/puppy.webp website/shared/   # the night scene of the 404 page, and the picture a shared link shows
cp guiding-map/fonts/Jost-Variable.woff2 website/sans.woff2   # the text face (SIL OFL 1.1, guiding-map/fonts/Jost-OFL.txt), the one the Life OS embeds
# the lit materials and the world's objects the pages draw (seal and gold call, gold bars, water in glass, the sea), loaded by site.js only when seen
cp guiding-map/shared/touch.js guiding-map/shared/materials.js guiding-map/shared/world.js guiding-map/shared/gold.js guiding-map/shared/water.js guiding-map/shared/sea.js website/shared/
# A daily cockpit snapshot built on GitHub's machines (phone-first slice 2): the Command Center's health tile works with every
# laptop off. It reads no machine and no vault, so live lines read "no data from a machine", never a stale green.
python3 governance/cockpit.py --fast --static --quiet --out website/portal/cockpit.html
# How SecuRAX fits together (the rules as code: principles, the data law, capabilities, standards) and the estate map,
# both built from public repository files only, so the hosted Command Center opens them with every machine off.
python3 tools/assurance_page.py website/assurance/index.html || echo "assurance results not ready: a calm page stands in (the site still builds)"   # the cyber range results, readable on a phone (queue assurance-on-pages)
python3 tools/portal_publish.py website
python3 governance/paper_shelf.py --public website/portal/papers/index.html   # the drafts are private: this page only says where they are
python3 tools/linkcheck.py website        # every internal link and image on the built site must exist (doc 99)
python3 tools/owner_words.py website        # nobody's name on a public page while the code is private (stops the build)
echo "built: website/ (site) + website/docs/ (documentation) for ${SITE_URL:-<no address: set REPO_SLUG or SITE_DOMAIN>}"
