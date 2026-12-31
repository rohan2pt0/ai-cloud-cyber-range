#!/bin/sh
# DOOR_ACME=on: the door gets its own certificate and renews it for ever, over the one port it already has (tls-alpn-01, RFC 8737). No second
# port, no password for the domain on this machine, nobody to remember a date. Off (the default): the certificate in /etc/door is used, as before.
# Its key is ECDSA P-384, as CERT-In asks of website keys (CIAD-2026-0063, measure c); the web server's own default would be P-256.
# It runs after the image has filled in the template, and before nginx starts.
set -eu
[ "${DOOR_ACME:-off}" = on ] || exit 0
F="${DOOR_CONF:-/etc/nginx/conf.d/default.conf}"; N="${DOOR_NGINX:-/etc/nginx/nginx.conf}"; STATE="${DOOR_STATE:-/var/lib/door-certificate}"; URL="${DOOR_ACME_URL:-https://acme-v02.api.letsencrypt.org/directory}"
case "${DOOR_HOST:-}" in ''|localhost|*.localhost|*.invalid|*[!a-z0-9.-]*|-*|.*) echo "door: DOOR_ACME needs a real name in DOOR_HOST; nothing was changed" >&2; exit 1 ;; *.*) ;; *) echo "door: DOOR_HOST is not a full name" >&2; exit 1 ;; esac
grep -q '^acme_issuer' "$F" && exit 0
mkdir -p "$STATE"; chown nginx "$STATE" 2>/dev/null || true; chmod 700 "$STATE"
T="$(mktemp)"
{ printf 'resolver %s ipv6=off;\nacme_issuer door {\n    uri %s;\n    challenge tls-alpn-01;\n    state_path %s;\n    accept_terms_of_service;\n' "${DOOR_RESOLVER:-127.0.0.11}" "$URL" "$STATE"
  [ -z "${DOOR_ACME_CA:-}" ] || printf '    ssl_trusted_certificate %s;\n' "$DOOR_ACME_CA"      # a rehearsal's own authority
  printf '}\nacme_shared_zone zone=door_acme:1M;\n'
  sed -e 's|^\( *\)ssl_certificate  *[^;]*;|\1acme_certificate door key=ecdsa:384;\n\1ssl_certificate $acme_certificate;|' -e 's|^\( *\)ssl_certificate_key  *[^;]*;|\1ssl_certificate_key $acme_certificate_key;\n\1ssl_certificate_cache max=2;|' "$F"
} > "$T"
[ "$(grep -c 'acme_certificate' "$T")" = 3 ] || { echo "door: the template has changed and the certificate lines were not found; nothing was changed" >&2; exit 1; }
cat "$T" > "$F"; rm -f "$T"
P="${DOOR_PDF_CONF:-/etc/nginx/conf.d/pdf.conf}"          # the PDF tools' own address gets a certificate of its own, in the same way
if [ -f "$P" ]; then T="$(mktemp)"; sed -e 's|^\( *\)ssl_certificate  *[^;]*;|\1acme_certificate door key=ecdsa:384;\n\1ssl_certificate $acme_certificate;|' -e 's|^\( *\)ssl_certificate_key  *[^;]*;|\1ssl_certificate_key $acme_certificate_key;\n\1ssl_certificate_cache max=2;|' "$P" > "$T"; cat "$T" > "$P"; rm -f "$T"; fi
grep -q ngx_http_acme_module "$N" || { T="$(mktemp)"; { echo 'load_module modules/ngx_http_acme_module.so;'; cat "$N"; } > "$T"; cat "$T" > "$N"; rm -f "$T"; }      # it is in the official image
