"""Hang the pieces on the joints once, and keep the result: weights, fibres, tendon and belly of every piece, both sides."""
import sys

import numpy as np
from rig import fasten, flesh, halves, joints, mirror_ok

D = np.load(sys.argv[1])
names = sorted({k[:-2] for k in D.files})
P = {n: (D[n + "/v"].astype(float), D[n + "/f"]) for n in names}
bones = {n[2:]: v for n, (v, _) in P.items() if n[0] == "b"}
J, say = joints(bones)
out = {}
for n in names:
    v, f = P[n]
    W = halves(fasten(n[0], n[2:], v, f, bones))
    belly, d = flesh(n[2:], v, f, W) if n[0] == "m" else (np.zeros(len(v)), np.zeros_like(v))
    ks = sorted(W)
    M = np.stack([W[k] for k in ks], 1)
    top = np.argsort(-M, 1)[:, :4]
    w = np.take_along_axis(M, top, 1)
    w[w < 0.02] = 0
    w /= w.sum(1, keepdims=True)
    if w.shape[1] < 4:
        pad = 4 - w.shape[1]
        w, top = np.c_[w, np.zeros((len(v), pad))], np.c_[top, np.zeros((len(v), pad), int)]
    out |= {n + "/v": v, n + "/f": f, n + "/w": w, n + "/s": np.array(ks)[top], n + "/belly": belly, n + "/dir": d, n + "/both": np.array(mirror_ok(n[2:]))}
out |= {"J/" + k: v for k, v in J.items()}
out["axes"] = np.array([say["knee axis"], say["elbow axis"]])
sc = bones["scapula"]
side = sc[sc[:, 0] < np.percentile(sc[:, 0], 12)]
out["marks"] = np.array([side[side[:, 1].argmax()], sc[sc[:, 0].argmax()], sc[sc[:, 2].argmin()]])      # acromial angle, root of the spine, inferior angle
np.savez_compressed(sys.argv[2], **out)
print("skinned", len(names), "pieces")
