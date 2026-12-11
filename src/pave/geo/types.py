"""Tipi condivisi dalla pipeline cartografica.

shapely non ha annotazioni di tipo: le geometrie sono `Geom` (alias di Any), ma i nomi
dicono che cosa ci si aspetta.
"""

from __future__ import annotations

from typing import Any

type Geom = Any
"""Geometria shapely (Polygon, LineString, Multi*, GeometryCollection)."""

type Props = dict[str, Any]
"""Attributi di una feature (colonne del GeoPackage o proprietà GeoJSON)."""

type Feature = tuple[Props, Geom]
type Named = tuple[str, Geom]
"""Via con nome e geometria proiettata."""

type LonLat = tuple[float, float]
type XY = tuple[float, float]
type BBox = tuple[float, float, float, float]
"""(ovest, sud, est, nord) in gradi, oppure (minx, miny, maxx, maxy) in metri."""
