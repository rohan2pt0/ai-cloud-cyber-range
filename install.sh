#!/usr/bin/env bash
# SecuRAX installer for Linux, macOS and Windows (inside WSL). Doc 75 has the details.
#
#   curl -fsSLO https://github.com/{{REPO_SLUG}}/releases/latest/download/install.sh
#   less install.sh                  # read it first: it is short
#   bash install.sh                  # the rolling channel (main): what the nightly update follows
#   bash install.sh --stable         # the newest release tag instead (its signature is checked first; needs GitHub CLI, signed in)
#   bash install.sh --version v0.2.0 # one exact release
#   bash install.sh --offline FILE   # no network: a release .tar.gz plus its SHA256SUMS next to it
#   bash install.sh --restore BACKUP # a new or replacement machine: install, then bring back your data from a ./securax backup
#                                    #   (add --keyfile PATH for an encrypted backup)
#   sudo bash install.sh --server    # an always-on Ubuntu server (a small VPS, doc 85): Docker, a firewall that lets in SSH only,
#                                    #   security updates, swap; SecuRAX for its own user `securax`; started; then `online setup`
#
# What it does: checks the tools, puts the code in ~/securax (or $SECURAX_DIR), adds the `securax` shortcut, then finishes the job:
# Docker Engine if missing (asked once, from Docker's own repository; --yes skips the question), HTTPS on, the estate started and
# the Command Center opened. --no-start stops after the shortcut (the old behaviour). It never changes an existing folder.
# --server is the one exception: it is for a fresh server you own, it must run as root, and it says each step as it goes.
set -euo pipefail

say(){ printf '\033[1;36m%s\033[0m\n' "$*"; }
die(){ printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
drop_dir(){  # rm -rf, retrying briefly: a fresh clone's own background git upkeep can still be writing in it
  local i=0
  while [ -e "$1" ] && [ "$i" -lt 25 ]; do rm -rf "$1" 2>/dev/null || true; [ -e "$1" ] && sleep 0.2; i=$((i+1)); done
}

# The release pipeline writes the repository's name in here; a copy taken straight from git reads it from brand.env.
_TEMPLATE='{{REPO_SLUG}}'                 # one assignment of its own: inside ${VAR:-…} the braces would end the expansion early
REPO="${SECURAX_REPO:-$_TEMPLATE}"
case "$REPO" in *"{{"*|"")
  _here="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
  REPO="$(sed -n 's/^REPO_SLUG=//p' "$_here/brand.env" 2>/dev/null | head -1 || true)"   # no brand.env (a lone download): ask below
  [ -n "$REPO" ] || die "Which repository? Run:  SECURAX_REPO=owner/repo bash install.sh" ;;
esac
DIR="${SECURAX_DIR:-$HOME/securax}"

