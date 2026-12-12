"""Aiuto per scrivere le tavole: trova coordinate reali nei dati.

    pave where name "Hôtel de Ville"            # luoghi OSM con quel nome (regex)
    pave where street "Saint-Antoine" --era 1791  # vie (1791 | 1830 | osm)
    pave where x "Saint.Honoré" "Echelle" --era 1791   # incrocio tra due vie (regex sui nomi dei dati)
    pave where near 2.3325 48.8625 --era 1791     # vie entro 60 m da un punto
    pave where bar "^rue Saint Denis$" 0.2 0.5 0.8 --era 1830 --box 2.34,48.85,2.36,48.87
                                   # barricate: punti lungo la via (frazioni) con l'angolo di traverso, [lon,lat,angolo]

Le coordinate sono stampate come [lon, lat] con 5 decimali (circa 1 m).
"""

from __future__ import annotations

import argparse
import json
import math
import re
from typing import Any

import numpy as np
import shapely
from shapely.geometry import shape
from shapely.ops import linemerge, nearest_points, unary_union

from pave.geo.build import geoms, norm
from pave.geo.gpkg import read_gpkg
from pave.geo.proj import CITIES
from pave.geo.types import Named
from pave.paths import ALPAGE, OSM


def streets(era: str, city: str = "paris") -> list[Named]:
    """Vie con nome e geometria in lon/lat: 1791 (ALPAGE), 1830 (Vasserot) oppure OSM."""
    if era == "1791":
        feats, _ = read_gpkg(ALPAGE / "Rues_1791.gpkg")
        return [
            (norm(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie"))), g) for p, g in feats
        ]
    if era == "1830":
        feats, _ = read_gpkg(ALPAGE / "Vasserot_1_Voies.gpkg")
        return [(str(p.get("NOM_ENTIER") or p.get("NOM") or ""), g) for p, g in feats]
    out = []
    with (OSM / f"{city}_highways.geojsonl").open() as f:
        for line in f:
            o = json.loads(line)
            if o["properties"]["name"]:
                out.append((o["properties"]["name"], shape(o["geometry"])))
    return out


def fmt(x: float, y: float) -> str:
    return f"[{x:.5f},{y:.5f}]"


def cmd_name(queries: list[str], city: str) -> None:
    with (OSM / f"{city}_named.geojsonl").open() as f:
        rows: list[dict[str, Any]] = [json.loads(line) for line in f]
    for q in queries:
        rx = re.compile(q, re.I)
        hits = sorted((o for o in rows if rx.search(o["properties"]["name"])), key=lambda o: -o["properties"]["area"])
        print("##", q)
        for o in hits[:3]:
            x, y = o["geometry"]["coordinates"]
            pr = o["properties"]
            print("  ", fmt(x, y), pr["kind"], "|", pr["name"], "| area", pr["area"])


def cmd_street(pattern: str, era: str, city: str) -> None:
    rx = re.compile(pattern, re.I)
    byname: dict[str, list[Any]] = {}
    for n, g in streets(era, city):
        if rx.search(n):
            byname.setdefault(n, []).append(g)
    for n, gs in byname.items():
        u = unary_union(gs)
        for p in geoms(linemerge(u) if u.geom_type == "MultiLineString" else u):
            c = list(p.coords)
            mid = p.interpolate(0.5, normalized=True).coords[0]
            length = round(shapely.length(CITIES[city].geom(p)))
            print(f"{n}: {fmt(*c[0])} -> {fmt(*c[-1])}  mid {fmt(*mid)}  ~{length} m")


def cmd_cross(p1: str, p2: str, era: str, city: str) -> None:
    r1, r2 = re.compile(p1, re.I), re.compile(p2, re.I)
    s = streets(era, city)
    a = unary_union([g for n, g in s if r1.search(n)])
    b = unary_union([g for n, g in s if r2.search(n)])
    for name, g in ((p1, a), (p2, b)):
        if g.is_empty:
            print(f"via non trovata: {name}")
            return
    inter = a.intersection(b)
    if inter.is_empty:  # vie che non si toccano per pochi metri
        pa, pb = nearest_points(a, b)
        d = shapely.distance(CITIES[city].geom(pa), CITIES[city].geom(pb))
        print(f"nessun incrocio; punti più vicini {fmt(pa.x, pa.y)} {fmt(pb.x, pb.y)} a {d:.0f} m")
        return
    for p in geoms(inter):
        c = p.centroid
        print(fmt(c.x, c.y))


def cmd_barricades(pattern: str, fractions: list[float], era: str, city: str, box: str | None) -> None:
    """Punti lungo la via alle frazioni date, con l'angolo di traverso (coordinate SVG, y verso sud)."""
    rx = re.compile(pattern, re.I)
    u = unary_union([g for n, g in streets(era, city) if rx.search(n)])
    if box:
        u = shapely.clip_by_rect(u, *[float(v) for v in box.split(",")])
    proj = CITIES[city]
    um = proj.geom(u)
    # nei dati storici i tratti spesso non si toccano: si ordinano tutti i vertici lungo l'asse principale
    xy = np.array([c for p in geoms(um) for c in p.coords])
    ctr = xy.mean(0)
    _, _, vt = np.linalg.svd(xy - ctr)
    axis = shapely.LineString(xy[np.argsort((xy - ctr) @ vt[0])]).simplify(6)
    out = []
    for t in fractions:
        p0 = axis.interpolate(max(0, t - 0.02), normalized=True)
        p1 = axis.interpolate(min(1, t + 0.02), normalized=True)
        ang = math.degrees(math.atan2(p1.y - p0.y, p1.x - p0.x)) + 90
        ang = (ang + 90) % 180 - 90
        q = proj.inv(*axis.interpolate(t, normalized=True).coords[0])
        out.append(f"[{q[0]:.5f},{q[1]:.5f},{round(ang)}]")
    print(",".join(out), f"  # {round(axis.length)} m")


def cmd_near(x: float, y: float, radius: float, era: str, city: str) -> None:
    proj = CITIES[city]
    pt = proj.geom(shapely.Point(x, y))
    seen = set()
    for n, g in streets(era, city):
        d = shapely.distance(proj.geom(g), pt)
        if d <= radius and n not in seen:
            seen.add(n)
            print(f"{d:5.0f} m  {n}")


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave where")
    ap.add_argument("cmd", choices=["name", "street", "x", "near", "bar"])
    ap.add_argument("args", nargs="*")
    ap.add_argument("--era", default="osm")
    ap.add_argument("--city", default="paris")
    ap.add_argument("--box", default=None, help="ovest,sud,est,nord: considera solo questo riquadro")
    a = ap.parse_args(argv)
    if a.cmd == "name":
        cmd_name(a.args, a.city)
    elif a.cmd == "street":
        cmd_street(a.args[0], a.era, a.city)
    elif a.cmd == "x":
        cmd_cross(a.args[0], a.args[1], a.era, a.city)
    elif a.cmd == "bar":
        cmd_barricades(a.args[0], [float(t) for t in a.args[1:]], a.era, a.city, a.box)
    elif a.cmd == "near":
        radius = float(a.args[2]) if len(a.args) > 2 else 60
        cmd_near(float(a.args[0]), float(a.args[1]), radius, a.era, a.city)


if __name__ == "__main__":
    main()
