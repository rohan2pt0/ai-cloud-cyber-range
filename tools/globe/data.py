"""The living globe's own data, made once from open sources and then shipped, so the globe asks nobody where a village is.

    python3 tools/globe/data.py SOURCES guiding-map/wall

SOURCES holds: cities1000.txt and admin1CodesASCII.txt (GeoNames, CC BY 4.0), land-50m.json (Natural Earth through world-atlas, public domain),
earth-blue-marble.jpg and earth-night.jpg (NASA Earth Observatory, public domain). Coastlines only: no border is drawn, so no border is ever wrong.
"""
import json
import math
import pathlib
import struct
import sys
import unicodedata

from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))
from governance import private_names  # noqa: E402

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
QUIET = {"PK.06", "PK.07"}          # a place whose country is disputed is named without one


def plain(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower()


admin = {}
for line in (src / "admin1CodesASCII.txt").read_text("utf-8").splitlines():
    k, name, *_ = line.split("\t")
    admin[k] = name
rows, zones, areas = [], {}, {}
for line in (src / "cities1000.txt").read_text("utf-8").splitlines():
    f = line.split("\t")
    if f[7] == "PPLX":              # a part of a town
        continue
    rows.append((int(f[14]), f[1], f[2], f[8], f[8] + "." + f[10], float(f[4]), float(f[5]), f[17]))
rows.sort(key=lambda r: -r[0])
listed = private_names.load()          # a village that happens to be spelt like a name on the private list is left out: the gate cannot tell them apart
rows = [r for r in rows if not private_names.hits(f"{r[1]} | {r[2]}", listed)]

(out / "places").mkdir(parents=True, exist_ok=True)
shard = {}
for pop, name, asc, cc, adm, lat, lon, tz in rows:
    a = areas.setdefault(admin.get(adm, ""), len(areas))
    z = zones.setdefault(tz, len(zones))
    key = plain(asc)[:1]
    also = "" if plain(name) == plain(asc) else asc
    shard.setdefault(key if "a" <= key <= "z" else "0", []).append("\t".join([name, also, "" if adm in QUIET else cc, str(a), f"{lat:.2f}", f"{lon:.2f}", str(z)]))
for k, lines in shard.items():
    (out / "places" / f"{k}.txt").write_text("\n".join(lines) + "\n", "utf-8")
(out / "places" / "names.json").write_text(json.dumps({"areas": list(areas), "zones": list(zones)}, ensure_ascii=False, separators=(",", ":")), "utf-8")

lights = [r for r in rows if r[0] >= 5000]
(out / "lights.bin").write_bytes(b"".join(struct.pack("<hhBB", round(r[5] / 90 * 32767), round(r[6] / 180 * 32767), min(255, round((math.log10(r[0]) - 3.6) * 70)), 0) for r in lights))
(out / "cities.txt").write_text("\n".join(f"{r[1]}\t{r[5]:.2f}\t{r[6]:.2f}" for r in rows[:2400]) + "\n", "utf-8")

topo = json.loads((src / "land-50m.json").read_text("utf-8"))
sx, sy = topo["transform"]["scale"]
tx, ty = topo["transform"]["translate"]
buf, n = bytearray(), 0
for arc in topo["arcs"]:
    x = y = 0
    pts = []
    for dx, dy in arc:
        x, y = x + dx, y + dy
        pts.append((x * sx + tx, y * sy + ty))
    if len(pts) < 5 or all(abs(p[1]) > 84 for p in pts):
        continue
    buf += struct.pack("<H", len(pts)) + b"".join(struct.pack("<hh", round(la / 90 * 32767), round(max(-180, min(180, lo)) / 180 * 32767)) for lo, la in pts)
    n += len(pts)
(out / "coast.bin").write_bytes(bytes(buf))
Image.open(src / "earth-blue-marble.jpg").convert("RGB").save(out / "day.webp", quality=74, method=6)
Image.open(src / "earth-night.jpg").convert("RGB").save(out / "night.webp", quality=72, method=6)
print(len(rows), "places,", len(lights), "lights,", n, "points of coast")
