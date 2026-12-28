#!/usr/bin/env bash
# The worst day, rehearsed: the machine is gone. A record is written, a locked copy leaves, everything on the machine is wiped, and ./securax rebuild
# must bring the record back from the copy and two emergency codes alone. Prints the time.  sudo bash infra/server/rebuild-drill.sh
# Only on a machine made for rehearsals: it erases the estate's data. It refuses to run unless SECURAX_WIPE_OK=yes.
set -uo pipefail
[ "$(id -u)" = 0 ] && [ "${SECURAX_WIPE_OK:-}" = yes ] || { echo "run as root, on a rehearsal machine only, with SECURAX_WIPE_OK=yes"; exit 2; }
LIMIT="${REBUILD_LIMIT:-600}"; AWAY=/srv/away; REC="rehearsal-$RANDOM$RANDOM"
as() { sudo -iu securax bash -lc "cd ~/securax && $1"; }
sync() { local t; t="$(as 'grep ^SYNC_TOKENS= local/compose/.env | cut -d= -f2- | tr -d "\"" | cut -d, -f1')"
  curl -fsk -m 10 --resolve hub.securax.localhost:443:127.0.0.1 -H "X-Sync-Token: $t" -H "Authorization: Bearer $t" -H 'Content-Type: application/json' "$@"; }
URL=https://hub.securax.localhost/sync/state?user=rehearsal
sync -X PUT "$URL" -d "{\"payload\":{\"note\":\"$REC\"},\"meta\":{\"note\":1}}" >/dev/null || { echo "✘ could not write the record"; exit 1; }
install -d -m 700 -o securax "$AWAY"
as "./securax keys breakglass" | grep -oE 'SX1-[0-9]-[A-Z0-9-]+' > "$AWAY/codes"; chmod 600 "$AWAY/codes"; [ "$(wc -l < "$AWAY/codes")" = 3 ] || { echo "✘ no emergency codes"; exit 1; }
as "./securax backup" >/dev/null 2>&1 || { echo "✘ the backup did not finish"; exit 1; }
as 'cp "$(ls -t backups/securax-*.tar.gz.gpg | head -1)" backups/securax-vault.sealed /srv/away/' || { echo "✘ no locked copy to take away"; exit 1; }
echo "== the machine is lost: every volume, key, setting and backup on it is erased"
as "./securax down" >/dev/null 2>&1; docker ps -aq | xargs -r docker rm -f >/dev/null; docker volume ls -q | xargs -r docker volume rm >/dev/null
as 'rm -rf ~/.securax ~/securax-backup.key backups vault local/compose/.env; mkdir -p backups'
t0=$SECONDS
sed -n '1p;3p' "$AWAY/codes" | sudo -iu securax bash -lc "cd ~/securax && ./securax rebuild --from $AWAY --yes" || { echo "✘ not rebuilt"; exit 1; }
TOOK=$((SECONDS - t0))
sync "$URL" | grep -q "$REC" || { echo "✘ the machine is back, but the record is not"; exit 1; }
[ "$TOOK" -le "$LIMIT" ] || { echo "✘ it took ${TOOK}s, more than ${LIMIT}s"; exit 1; }
echo "✔ rebuilt with its data in ${TOOK}s (limit ${LIMIT}s)"; [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "Rebuilt from an off-site copy, with its data, in **${TOOK} s**" >> "$GITHUB_STEP_SUMMARY"