# A release's SHA256SUMS is signed by its release workflow (GitHub artifact attestation, Sigstore). Nothing from a release is
# run before that signature and the checksum pass. A signature file next to it is used instead of asking GitHub for one.
GH_AS=""                              # set by --server under sudo: the person whose GitHub sign-in checks the release
gh_(){ if [ -n "$GH_AS" ]; then sudo -u "$GH_AS" -H gh "$@"; else gh "$@"; fi; }
# A new server has no GitHub sign-in. The signature of a public release is public, so it is fetched without one and checked by the
# same tool against the same workflow: the proof is as strong, only the way to fetch it differs.
public_signature(){  # $1 = SHA256SUMS
  local d b t ok=1; t="$(mktemp -d)"; b="$t/b.jsonl"          # the tool reads a bundle only under this ending
  d="$( (sha256sum "$1" 2>/dev/null || shasum -a 256 "$1") | cut -d' ' -f1)"
  # the release's own copy first: api.github.com answers only 60 questions an hour from one address, shared by everyone behind it
  if [ -s "$1.sigstore.json" ]; then cp "$1.sigstore.json" "$b"; else curl -fsSL --retry 3 "https://api.github.com/repos/$REPO/attestations/sha256:$d" 2>/dev/null \
    | python3 -c 'import json,sys; [print(json.dumps(a["bundle"])) for a in json.load(sys.stdin)["attestations"] if a.get("bundle")]' > "$b" 2>/dev/null; fi
  [ -s "$b" ] && gh attestation verify "$1" --repo "$REPO" --signer-workflow "$REPO/.github/workflows/release.yml" --bundle "$b" >/dev/null 2>&1 && ok=0
  rm -rf "$t"; return $ok
}
check_signature(){   # $1 = SHA256SUMS
  local b more=()
  command -v gh >/dev/null 2>&1 || die "GitHub CLI is not installed, so this download cannot be checked and nothing was run. Next step: install GitHub CLI 2.49 or newer (https://cli.github.com) and sign in with  gh auth login , then run this installer again."
  b="$(dirname "$1")/SHA256SUMS.sigstore.json"; [ -f "$b" ] && more+=(--bundle "$b")
  gh_ attestation verify "$1" --repo "$REPO" --signer-workflow "$REPO/.github/workflows/release.yml" ${more[@]+"${more[@]}"} >/dev/null 2>&1 \
    || public_signature "$1" \
    || die "The release signature could not be checked, so nothing was run. Next step: install GitHub CLI 2.49 or newer (https://cli.github.com), run  gh auth login , then run this installer again."
  say "  ✔ signature: published by $REPO's release workflow"
}
check_sum(){         # $1 = the archive, with SHA256SUMS next to it
  local h="sha256sum"; command -v sha256sum >/dev/null 2>&1 || h="shasum -a 256"
  ( cd "$(dirname "$1")" && grep " $(basename "$1")\$" SHA256SUMS | $h -c - >/dev/null ) \
    || die "Checksum mismatch: $1 is not the file the release published. Do not use it."
  say "  ✔ checksum matches the release"
}
newest_release(){    # sets WANT to the newest release tag, or leaves it empty
  # GitHub redirects /releases/latest to /releases/tag/<tag>, no API token needed
  WANT="$(curl -fsSIL -o /dev/null -w '%{url_effective}' "https://github.com/$REPO/releases/latest" 2>/dev/null | sed -n 's#.*/tag/##p' || true)"   # || true: a failed curl must reach the plain reason, not end the script here
  # /latest skips pre-releases (every 0.x): then ask for the newest release of any kind
  [ -n "$WANT" ] || WANT="$(gh_ api "repos/$REPO/releases?per_page=1" --jq '.[0].tag_name' 2>/dev/null)" || WANT=""
  # no GitHub sign-in (a new server): the list of releases of a public repository is public too
  [ -n "$WANT" ] || WANT="$(curl -fsSL "https://api.github.com/repos/$REPO/releases?per_page=1" 2>/dev/null | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["tag_name"])' 2>/dev/null)" || WANT=""
  # and when that address has answered enough strangers this hour: the public news feed of the same releases. Only a name is read from
  # it, and only a plain version name counts; what is downloaded under that name must still carry our signature.
  [ -n "$WANT" ] || WANT="$(curl -fsSL --retry 3 "https://github.com/$REPO/releases.atom" 2>/dev/null | sed -n 's#.*/releases/tag/\(v[0-9][0-9A-Za-z.-]*\)".*#\1#p' | head -1)" || WANT=""
}
fetch_signed(){      # $1 = a release file: download it with SHA256SUMS into $_tmp; signature, then checksum
  local f
  _tmp="$(mktemp -d)"; trap 'rm -rf "$_tmp"' EXIT
  for f in SHA256SUMS "$1"; do
    curl -fsSL -o "$_tmp/$f" "https://github.com/$REPO/releases/download/$WANT/$f" \
      || die "Release $WANT: $f did not download, so nothing was run. Check the network and the tag, then run this again."
  done
  curl -fsSL -o "$_tmp/SHA256SUMS.sigstore.json" "https://github.com/$REPO/releases/download/$WANT/SHA256SUMS.sigstore.json" 2>/dev/null || rm -f "$_tmp/SHA256SUMS.sigstore.json"   # releases after v0.4.0 carry it
  chmod 755 "$_tmp"; chmod 644 "$_tmp"/*     # public files that only we can change; another user may need to read them
  check_signature "$_tmp/SHA256SUMS"
  check_sum "$_tmp/$1"
}
person_sign_in(){    # under sudo, the check uses the GitHub sign-in of the person who ran it, when they have one
  if [ -n "${SUDO_USER:-}" ] && [ "$SUDO_USER" != root ] && sudo -u "$SUDO_USER" -H gh auth status >/dev/null 2>&1; then GH_AS="$SUDO_USER"; fi
}
# The rolling channel too (the default): a downloaded installer first checks the newest release's signature, and anything run
# as root afterwards is that signed install.sh. A copy inside a git checkout is the code you already have, so it is not asked,
# except with --server: its securax user cannot ask GitHub, so it is given only the signed install.sh checked here.
verify_default(){
  [ "$MODE" = rolling ] && [ "$DOCKER_ONLY" = 0 ] || return 0
  [ "${SECURAX_PARENT_VERIFIED:-0}" != 1 ] || return 0      # --server: root checked it before starting the securax user's part
  local here checkout=0; here="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
  if [ -e "$here/.git" ] && [ -f "$here/brand.env" ]; then checkout=1; fi
  if [ "$SERVER" = 1 ]; then person_sign_in; elif [ "$checkout" = 1 ]; then return 0; fi
  command -v gh >/dev/null 2>&1 || check_signature SHA256SUMS      # stops here, before any download
  newest_release
  [ -n "$WANT" ] || [ "$checkout" = 0 ] || die "This copy of the code cannot be checked, because no signed release was found, so nothing was run. Next step: run the published installer from https://github.com/$REPO/releases/latest, or publish a release first."
  [ -n "$WANT" ] || die "Could not find a signed release, so nothing was run. Next step: sign in with  gh auth login , check the network, then run this installer again."
  fetch_signed install.sh
  SIGNED="$_tmp/install.sh"; WANT=""
}
# --server --stable hands over to the user securax, which has no GitHub sign-in: so the release is checked here, by the step
# that has one, and securax is given only the verified archive.
verify_server_stable(){
  [ "$MODE" = stable ] || return 0
  person_sign_in
  command -v gh >/dev/null 2>&1 || check_signature SHA256SUMS      # stops here, before any download
  [ -n "$WANT" ] || newest_release
  [ -n "$WANT" ] || die "Could not find a signed release, so nothing was run. Next step: sign in with  gh auth login , check the network, then run this installer again."
  fetch_signed "securax-${WANT#v}.tar.gz"
  VERIFIED_ARC="$_tmp/securax-${WANT#v}.tar.gz"
}
SIGNED=""; VERIFIED_ARC=""
MODE=rolling; WANT=""; ARCHIVE=""; RESTORE=""; KEYFILE=""; SERVER=0; DOCKER_ONLY=0; NOSTART=0; YES=0
while [ $# -gt 0 ]; do
  case "$1" in
    --stable) MODE=stable ;;
    --version) MODE=stable; WANT="${2:?--version needs a tag, e.g. v0.2.0}"; shift ;;
    --offline) MODE=offline; ARCHIVE="${2:?--offline needs the release .tar.gz}"; shift ;;
    --from-copy) MODE=copy; ARCHIVE="${2:?--from-copy needs the code bundle your own backup key opened}"; shift ;;   # GitHub is gone (infra/server/comeback.sh)
    --dir) DIR="${2:?--dir needs a folder}"; shift ;;
    --restore) RESTORE="${2:?--restore needs a backup file (securax-YYYYMMDD-HHMMSS.tar.gz or .gpg)}"; shift ;;
    --keyfile) KEYFILE="${2:?--keyfile needs the key file of an encrypted backup}"; shift ;;
    --server) SERVER=1 ;;
    --docker) DOCKER_ONLY=1 ;;                 # root only: install Docker Engine for the user who ran sudo (the laptop path calls it)
    --no-start) NOSTART=1 ;;                   # put the code in place, start nothing (the old behaviour)
    --yes|-y) YES=1 ;;                         # do not ask before installing Docker
    -h|--help) sed -n '2,18p' "$0"; exit 0 ;;
    *) die "Unknown option: $1   (see: bash install.sh --help)" ;;
  esac; shift
done

# Docker Engine from Docker's own signed repository. Shared by --server and --docker, so a laptop gets the same audited steps.
install_docker(){
  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then say "  ✔ already installed"
  else
    run install -m 0755 -d /etc/apt/keyrings
    run curl -fsSL "https://download.docker.com/linux/${ID}/gpg" -o /etc/apt/keyrings/docker.asc
    run chmod a+r /etc/apt/keyrings/docker.asc
    _deb="deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/${ID} ${VERSION_CODENAME:-stable} stable"
    if [ "$DRY" = 1 ]; then echo "  [would write] /etc/apt/sources.list.d/docker.list: $_deb"; else echo "$_deb" > /etc/apt/sources.list.d/docker.list; fi
    run apt-get update -qq
    # judged by the result, not apt's exit code: without systemd (a container) the package's start-up step fails though Docker is installed
    run apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin >/dev/null || true
    [ "$DRY" = 1 ] || { command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; } \
      || die "Docker did not install. Run:  apt-get install -y docker-ce docker-compose-plugin   and read the error it prints."
    say "  ✔ $(docker --version 2>/dev/null || echo docker)"
  fi
}

# 0a) --docker: Docker Engine only, for the person who ran sudo (the laptop and WSL path asks for it once, then calls this)
if [ "$DOCKER_ONLY" = 1 ]; then
  [ "$(id -u)" = 0 ] || die "--docker installs Docker for this machine, so it runs as root:  sudo bash install.sh --docker"
  . /etc/os-release 2>/dev/null || true
  case "${ID:-}" in ubuntu|debian) ;; *) die "Automatic Docker install supports Ubuntu and Debian. This is ${PRETTY_NAME:-unknown}: install Docker yourself, then run  securax up" ;; esac
  DRY="${SECURAX_SERVER_DRYRUN:-0}"
  run(){ if [ "$DRY" = 1 ]; then echo "  [would run] $*"; else "$@"; fi; }
  export DEBIAN_FRONTEND=noninteractive
  say "Docker Engine, from Docker's own signed repository"
  run apt-get update -qq
  run apt-get install -y -qq ca-certificates curl gnupg >/dev/null
  install_docker
  _who="${SUDO_USER:-}"
  getent group docker >/dev/null 2>&1 || run groupadd docker
  [ -n "$_who" ] && [ "$_who" != root ] && run usermod -aG docker "$_who" && say "  ✔ $_who may run Docker"
  # WSL often has no systemd: start it the old way, and turn systemd on for next time (it takes effect after a WSL restart)
  run systemctl enable --now docker >/dev/null 2>&1 || run service docker start >/dev/null 2>&1 || true
  if grep -qi microsoft /proc/version 2>/dev/null && ! grep -q '^systemd=true' /etc/wsl.conf 2>/dev/null; then
    if [ "$DRY" = 1 ]; then echo "  [would write] /etc/wsl.conf: [boot] systemd=true"; else printf '[boot]\nsystemd=true\n' >> /etc/wsl.conf; fi
    say "  ✔ WSL will start Docker by itself after its next restart"
  fi
  exit 0
fi

# 0) --server: make a fresh Ubuntu server ready, then install as its own user and start (doc 85)
if [ "$SERVER" = 1 ]; then
  [ "$(id -u)" = 0 ] || die "--server sets up the machine itself, so run it as root:  sudo bash install.sh --server"
  # check the backup and its key BEFORE the machine is changed, so a typo costs nothing (the laptop path does the same below)
  [ -z "$RESTORE" ] || [ -f "$RESTORE" ] || die "Backup not found: $RESTORE"
  [ -z "$KEYFILE" ] || [ -f "$KEYFILE" ] || die "Key file not found: $KEYFILE"
  . /etc/os-release 2>/dev/null || true
  case "${ID:-}" in ubuntu|debian) ;; *) die "--server supports Ubuntu (22.04 or 24.04) and Debian. This is ${PRETTY_NAME:-unknown}." ;; esac
  verify_default
  verify_server_stable
  DRY="${SECURAX_SERVER_DRYRUN:-0}"                       # 1 = say every step, change nothing (the tests use it)
  run(){ if [ "$DRY" = 1 ]; then echo "  [would run] $*"; else "$@"; fi; }
  export DEBIAN_FRONTEND=noninteractive
  say "SecuRAX server setup · ${PRETTY_NAME:-Linux} · $(nproc 2>/dev/null || echo ?) CPU · $(awk '/MemTotal/{printf "%.0f GB", $2/1048576}' /proc/meminfo 2>/dev/null)"
  say "1/6 system packages and security updates"
  run apt-get update -qq
  run apt-get install -y -qq ca-certificates curl git python3 ufw unattended-upgrades openssh-client gnupg cron tzdata >/dev/null
  run apt-get install -y -qq --no-install-recommends ffmpeg >/dev/null || true      # the Theatre makes lighter copies of your films with it (doc 139); everything works without
  run dpkg-reconfigure -f noninteractive unattended-upgrades >/dev/null 2>&1 || true
  # Routines fire by this machine's clock, and a new server is on UTC: "Sunday 8pm" would come at 1:30 am in India. SECURAX_TZ changes it.
  _tz="${SECURAX_TZ:-Asia/Kolkata}"
  if [ -e "/usr/share/zoneinfo/$_tz" ]; then
    { run timedatectl set-timezone "$_tz" 2>/dev/null || run ln -sf "/usr/share/zoneinfo/$_tz" /etc/localtime; } && say "  ✔ time zone $_tz"
  else say "  ⚠ unknown time zone $_tz (e.g. Asia/Kolkata); the clock stays on $(date +%Z)"; fi
  run systemctl enable --now cron >/dev/null 2>&1 || run service cron start >/dev/null 2>&1 || true
  say "2/6 Docker, from Docker's own signed repository"
  install_docker
  say "3/6 firewall: SSH in (rate-limited), nothing else (the estate is reached only through the outbound tunnel)"
  if [ "$DRY" = 1 ]; then echo "  [would run] ufw default deny incoming; ufw limit OpenSSH; ufw --force enable"
  elif ufw default deny incoming >/dev/null 2>&1 && ufw default allow outgoing >/dev/null 2>&1 && ufw limit OpenSSH >/dev/null 2>&1 && ufw --force enable >/dev/null 2>&1; then
    say "  ✔ on (more than 6 SSH attempts in 30 seconds from one address are refused)"
  else say "  ⚠ the firewall could not be switched on here (a container?). Every SecuRAX port listens on 127.0.0.1 only, so nothing is exposed either way."; fi
  # SSH is the one door left open to the internet, and many VPS images ship it accepting passwords, root included: it is then
  # guessed at all day. Keys only, and no root password login, but ONLY when a key is already installed, so this can never lock
  # you out. Checked with sshd -t before it applies; a bad file is removed again.
  _keys="$(cat /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys 2>/dev/null | grep -cE '^(ssh-|ecdsa-|sk-)' || true)"
  if [ "$DRY" = 1 ]; then echo "  [would run] SSH: keys only, no root password (when a key is installed: $_keys found)"
  elif [ "${_keys:-0}" -gt 0 ] && [ -d /etc/ssh/sshd_config.d ]; then
    printf '%s\n' "# SecuRAX (install.sh --server): keys only. Remove this file to undo." "PasswordAuthentication no" \
      "KbdInteractiveAuthentication no" "PermitRootLogin prohibit-password" "MaxAuthTries 3" "X11Forwarding no" > /etc/ssh/sshd_config.d/10-securax.conf
    if sshd -t 2>/dev/null; then { systemctl reload ssh 2>/dev/null || systemctl reload sshd 2>/dev/null || service ssh reload 2>/dev/null || true; }
      say "  ✔ SSH: keys only, no root password login (your key keeps working; undo: rm /etc/ssh/sshd_config.d/10-securax.conf)"
    else rm -f /etc/ssh/sshd_config.d/10-securax.conf; say "  ⚠ SSH left as it was (its configuration did not accept the change)"; fi
  else
    _ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
    say "  ⚠ SSH still accepts passwords: no SSH key is installed on this server yet. From your laptop:  ssh-copy-id root@${_ip:-$(hostname)}"
    say "    then run this installer again (it is safe to repeat) and it switches passwords off."
  fi
  say "4/6 swap, so a busy moment does not stop a service"
  if [ -n "$(swapon --show=NAME --noheadings 2>/dev/null)" ]; then say "  ✔ already there"
  elif [ "$DRY" = 1 ]; then echo "  [would run] a 4 GB /swapfile, kept across restarts"
  elif [ "$(df -Pk / | awk 'NR==2{print int($4/1048576)}')" -lt 12 ]; then say "  ⚠ skipped: less than 12 GB free on the disk (the estate needs that room more)"
  elif { fallocate -l 4G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=4096 status=none; } && chmod 600 /swapfile \
      && mkswap /swapfile >/dev/null && swapon /swapfile; then
    grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
    say "  ✔ 4 GB"
  else rm -f /swapfile; say "  ⚠ no swap (this machine does not allow it); SecuRAX still runs"
  fi
  say "5/6 the user that runs SecuRAX (not root)"
  id securax >/dev/null 2>&1 || run useradd -m -s /bin/bash securax
  getent group docker >/dev/null 2>&1 || run groupadd docker          # normally made by Docker's package; not when its start-up step failed
  run usermod -aG docker securax
  run systemctl enable --now docker >/dev/null 2>&1 || true
  say "6/6 SecuRAX itself, as that user"
  _me="$(mktemp /tmp/securax-install.XXXXXX.sh)"; cp "${SIGNED:-${BASH_SOURCE[0]:-$0}}" "$_me"; chmod 755 "$_me"
  _args=(); [ "$MODE" = stable ] && _args+=(--stable); [ -n "$WANT" ] && _args+=(--version "$WANT")
  if [ -n "$RESTORE" ]; then _r="/home/securax/$(basename "$RESTORE")"; run install -o securax -m 600 "$RESTORE" "$_r"; _args+=(--restore "$_r"); fi
  if [ "$MODE" = copy ]; then _c="/home/securax/$(basename "$ARCHIVE")"; run install -o securax -m 600 "$ARCHIVE" "$_c"; _args+=(--from-copy "$_c"); fi
  if [ -n "$KEYFILE" ]; then _k="/home/securax/$(basename "$KEYFILE")"; run install -o securax -m 600 "$KEYFILE" "$_k"; _args+=(--keyfile "$_k"); fi
  if [ "$DRY" = 1 ]; then echo "  [would run] as securax: bash install.sh ${_args[*]:-}, then ./securax up, then ./securax online setup${VERIFIED_ARC:+ (release already verified: $VERIFIED_ARC)}${SIGNED:+ (release already verified: $SIGNED)}"; rm -f "$_me"; exit 0; fi
  [ -e /home/securax/securax ] || sudo -iu securax env SECURAX_REPO="$REPO" SECURAX_PARENT_VERIFIED="$([ -n "$SIGNED" ] && echo 1 || echo 0)" SECURAX_VERIFIED_ARCHIVE="$VERIFIED_ARC" bash "$_me" ${_args[@]+"${_args[@]}"}
  rm -f "$_me" ${_c:+"$_c"}
  # This machine does nothing else, so SecuRAX may use what a laptop has to keep for its owner (./securax autosize; doc 86).
  if [ -d /home/securax/securax/local/compose ]; then
    _env="/home/securax/securax/local/compose/.env"; [ -f "$_env" ] || install -o securax -m 600 /home/securax/securax/local/compose/.env.example "$_env"
    grep -q '^SECURAX_DEDICATED=' "$_env" || printf 'SECURAX_DEDICATED=1\n' >> "$_env"
  fi
  # A small cloud server (under 2500 MB, e.g. the free tier) runs SEED mode: only the AI gateway, its router, the home
  # screen and estate-sync, so this node keeps the data synced with almost no RAM (doc 86). Written to .env so it stays.
  _mem_mb="$(( $(awk '/^MemTotal:/{print $2}' /proc/meminfo 2>/dev/null || echo 0) / 1024 ))"
  if [ "${_mem_mb:-0}" -gt 0 ] && [ "$_mem_mb" -lt 2500 ]; then
    _env="/home/securax/securax/local/compose/.env"
    [ -f "$_env" ] || cp /home/securax/securax/local/compose/.env.example "$_env"
    if grep -q '^SECURAX_SEED=' "$_env" 2>/dev/null; then
      sed -i 's/^SECURAX_SEED=.*/SECURAX_SEED=1/' "$_env"
    else
      printf 'SECURAX_SEED=1\n' >> "$_env"
    fi
    chown securax "$_env" 2>/dev/null || true
    say "  ✔ ${_mem_mb} MB → SEED mode on (only the gateway, router, home screen and estate-sync start)"
  fi
  [ -n "$RESTORE" ] || sudo -iu securax env SECURAX_NO_OPEN=1 bash -lc 'cd ~/securax && ./securax up' || die "The estate did not start. Run:  sudo -iu securax  then  cd ~/securax && ./securax doctor"
  # the schedules (nightly backup, code mirror, clean-ups, alerts) run from cron, as the securax user
  sudo -iu securax bash -lc 'cd ~/securax && ./securax routines install' >/dev/null 2>&1 && say "  ✔ schedules on (./securax routines list)" \
    || say "  ⚠ schedules not on yet: sudo -iu securax  then  cd ~/securax && ./securax routines install"
  say ""
  say "✔ The server is ready and SecuRAX is running (it starts again by itself after a reboot)."
  # A server's disk is copied by the provider's snapshots, and every backup holds .env with all your keys: lock the backups before
  # anything else (doc 87). It shows the key once, waits until you saved it in your password manager, then proves a backup opens.
  say "Next, about 1 minute: lock the backups (they hold every key this server uses)."
  if [ -t 0 ]; then sudo -iu securax bash -lc 'cd ~/securax && ./securax protect' || say "  ⚠ backups are not locked yet: sudo -iu securax  then  cd ~/securax && ./securax protect"
  else say "  sudo -iu securax   then   cd ~/securax && ./securax protect"; fi
  say "Last step, about 5 minutes: put it on your own addresses, behind your sign-in."
  if [ -t 0 ]; then sudo -iu securax bash -lc 'cd ~/securax && ./securax online setup' || true
  else say "  sudo -iu securax   then   cd ~/securax && ./securax online setup"; fi
  exit 0
fi

# 1) The machine
OS="$(uname -s)"; WSL=""
grep -qi microsoft /proc/version 2>/dev/null && WSL=" (WSL)"
case "$OS" in Linux|Darwin) ;; *) die "This installer is for Linux, macOS or WSL. On Windows, run install.ps1 in PowerShell: it sets up WSL first." ;; esac
say "SecuRAX installer · $OS$WSL · into $DIR"
if [ -n "$RESTORE" ]; then              # check the backup BEFORE anything is installed, so a typo costs nothing
  [ -f "$RESTORE" ] || die "Backup not found: $RESTORE"
  RESTORE="$(cd "$(dirname "$RESTORE")" && pwd)/$(basename "$RESTORE")"
  case "$RESTORE" in *.gpg) [ -n "$KEYFILE" ] && [ -f "$KEYFILE" ] || die "That backup is encrypted: add --keyfile PATH (the key file it was made with)." ;;
    *) tar tzf "$RESTORE" >/dev/null 2>&1 || die "Not a readable backup: $RESTORE" ;; esac
