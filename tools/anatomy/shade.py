"""The soft dark between muscles, once, in the rest pose (needs bpy's mathutils):  python shade.py skin.npz k n OUT.npy  (part k of n, so four can run side by side)"""
import sys

import bpy  # noqa: F401 (brings mathutils)
import numpy as np

K = np.load(sys.argv[1])
k, n = int(sys.argv[2]), int(sys.argv[3])
names = sorted({x[:-2] for x in K.files if x.endswith("/v")})
V, F, N, at = [], [], [], 0
for m in names:
    if m == "b:skull":
        continue
    v, f = K[m + "/v"], K[m + "/f"]
    for side in (1, -1) if bool(K[m + "/both"]) else (1,):
        V.append(v * [side, 1, 1]), F.append((f if side > 0 else f[:, ::-1]) + at)
        at += len(v)
V, F = np.vstack(V), np.vstack(F)
g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
A = np.zeros_like(V)
for i in range(3):
    np.add.at(A, F[:, i], g)
A /= np.maximum(np.linalg.norm(A, axis=1, keepdims=True), 1e-12)
import rig

own = []
at = 0
for m in names:
    if m == "b:skull":
        continue
    c = len(K[m + "/v"])
    own.append(np.arange(at, at + c))
    at += c * (2 if bool(K[m + "/both"]) else 1)
own = np.concatenate(own)[k::n]
from mathutils import Vector
from mathutils.bvhtree import BVHTree

np.save(sys.argv[4], np.c_[own, rig.shade_at(BVHTree.FromPolygons(V.tolist(), F.tolist()), V[own], A[own], Vector)])
