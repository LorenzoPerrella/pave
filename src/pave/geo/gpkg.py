"""Lettura dei GeoPackage (ALPAGE) senza GDAL: sqlite3 + WKB di shapely + pyproj."""
from __future__ import annotations

import sqlite3
from functools import lru_cache
from pathlib import Path

from pyproj import CRS, Transformer
from shapely import wkb
from shapely.ops import transform as shp_transform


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