fi
[ -e "$DIR" ] && die "$DIR already exists. To update it:  cd \"$DIR\" && ./securax update    (or pick another folder: --dir PATH)"
need(){ command -v "$1" >/dev/null 2>&1; }
need python3 || die "Python 3.10 or newer is needed. Linux: sudo apt install python3   macOS: xcode-select --install"
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || die "Python 3.10 or newer is needed (found $(python3 -V 2>&1))."
[ "$MODE" = offline ] || need git || die "git is needed. Linux: sudo apt install git   macOS: xcode-select --install"
need docker || say "  ⚠ Docker is not installed yet. The CLI and the Life OS work without it; the full estate needs it (doc 75 says how)."

# 2) The code
verify_default
case "$MODE" in
  rolling)
    git clone --quiet "https://github.com/$REPO.git" "$DIR" \
      || die "Could not download the code from github.com/$REPO (git's own message is above). Check the network and the name, then run this again." ;;
  stable)
    if [ -z "$WANT" ]; then
      newest_release
      [ -n "$WANT" ] || die "Could not find the newest release (no network, or no release yet). Try the rolling channel:  bash install.sh"
    fi
    _arc="securax-${WANT#v}.tar.gz"
    if [ -n "${SECURAX_VERIFIED_ARCHIVE:-}" ]; then     # --server: root checked signature and checksum before handing over
      _file="$SECURAX_VERIFIED_ARCHIVE"
      [ -f "$_file" ] || die "The verified release file is missing, so nothing was run. Run the installer again."
    else
      fetch_signed "$_arc"; _file="$_tmp/$_arc"
    fi
    git clone --quiet --branch "$WANT" "https://github.com/$REPO.git" "$DIR" \
      || die "Could not download the release $WANT from github.com/$REPO (git's own message is above). Check the network and the tag, then run this again."
    # the clone keeps history for ./securax update; it must be the very commit inside the signed archive
    if [ "$(gzip -dc "$_file" | git get-tar-commit-id 2>/dev/null || true)" != "$(git -C "$DIR" rev-parse HEAD)" ]; then
      drop_dir "$DIR"; die "The tag $WANT is not the code the release signed, so it was removed. Do not use it; report it on the project's Security page."
    fi ;;
  copy)
    git clone --quiet --branch main "$ARCHIVE" "$DIR" || die "The copy of the code did not open: $ARCHIVE"
    git -C "$DIR" remote set-url origin "https://github.com/$REPO.git" ;;      # updates come from there again once it answers
  offline)
    [ -f "$ARCHIVE" ] || die "Not found: $ARCHIVE"
    SUMS="$(dirname "$ARCHIVE")/SHA256SUMS"
    [ -f "$SUMS" ] || die "SHA256SUMS must sit next to $ARCHIVE (download both from the same release)."
    if [ -f "$(dirname "$ARCHIVE")/SHA256SUMS.sigstore.json" ]; then check_signature "$SUMS"
    else say "  ⚠ no SHA256SUMS.sigstore.json next to it: only the checksum is checked, not who published it"; fi
    check_sum "$ARCHIVE"
    mkdir -p "$DIR" && tar -xzf "$ARCHIVE" -C "$DIR" --strip-components=1
    say "  (an offline copy has no git history, so ./securax update cannot pull: install a newer archive the same way)" ;;
