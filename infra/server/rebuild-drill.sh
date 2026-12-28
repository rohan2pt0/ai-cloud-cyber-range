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

# The second worst day: GitHub is gone too. The user, the code and every image are erased, GitHub's names lead nowhere, and one file brings it all back.
as 'git bundle create ~/c.bundle HEAD main 2>/dev/null || { git branch -f main HEAD; git bundle create ~/c.bundle main; }' >/dev/null 2>&1
mv /home/securax/c.bundle "$AWAY/"; as 'cat securax-backup.key 2>/dev/null || cat ~/securax-backup.key' > "$AWAY/k"; mkdir -p -m 700 "$AWAY/g"
GNUPGHOME="$AWAY/g" gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$AWAY/k" --symmetric -o "$AWAY/20990101-000000-000000000000.bundle.gpg" "$AWAY/c.bundle" || { echo "✘ the code was not sealed"; exit 1; }
python3 /home/securax/securax/governance/comeback_file.py "$AWAY/comeback.sh" && rm -rf "$AWAY/c.bundle" "$AWAY/k" "$AWAY/g"
as "./securax down" >/dev/null 2>&1; docker ps -aq | xargs -r docker rm -f >/dev/null; docker volume ls -q | xargs -r docker volume rm >/dev/null; docker system prune -af >/dev/null
crontab -u securax -r 2>/dev/null; pkill -u securax; sleep 2; userdel -r securax 2>/dev/null; rm -rf /home/securax
cp /etc/hosts /etc/hosts.before; trap 'cp /etc/hosts.before /etc/hosts' EXIT
for h in github.com api.github.com codeload.github.com raw.githubusercontent.com objects.githubusercontent.com release-assets.githubusercontent.com cli.github.com ghcr.io pkg-containers.githubusercontent.com; do echo "0.0.0.0 $h"; done >> /etc/hosts
git config --system --unset-all "url.file:///srv/review.git.insteadOf" 2>/dev/null; curl -sm 5 https://github.com >/dev/null && { echo "✘ GitHub still answers: this would prove nothing"; exit 1; }
t0=$SECONDS; sed -n '1p;3p' "$AWAY/codes" | bash "$AWAY/comeback.sh" --from "$AWAY" || { echo "✘ it did not come back without GitHub"; exit 1; }
TOOK=$((SECONDS - t0)); sync "$URL" | grep -q "$REC" || { echo "✘ it is back without GitHub, but the record is not"; exit 1; }
echo "✔ from an empty machine, with GitHub gone: back with its data in ${TOOK}s"; [ -z "${GITHUB_STEP_SUMMARY:-}" ] || echo "From an empty machine with GitHub gone, back with its data in **${TOOK} s**" >> "$GITHUB_STEP_SUMMARY"
