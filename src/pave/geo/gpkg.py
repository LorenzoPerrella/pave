"""Lettura dei GeoPackage (ALPAGE) senza GDAL: sqlite3 + WKB di shapely + pyproj."""

from __future__ import annotations

import sqlite3
from functools import cache
from pathlib import Path

from pyproj import CRS, Transformer
from shapely import wkb
from shapely.ops import transform as shp_transform

from pave.geo.types import Feature, Geom

# lunghezza dell'envelope nell'intestazione binaria GeoPackage, per codice
ENVELOPE_BYTES = {0: 0, 1: 32, 2: 48, 3: 48, 4: 64}


@cache
def _to_wgs84(definition: str) -> Transformer:
    return Transformer.from_crs(CRS.from_user_input(definition), CRS.from_epsg(4326), always_xy=True)


def _srs_definition(con: sqlite3.Connection, srs_id: int) -> str:
    org, code, wkt = con.execute(
        "select organization, organization_coordsys_id, definition from gpkg_spatial_ref_sys where srs_id=?",
        (srs_id,),
    ).fetchone()
    if org and str(org).upper() == "EPSG" and code and 0 < int(code) < 100000:
        return f"EPSG:{code}"
    return str(wkt)


def gpkg_layers(path: Path) -> list[tuple[str, str, int]]:
    """[(tabella, colonna della geometria, srs_id)] di un GeoPackage."""
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    try:
        rows = con.execute(
            "select c.table_name, g.column_name, g.srs_id from gpkg_contents c "
            "join gpkg_geometry_columns g on g.table_name=c.table_name"
        ).fetchall()
    finally:
        con.close()
    return [(str(t), str(c), int(s)) for t, c, s in rows]


def _blob_to_geom(blob: bytes) -> Geom:
    """GeoPackage binary: 'GP', versione, flag, srs_id, envelope, poi WKB."""
    flags = blob[3]
    env = (flags >> 1) & 0b111
    return wkb.loads(blob[8 + ENVELOPE_BYTES[env] :])


def read_gpkg(path: Path, table: str | None = None, to_wgs84: bool = True) -> tuple[list[Feature], int]:
    """[(proprietà, geometria shapely)] e srs_id; geometrie in lon/lat se to_wgs84."""
    layers = gpkg_layers(path)
    name, gcol, srs = layers[0] if table is None else next(row for row in layers if row[0] == table)
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    out: list[Feature] = []
    try:
        cur = con.execute(f'select * from "{name}"')
        cols = [d[0] for d in cur.description]
        tr = _to_wgs84(_srs_definition(con, srs)).transform if to_wgs84 and srs not in (4326, 0, -1) else None
        for row in cur:
            props = dict(zip(cols, row, strict=True))
            blob = props.pop(gcol)
            if blob is None:
                continue
            g = _blob_to_geom(blob)
            if g.is_empty:
                continue
            if tr is not None:
                g = shp_transform(tr, g)
            out.append((props, g))
    finally:
        con.close()
    return out, srs