esac
chmod +x "$DIR/securax"
INSTALLER="$DIR/install.sh"          # what runs as root below; a signed install keeps the verified copy for it
if [ -n "$SIGNED" ]; then INSTALLER="$DIR/.git/signed-install.sh"; cp "$SIGNED" "$INSTALLER"; fi
say "  ✔ code in $DIR ($(case "$MODE" in rolling) echo "rolling: main" ;; copy) echo "your own copy" ;; *) echo "release ${WANT:-from archive}" ;; esac))"

# 3) The shortcut, so `securax` works from any folder
"$DIR/securax" shortcut >/dev/null 2>&1 && say "  ✔ shortcut: type  securax <command>  from any folder (open a new terminal first)" || true

if [ -n "$RESTORE" ]; then
  if need docker && docker info >/dev/null 2>&1; then
    say "Restoring your data from $(basename "$RESTORE") (it checks every file first, then starts the estate)…"
    exec "$DIR/securax" restore "$RESTORE" ${KEYFILE:+--keyfile "$KEYFILE"}
  fi
  say "  ⚠ Docker is not running, so your data cannot be restored yet. Start Docker, then run:"
  say "    cd \"$DIR\" && ./securax restore \"$RESTORE\"${KEYFILE:+ --keyfile \"$KEYFILE\"}"
  exit 0
