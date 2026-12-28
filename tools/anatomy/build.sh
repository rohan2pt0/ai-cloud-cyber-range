#!/usr/bin/env bash
# The whole figure from the atlas, about a minute:  bash build.sh ATLAS_DIR HEAD.glb OUT.glb     PY = a python with bpy, numpy and scipy
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; PY="${PY:-python3}"; tmp="${WORK:-$(mktemp -d)}"; export PYTHONPATH="$here"
"$PY" "$here/pieces.py" "$1" "$2" "$tmp/pieces.npz" > "$tmp/pieces.log" 2>&1 || { tail -5 "$tmp/pieces.log"; exit 1; }
"$PY" "$here/skin.py" "$tmp/pieces.npz" "$tmp/skin.npz"
for k in 0 1 2 3; do "$PY" "$here/shade.py" "$tmp/skin.npz" $k 4 "$tmp/ao$k.npy" > /dev/null 2>&1 & done; wait
"$PY" "$here/pack.py" "$tmp/skin.npz" "$3" "$tmp"/ao[0-3].npy
