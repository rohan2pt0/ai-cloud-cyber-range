#!/usr/bin/env bash
# The first boot of an always-on SecuRAX server, with nobody at the keyboard (doc 85, section 2.2b).
# A provider runs this once, as root, right after it installs Ubuntu 24.04 (called "post-install script" or "user data").
# It joins your private network first (so you can see it work), installs the estate, and locks and proves the first backup. No port is opened to the internet but SSH.
#
#   SECURAX_REPO     owner/repository to install from (needed)
#   TS_AUTHKEY       a ONE-USE Tailscale key that expires within the hour; without it the server waits, unreachable, for you to join it
#   SECURAX_INSTALLER  a local install.sh to use instead of the published one (the rehearsal tests the copy under review)
#   SECURAX_NODE     the name of this machine on your private network (default securax-1)
#
# Safe to run again: each step looks first. It writes one plain status to /var/lib/securax/first-boot.json (no key is ever in it).
set -uo pipefail
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 2; }
: "${SECURAX_REPO:?owner/repository}"; NODE="${SECURAX_NODE:-securax-1}"; OUT=/var/lib/securax; LOG=$OUT/first-boot.log
mkdir -p "$OUT"; chmod 700 "$OUT"; touch "$LOG"; chmod 600 "$LOG"
export DEBIAN_FRONTEND=noninteractive HOME=/root
FAILED=0; STEPS=""
step() {                                      # step NAME COMMAND...: run it, keep going, remember the result
  local n="$1" s=ok; shift; echo "== $n" | tee -a "$LOG"
  "$@" >> "$LOG" 2>&1 < /dev/null || { s=failed; FAILED=1; }
  STEPS="$STEPS${STEPS:+,}\"$n\":\"$s\""; echo "   $s" | tee -a "$LOG"
  state '"installing"'
}
HUB=https://hub.securax.localhost              # a new estate speaks HTTPS only; its own certificate authority is not known to root, so -k on this loopback check
as_securax() { timeout 1800 sudo -iu securax bash -lc "cd ~/securax && $1"; }
wait_for() { local i; for i in $(seq 1 90); do curl -fsk -m 4 --resolve hub.securax.localhost:443:127.0.0.1 -o /dev/null "$1" && return 0; sleep 4; done; return 1; }
checker() {                                   # GitHub's own tool, from its signed repository: it checks the release's signature (no sign-in needed)
  command -v gh >/dev/null && return 0
  apt-get update -qq && apt-get install -y -qq ca-certificates curl python3 && install -d -m 0755 /etc/apt/keyrings &&
  curl -fsSL --retry 5 https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /etc/apt/keyrings/githubcli.gpg && chmod a+r /etc/apt/keyrings/githubcli.gpg &&
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/github-cli.list &&
  apt-get update -qq && apt-get install -y -qq gh
}
estate() {
  local f; f="$(mktemp /tmp/install.XXXXXX.sh)"
  if [ -n "${SECURAX_INSTALLER:-}" ]; then cp "$SECURAX_INSTALLER" "$f"; else curl -fsSL --retry 5 "https://raw.githubusercontent.com/$SECURAX_REPO/main/install.sh" -o "$f"; fi && {
    local rc=1 i; for i in 0 120 300 900; do   # a busy hour at GitHub or a blip is waited out, not a dead server; no step can hang for ever
      sleep "$i"; SECURAX_REPO="$SECURAX_REPO" timeout 3600 bash "$f" --server && rc=0 || rc=$?; [ $rc = 0 ] && break; echo "try again after a pause (it ended with $rc)"; done
    rm -f "$f"; return $rc; }
}
network() {                                   # Tailscale from its own signed repository; the key is used once and never written down
  command -v tailscale >/dev/null || { local c; c="$(. /etc/os-release; echo "$VERSION_CODENAME")"
    curl -fsSL --retry 5 "https://pkgs.tailscale.com/stable/ubuntu/$c.noarmor.gpg" -o /usr/share/keyrings/tailscale-archive-keyring.gpg &&
    curl -fsSL --retry 5 "https://pkgs.tailscale.com/stable/ubuntu/$c.tailscale-keyring.list" -o /etc/apt/sources.list.d/tailscale.list &&
    apt-get update -qq && apt-get install -y -qq tailscale || return 1; }
  [ -n "${TS_AUTHKEY:-}" ] || { echo "no key given: installed, not joined"; return 0; }
  tailscale up --auth-key="$TS_AUTHKEY" --hostname="$NODE" --ssh
}
publish() {                                   # the app itself, to your own devices only; nothing to do when the server has not joined
  tailscale status >/dev/null 2>&1 || { echo "not on a private network: nothing published"; return 0; }
  tailscale set --operator=securax &&         # without this the estate's own user may not publish the app to your devices
    as_securax "./securax phones --apply"
}
state() {                                     # one plain status, true at every moment: "installing" until the last step is done
  printf '{"node":"%s","ready":%s,"steps":{%s},"at":"%s"}\n' "$NODE" "$1" "$STEPS" "$(date -u +%FT%TZ)" > "$OUT/first-boot.json"
}
state '"installing"'
step network network                          # first: a slow or failed install can then be seen and repaired, not guessed at from outside
unset TS_AUTHKEY; NET=$FAILED; FAILED=0       # a network hiccup must not stop the estate from installing
step checker checker
[ $FAILED = 1 ] || step estate estate
if [ $FAILED = 0 ]; then                      # nothing to wait for when the estate itself did not install: the log says why
  step gateway wait_for http://127.0.0.1:8080/healthz
  step home wait_for "$HUB/"
  step backup as_securax "./securax protect --yes"
  step publish publish
fi
[ "$NET" = 0 ] || FAILED=1
state "$([ $FAILED = 0 ] && echo true || echo false)"
cat "$OUT/first-boot.json"; exit $FAILED
