# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2", "pyproj>=3"]
# ///
"""Aiuto per scrivere le tavole: trova coordinate reali nei dati.

    uv run tools/where.py name "Hôtel de Ville"            # luoghi OSM con quel nome (regex)
    uv run tools/where.py street "Saint-Antoine" --era 1791  # vie (1791 | 1830 | osm)
    uv run tools/where.py x "Saint-Honoré" "Échelle" --era 1791   # incrocio tra due vie
    uv run tools/where.py near 2.3325 48.8625 --era 1791     # vie entro 60 m da un punto

Le coordinate sono stampate come [lon, lat] con 5 decimali (circa 1 m).
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import shapely  # noqa: E402
from shapely.geometry import shape  # noqa: E402
from shapely.ops import linemerge, unary_union  # noqa: E402

from geo_common import ALPAGE, OSM, PARIS, read_gpkg  # noqa: E402


def streets(era: str, city: str = "paris"):
    if era == "1791":
        feats, _ = read_gpkg(ALPAGE / "Rues_1791.gpkg")
        return [(" ".join(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie")).replace("None", "").split()), g)
                for p, g in feats]
    if era == "1830":
        feats, _ = read_gpkg(ALPAGE / "Vasserot_1_Voies.gpkg")
        return [(str(p.get("NOM_ENTIER") or p.get("NOM") or ""), g) for p, g in feats]
    out = []
    with open(OSM / f"{city}_highways.geojsonl") as f:
        for line in f:
            o = json.loads(line)
            n = o["properties"]["name"]
            if n:
                out.append((n, shape(o["geometry"])))
    return out


def fmt(x, y):
    return f"[{x:.5f},{y:.5f}]"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd")
    ap.add_argument("args", nargs="*")
    ap.add_argument("--era", default="osm")
    ap.add_argument("--city", default="paris")
    a = ap.parse_args()
    if a.cmd == "name":
        with open(OSM / f"{a.city}_named.geojsonl") as f:
            rows = [json.loads(l) for l in f]
        for q in a.args:
            rx = re.compile(q, re.I)
            hits = [o for o in rows if rx.search(o["properties"]["name"])]
            hits.sort(key=lambda o: -o["properties"]["area"])
            print("##", q)
            for o in hits[:3]:
                x, y = o["geometry"]["coordinates"]
                print("  ", fmt(x, y), o["properties"]["kind"], "|", o["properties"]["name"], "| area", o["properties"]["area"])
    elif a.cmd == "street":
        rx = re.compile(a.args[0], re.I)
        S = [(n, g) for n, g in streets(a.era, a.city) if rx.search(n)]
        byname = {}
        for n, g in S:
            byname.setdefault(n, []).append(g)
        for n, gs in byname.items():
            u = unary_union(gs)
            m = linemerge(u) if u.geom_type == "MultiLineString" else u
            parts = getattr(m, "geoms", [m])
            for p in parts:
                c = list(p.coords)
                print(f"{n}: {fmt(*c[0])} -> {fmt(*c[-1])}  mid {fmt(*p.interpolate(0.5, normalized=True).coords[0])}  ~{round(shapely.length(PARIS.geom(p)))} m")
    elif a.cmd == "x":
        r1, r2 = re.compile(a.args[0], re.I), re.compile(a.args[1], re.I)
        S = streets(a.era, a.city)
        A = unary_union([g for n, g in S if r1.search(n)])
        B = unary_union([g for n, g in S if r2.search(n)])
        I = A.intersection(B)
        if I.is_empty:  # vie che non si toccano per pochi metri
            pa, pb = shapely.ops.nearest_points(A, B)
            d = shapely.distance(PARIS.geom(pa), PARIS.geom(pb))
            print(f"nessun incrocio; punti più vicini {fmt(pa.x, pa.y)} {fmt(pb.x, pb.y)} a {d:.0f} m")
        else:
            for p in getattr(I, "geoms", [I]):
                c = p.centroid
                print(fmt(c.x, c.y))
    elif a.cmd == "near":
        x, y = float(a.args[0]), float(a.args[1])
        r = float(a.args[2]) if len(a.args) > 2 else 60
        pt = PARIS.geom(shapely.Point(x, y))
        seen = set()
        for n, g in streets(a.era, a.city):
            d = shapely.distance(PARIS.geom(g), pt)
            if d <= r and n not in seen:
                seen.add(n)
                print(f"{d:5.0f} m  {n}")


if __name__ == "__main__":
    main()
