#!/bin/sh
# The PDF tools' address is served only when it has a real name, and never the door's own; otherwise its part is taken away before the web server starts.
set -eu
F="${DOOR_PDF_CONF:-/etc/nginx/conf.d/pdf.conf}"; I="${DOOR_PDF_INC:-/etc/nginx/door-pdf.inc}"; N="${DOOR_PDF_HOST:-}"
rm -f "$I"
case "$N" in ''|*[!a-z0-9.-]*|-*|.*) N= ;; *.*) ;; *) N= ;; esac
[ "$N" != "${DOOR_HOST:-}" ] || N=
[ -n "$N" ] || { rm -f "$F"; exit 0; }
printf 'location = /pdf-tools { auth_request /door/check; error_page 401 = @signin; try_files /none @pdf; }\nlocation @pdf { return 302 https://%s/; }\n' "$N" > "$I"
