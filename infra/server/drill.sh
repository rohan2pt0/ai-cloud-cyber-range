#!/usr/bin/env bash
# The failure drill for an always-on server: break it on purpose and time how long it takes to heal with nobody helping.
#   sudo bash infra/server/drill.sh          run it on a fresh server, never while someone is working on it
# Passes only when every core part answers again by itself: after a crash of each one, and after the whole engine stops (a reboot).
set -uo pipefail
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 2; }
LIMIT="${DRILL_LIMIT:-180}"; BAD=0
up() { curl -fsSk -m 4 -o /dev/null http://127.0.0.1:8080/readyz && curl -fsSk -m 4 -o /dev/null http://127.0.0.1:8088/ && curl -fsSk -m 4 -o /dev/null http://127.0.0.1:8088/sync/healthz; }
heal() { local t0=$SECONDS; until up; do [ $((SECONDS - t0)) -lt "$LIMIT" ] || { echo "✘ $1: not back after ${LIMIT}s"; BAD=1; return; }; sleep 2; done; echo "✔ $1: back in $((SECONDS - t0))s"; }
docker ps --format 'table {{.Label "com.docker.compose.service"}}\t{{.Status}}'
heal "before the drill"
for s in gateway litellm guiding-map estate-sync; do
  id="$(docker ps -q --filter "label=com.docker.compose.service=$s" | head -1)"; [ -n "$id" ] || { echo "✘ $s is not running"; BAD=1; continue; }
  kill -9 "$(docker inspect -f '{{.State.Pid}}' "$id")"; sleep 1; heal "$s crashed"
done
systemctl restart docker.socket docker; sleep 2; heal "the whole engine restarted (a reboot)"
docker ps --format 'table {{.Label "com.docker.compose.service"}}\t{{.Status}}'; free -m | sed -n 1,2p
exit $BAD
