#!/usr/bin/env bash
# Check Kubernetes manifests against their schemas, and try again when only a schema's DOWNLOAD failed.
#   lifecycle/kube_check.sh FILE_OR_FOLDER...      or      helm template ... | lifecycle/kube_check.sh
# A manifest that is wrong fails at once. A download that never works still fails: nothing unchecked is ever called checked.
# Schemas already fetched are kept (KUBE_SCHEMAS), so a second try asks only for what is missing.
set -uo pipefail
keep="${KUBE_SCHEMAS:-${RUNNER_TEMP:-${TMPDIR:-/tmp}}/kube-schemas}"
tries="${KUBE_TRIES:-5}" pause="${KUBE_PAUSE:-4}"
mkdir -p "$keep"
seen="$(mktemp)" input="$(mktemp)"
trap 'rm -f "$seen" "$input"' EXIT
[ $# -gt 0 ] || cat > "$input"
for ((n = 1; n <= tries; n++)); do
  if [ $# -gt 0 ]; then
    kubeconform -strict -summary -ignore-missing-schemas -cache "$keep" "$@" > "$seen" 2>&1; code=$?
  else
    kubeconform -strict -summary -ignore-missing-schemas -cache "$keep" < "$input" > "$seen" 2>&1; code=$?
  fi
  cat "$seen"
  [ "$code" -eq 0 ] && exit 0
  # try again only if every problem is a download, and the summary says that nothing is invalid
  problems="$(grep -vE '^Summary:|^[[:space:]]*$' "$seen" | grep -vc 'failed downloading schema')"
  if [ "$problems" -ne 0 ] || ! grep -q 'failed downloading schema' "$seen" || ! grep -qE 'Invalid: 0(,|$)' "$seen"; then exit "$code"; fi
  [ "$n" -lt "$tries" ] || break
  echo "A schema could not be downloaded (try $n of $tries). Trying again in $((pause * n)) seconds."
  sleep $((pause * n))
done
echo "The schemas could not be downloaded after $tries tries, so these manifests are NOT checked. The manifests are not known to be wrong: run this job again later."
exit "$code"
