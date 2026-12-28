#!/usr/bin/env bash
# The natural person on the figure's skeleton, about ten seconds:  WORK=where build.sh worked  bash person.sh ASSETS_DIR OUT.glb
# PY = a python with bpy (its MPFB add-on installed under BLENDER_USER_RESOURCES), numpy, scipy and Pillow. ASSETS_DIR = MakeHuman's CC0 system assets, unpacked
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; PY="${PY:-python3}"; tmp="${WORK:?the folder build.sh worked in}"; export PYTHONPATH="$here"
"$PY" "$here/person.py" "$1" "$tmp/person.npz" > "$tmp/person.log" 2>&1 || { tail -5 "$tmp/person.log"; exit 1; }
"$PY" "$here/natural.py" "$tmp/person.npz" "$tmp/skin.npz" "$tmp"/ao[0-3].npy "$tmp/man.npz"
"$PY" "$here/wear.py" "$tmp/man.npz" "$1" "$2"
