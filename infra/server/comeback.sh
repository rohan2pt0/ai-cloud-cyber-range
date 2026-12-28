#!/usr/bin/env bash
# Everything back on an empty server, with GitHub gone (doc 131). One file, one command, on a new Ubuntu machine:
#
#   sudo bash comeback.sh                 asks for your off-site store's four lines and two of your three emergency codes, then does the rest
#   sudo bash comeback.sh --from DIR      the newest backup, the locked vault and the sealed code are in a folder (a USB stick) instead
#
# What it does: opens your vault with the codes, takes the backup key out of it, opens SecuRAX's own code with that key, installs from it, and
# restores your data. The code is trusted because only your backup key could have sealed it. The codes and the key stay in memory (/run) and are
# removed at the end. Nothing is asked twice. The few Python files it needs travel inside it as plain text you can read, below the last line (governance/comeback_file.py).
set -euo pipefail
say(){ printf '%s\n' "$*"; }
die(){ printf '✗ %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || die "Run it as root:  sudo bash comeback.sh"
[ ! -e /home/securax/securax ] || die "SecuRAX is already on this machine. To put your data back on it:  sudo -iu securax  then  cd ~/securax && ./securax rebuild"
command -v apt-get >/dev/null || die "This needs a new Ubuntu or Debian machine."
FROM=""; [ "${1:-}" != --from ] || { FROM="$(readlink -f "${2:?--from needs a folder}")"; [ -d "$FROM" ] || die "No such folder: $2"; }
umask 077
W="$(mktemp -d /run/securax-comeback.XXXXXX)"; D="$(mktemp -d /var/tmp/securax-comeback.XXXXXX)"
trap 'rm -rf "$W" "$D"' EXIT
say "1/4 the few tools it needs"
export DEBIAN_FRONTEND=noninteractive
{ apt-get -o DPkg::Lock::Timeout=900 update -qq && apt-get -o DPkg::Lock::Timeout=900 install -y -qq ca-certificates git gnupg python3 python3-cryptography; } >/dev/null \
  || die "The machine could not fetch its tools. Check its internet connection, then run this again."
mkdir "$W/governance"; awk -v d="$W/" 'f&&/^#==> [a-z_\/0-9]+\.py$/{o=d $2; next} /^__FILES__$/{f=1} o{print > o}' "$0"; [ -s "$W/governance/rebuild.py" ] && python3 -m compileall -q "$W/governance" || die "This copy of comeback.sh is not whole. Fetch it again."
say "2/4 your vault, your backup and your code"
read_codes(){ local p; for p in "First emergency code: " "Second emergency code: "; do
  if [ -t 0 ]; then read -rsp "$p" _c; echo >&2; else read -r _c; fi; printf '%s\n' "$_c"; done; }
if [ -z "$FROM" ]; then
  L=(); for p in "Off-site endpoint: " "Bucket: " "Key id: " "Secret: "; do if [ -t 0 ]; then read -rsp "$p" _c; echo; else read -r _c; fi; L+=("$_c"); done
  { printf '%s\n' "${L[@]}" | python3 "$W/governance/offsite_r2.py" setup && python3 "$W/governance/offsite_r2.py" fetch "$D" && python3 "$W/governance/offsite_r2.py" code "$D"; } >"$W/said" 2>&1 \
    || die "The off-site store did not give the copies: $(tail -1 "$W/said")"
else cp "$FROM"/securax-*.tar.gz.gpg "$FROM/securax-vault.sealed" "$FROM"/*.bundle.gpg "$D/" || die "The folder needs three things: securax-….tar.gz.gpg, securax-vault.sealed and the code (….bundle.gpg)."; fi
read_codes > "$W/codes"
python3 "$W/governance/rebuild.py" --key-only "$D/securax-vault.sealed" "$W/key" < "$W/codes" || die "Nothing was changed on this machine."
C="$(ls "$D"/*.bundle.gpg | sort | tail -1)"; mkdir -m 700 "$W/gpg"
GNUPGHOME="$W/gpg" gpg --batch --quiet --no-tty --pinentry-mode loopback --passphrase-file "$W/key" -d -o "$D/code.bundle" "$C" 2>/dev/null || die "Your backup key does not open the code copy ($(basename "$C")). Nothing was changed."
git -c init.defaultBranch=main init -q "$W/v" && git -C "$W/v" bundle verify "$D/code.bundle" >/dev/null 2>&1 || die "The code copy is not whole. Nothing was changed."
git clone -q --branch main "$D/code.bundle" "$D/code" || die "The code copy did not open."
say "3/4 SecuRAX itself, from your own copy (this takes most of the time)"
bash "$D/code/install.sh" --server --from-copy "$D/code.bundle" < /dev/null || die "The install stopped; its last lines say why."
say "4/4 your data"
T=/home/securax/comeback; install -d -m 700 -o securax "$T"; for f in "$D"/securax-*.tar.gz.gpg "$D/securax-vault.sealed"; do install -m 600 -o securax "$f" "$T/"; done
sudo -iu securax bash -lc 'cd ~/securax && ./securax rebuild --from ~/comeback --yes' < "$W/codes" || die "Your code is back, your data is not yet. Safe to run again:  sudo -iu securax  then  cd ~/securax && ./securax rebuild --from ~/comeback"
rm -rf "$T"
say "✔ Everything is back, without GitHub. Two things only you can do: join it to your private network (sudo tailscale up), and, if you use your own front door, point its name at this machine and run  ./securax door open"
exit 0
__FILES__