fi
# 4) Finish the job, so ONE command ends with a running estate (owner, 2026-11-11: setup was still tedious).
#    Docker when missing (asked once; --yes skips the question), HTTPS on (a fresh install has no data to move), start, open.
_next(){ say ""; say "Next, one command:"; say "  cd \"$DIR\" && ./securax up"; say "It starts the estate, opens the Command Center and tells you what is left to set up (./securax finish)."; }
if [ "$NOSTART" = 1 ] || [ "$MODE" = offline ]; then _next; exit 0; fi
if ! { need docker && docker compose version >/dev/null 2>&1; }; then
  . /etc/os-release 2>/dev/null || true
  if [ "$OS" = Linux ] && need apt-get && case "${ID:-}" in ubuntu|debian) true ;; *) false ;; esac; then
    _go="$YES"
    if [ "$_go" != 1 ] && [ -t 0 ] && [ -r /dev/tty ]; then
      printf "Docker Engine runs the estate and is not installed. Install it now from Docker's own repository (asks for your password once)? [Y/n] "
      read -r _a < /dev/tty || _a=n; case "${_a:-y}" in [Yy]*) _go=1 ;; esac
    fi
    if [ "$_go" = 1 ]; then sudo SECURAX_REPO="$REPO" bash "$INSTALLER" --docker || die "Docker did not install; the messages above say why. Then run:  cd \"$DIR\" && ./securax up"
    else say "  Docker is needed for the full estate. When ready:  sudo bash \"$INSTALLER\" --docker   then  securax up"; _next; exit 0; fi
  else
    say "  ⚠ Install Docker for this system (macOS: Docker Desktop or colima), then run:  cd \"$DIR\" && ./securax up"; exit 0
  fi
fi
# a group added a moment ago is not active in this shell yet: run the first start through it
_dk(){ if docker info >/dev/null 2>&1; then "$@"; elif need sg; then sg docker -c "$(printf '%q ' "$@")"; else "$@"; fi; }
_dk docker info >/dev/null 2>&1 || { sudo service docker start >/dev/null 2>&1 || true; }
say "Turning on HTTPS (a fresh install has no data to move), then starting the estate…"
"$DIR/securax" tls on >/dev/null 2>&1 && say "  ✔ HTTPS on" || say "  ⚠ HTTPS was not turned on; the estate starts on plain http (./securax tls on later)"
"$DIR/securax" tls trust --apply >/dev/null 2>&1 || true
_dk "$DIR/securax" up || { say "The estate did not start. Ask it why:  cd \"$DIR\" && ./securax why"; exit 1; }
"$DIR/securax" open 2>/dev/null || true
say ""
say "✔ Done. Your Command Center is open. Everything optional (free AI keys, phones, backups) is one step at a time:  securax finish"
