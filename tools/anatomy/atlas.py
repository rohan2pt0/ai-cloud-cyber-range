"""The atlas's own list of names, volumes and bounds, read from the head of every file:  python atlas.py FOLDER"""
import glob
import json
import os
import re
import sys

out = {}
for f in sorted(glob.glob(sys.argv[1] + "/isa_BP3D_4.0_obj_99/*.obj")):
    with open(f, errors="replace") as h:
        head = h.read(900)
    out[os.path.basename(f)[:-4]] = [(re.search(k + r"\s*:\s*(.*)", head) or [0, ""])[1].strip() for k in ("English name", r"Bounds\(mm\)", r"Volume\(cm3\)")]
json.dump(out, open(sys.argv[1] + "/table.json", "w"))
print(len(out), "elements")
