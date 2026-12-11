"""Funzioni comuni della pipeline cartografica.

Proiezione: equirettangolare locale centrata su Parigi, in metri, con il nord in alto
(y cresce verso sud, come in SVG). La stessa formula è in site/js/atlas.js.
A scala urbana la differenza rispetto a una proiezione conforme resta sotto lo 0,1%.
"""
from __future__ import annotations

import sqlite3
import struct
from functools import lru_cache
from pathlib import Path

import shapely
from pyproj import CRS, Transformer
from shapely import wkb
from shapely.ops import transform as shp_transform

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "geo" / "raw"
ALPAGE = RAW / "alpage" / "x"
OSM = RAW / "osm"
SITE = ROOT / "site"

R = 6378137.0
DEG = 3.141592653589793 / 180


class Proj:
    """lon/lat <-> metri, centrata su (lon0, lat0)."""

    def __init__(self, lon0: float, lat0: float):
        import math

        self.lon0, self.lat0 = lon0, lat0
        self.kx = R * DEG * math.cos(lat0 * DEG)
        self.ky = R * DEG

    def fwd(self, lon, lat):
        return (lon - self.lon0) * self.kx, -(lat - self.lat0) * self.ky

    def inv(self, x, y):
        return self.lon0 + x / self.kx, self.lat0 - y / self.ky

    def geom(self, g):
        # vettoriale: shapely passa un array (N, 2) di lon/lat
        def f(c):
            out = c.copy()
            out[:, 0] = (c[:, 0] - self.lon0) * self.kx
            out[:, 1] = -(c[:, 1] - self.lat0) * self.ky
            return out
        return shapely.transform(g, f)


PARIS = Proj(2.3522, 48.8566)
BERLIN = Proj(13.4050, 52.5200)
VIENNA = Proj(16.3725, 48.2083)


@lru_cache(maxsize=None)
def _to_wgs84(definition: str) -> Transformer:
    return Transformer.from_crs(CRS.from_user_input(definition), CRS.from_epsg(4326), always_xy=True)


def _srs_definition(con, srs_id: int) -> str:
    org, code, wkt = con.execute(
        "select organization, organization_coordsys_id, definition from gpkg_spatial_ref_sys where srs_id=?",
        (srs_id,),
    ).fetchone()
    if org and org.upper() == "EPSG" and code and code > 0 and code < 100000:
        return f"EPSG:{code}"
    return wkt


def gpkg_layers(path: Path):
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    rows = con.execute(
        "select c.table_name, g.column_name, g.srs_id from gpkg_contents c "
        "join gpkg_geometry_columns g on g.table_name=c.table_name"
    ).fetchall()
    con.close()
    return rows


def _gpkg_blob_to_geom(blob: bytes):
    # GeoPackage binary: 'GP', version, flags, srs_id, envelope, then WKB
    flags = blob[3]
    env = (flags >> 1) & 0b111
    env_len = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}[env]
    return wkb.loads(blob[8 + env_len:])


def read_gpkg(path: Path, table: str | None = None, to_wgs84: bool = True):
    """Restituisce [(proprietà, geometria shapely)]; geometrie in lon/lat se to_wgs84."""
    layers = gpkg_layers(path)
    if table is None:
        table, gcol, srs = layers[0]
    else:
        table, gcol, srs = next(l for l in layers if l[0] == table)
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    cur = con.execute(f'select * from "{table}"')
    cols = [d[0] for d in cur.description]
    out = []
    tr = None
    if to_wgs84 and srs not in (4326, 0, -1):
        tr = _to_wgs84(_srs_definition(con, srs)).transform
    for row in cur:
        props = dict(zip(cols, row))
        blob = props.pop(gcol)
        if blob is None:
            continue
        g = _gpkg_blob_to_geom(blob)
        if g.is_empty:
            continue
        if tr:
            g = shp_transform(tr, g)
        out.append((props, g))
    con.close()
    return out, srs


def svg_path(geom, nd: int = 0) -> str:
    """Geometria proiettata -> attributo d di un path SVG (coordinate arrotondate)."""
    parts: list[str] = []

    def ring(coords, close):
        pts = []
        last = None
        for x, y in coords:
            p = (round(x, nd), round(y, nd))
            if p != last:
                pts.append(p)
                last = p
        if len(pts) < 2:
            return
        f = (lambda v: str(int(v))) if nd == 0 else (lambda v: f"{v:.{nd}f}".rstrip("0").rstrip("."))
        # "l" una volta sola, poi coppie relative; nessuno spazio davanti ai numeri negativi
        toks = [f(pts[0][0]), f(pts[0][1])]
        px, py = pts[0]
        rel = []
        for x, y in pts[1:]:
            rel += [f(x - px), f(y - py)]
            px, py = x, y
        def join(ts):
            o = ts[0]
            for t in ts[1:]:
                o += t if t.startswith("-") else " " + t
            return o
        parts.append("M" + join(toks) + "l" + join(rel) + ("z" if close else ""))

    def walk(g):
        t = g.geom_type
        if t == "Polygon":
            ring(g.exterior.coords, True)
            for i in g.interiors:
                ring(i.coords, True)
        elif t == "LineString" or t == "LinearRing":
            ring(g.coords, False)
        elif t.startswith("Multi") or t == "GeometryCollection":
            for s in g.geoms:
                walk(s)

    walk(geom)
    return "".join(parts)


def clip(geom, box):
    """box = (minx, miny, maxx, maxy) in metri."""
    return shapely.clip_by_rect(geom, *box)
