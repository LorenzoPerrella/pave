"""Estrae dagli estratti OSM (BBBike, file .osm.pbf in geo/raw/osm; per Milano un .osm di Overpass) gli strati
che servono alle tavole, in GeoJSON a una feature per riga (lon/lat).

    pave osm paris        # o berlin, vienna, milano, napoli, pietrogrado, barcellona, varsavia, dublino
    pave osm paris berlin # più città

Output in geo/raw/osm/<città>_<strato>.geojsonl:
  highways  vie con nome e classe
  water     specchi d'acqua (Senna, canali, laghi)
  green     parchi, giardini, cimiteri, boschi
  rail      ferrovie
  waterways canali e fiumi come linee (con tunnel), per i canali senza area come i Navigli; la linea di costa
            (ww = coastline, terra a sinistra), da cui si ricava il mare
  named     punti con nome (centroide), per trovare le coordinate dei luoghi
"""

from __future__ import annotations

import contextlib
import json
import sys
from typing import IO, Any

import osmium
import shapely
from shapely import wkb

from pave.geo.types import BBox, Geom
from pave.paths import OSM

BOX: dict[str, BBox] = {  # lon_min, lat_min, lon_max, lat_max
    "paris": (2.10, 48.70, 2.60, 48.96),
    "berlin": (13.25, 52.44, 13.55, 52.58),
    "vienna": (16.25, 48.14, 16.50, 48.27),
    "milano": (9.13, 45.43, 9.25, 45.505),
    "napoli": (14.195, 40.815, 14.30, 40.885),
    "pietrogrado": (30.255, 59.895, 30.42, 59.99),
    "barcellona": (2.095, 41.35, 2.225, 41.45),
    "varsavia": (20.90, 52.17, 21.10, 52.30),
    "dublino": (-6.34, 53.31, -6.20, 53.38),
}
PBF = {
    "paris": "Paris.osm.pbf",
    "berlin": "Berlin.osm.pbf",
    "vienna": "Wien.osm.pbf",
    "milano": "Milano.osm",
    "napoli": "Napoli.osm",
    "pietrogrado": "Pietrogrado.osm",
    "barcellona": "Barcellona.osm",
    "varsavia": "Varsavia.osm",
    "dublino": "Dublino.osm",
}
LAYERS = ("highways", "water", "green", "rail", "named", "waterways")

# fmt: off
HW = {"motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential",
      "living_street", "pedestrian", "motorway_link", "trunk_link", "primary_link",
      "secondary_link", "tertiary_link", "road", "service", "footway", "steps", "cycleway", "path"}
RAIL = {"rail", "light_rail", "subway", "narrow_gauge"}
GREEN_LEISURE = {"park", "garden"}
GREEN_LANDUSE = {"cemetery", "forest", "grass", "recreation_ground", "village_green"}
NAMED_KEYS = ("building", "amenity", "tourism", "historic", "place", "railway", "leisure",
              "public_transport", "man_made", "office", "government", "highway", "bridge")
# fmt: on


def _kind(tags: osmium.osm.TagList) -> str:
    for k in NAMED_KEYS:
        if k in tags:
            return f"{k}={tags[k]}"
    return ""


class Writer:
    """Un file geojsonl per strato."""

    def __init__(self, city: str) -> None:
        self.files: dict[str, IO[str]] = {}
        self.city = city

    def __enter__(self) -> Writer:
        self.stack = contextlib.ExitStack()
        for k in LAYERS:
            self.files[k] = self.stack.enter_context((OSM / f"{self.city}_{k}.geojsonl").open("w"))
        return self

    def __exit__(self, *exc: object) -> None:
        self.stack.close()

    def emit(self, layer: str, geom: Geom, props: dict[str, Any]) -> None:
        feature = {"type": "Feature", "properties": props, "geometry": shapely.geometry.mapping(geom)}
        self.files[layer].write(json.dumps(feature, ensure_ascii=False) + "\n")


def extract(city: str) -> None:
    box = BOX[city]

    def inbox(x: float, y: float) -> bool:
        return box[0] <= x <= box[2] and box[1] <= y <= box[3]

    # gli estratti di Overpass (.osm) danno le relazioni intere, anche dove escono dal riquadro: un'area grande come
    # la Neva ha il punto interno fuori, e si tiene ritagliata al riquadro invece di scartarla
    clip = shapely.box(*box) if PBF[city].endswith(".osm") else None
    wf = osmium.geom.WKBFactory()
    fp = (
        osmium.FileProcessor(str(OSM / PBF[city]))
        .with_locations()
        .with_areas()
        .with_filter(
            osmium.filter.KeyFilter(
                "highway", "waterway", "natural", "water", "leisure", "landuse", "railway", "name", "historic", "bridge"
            )
        )
    )
    n = 0
    with Writer(city) as out:
        for o in fp:
            n += 1
            t = o.tags
            try:
                if isinstance(o, osmium.osm.Area):
                    water = (
                        t.get("natural") == "water"
                        or t.get("waterway") in ("riverbank", "dock", "canal")
                        or "water" in t
                    )
                    green = (
                        t.get("leisure") in GREEN_LEISURE
                        or t.get("landuse") in GREEN_LANDUSE
                        or t.get("natural") == "wood"
                    )
                    if not (water or green or ("name" in t and any(k in t for k in NAMED_KEYS))):
                        continue
                    g = wkb.loads(wf.create_multipolygon(o), hex=True)
                    c = g.representative_point()
                    if not inbox(c.x, c.y):
                        if clip is None or not g.intersects(clip):
                            continue
                        g = g.intersection(clip)
                        c = g.representative_point()
                    if water:
                        out.emit(
                            "water", g, {"name": t.get("name", ""), "water": t.get("water", t.get("waterway", ""))}
                        )
                    if green:
                        kind = t.get("leisure") or t.get("landuse") or "wood"
                        out.emit("green", g, {"name": t.get("name", ""), "kind": kind})
                    if "name" in t and not water:
                        area = round(shapely.area(g) * 1e10)
                        out.emit("named", c, {"name": t["name"], "kind": _kind(t), "area": area})
                elif isinstance(o, osmium.osm.Way):
                    hw, rw, ww = t.get("highway"), t.get("railway"), t.get("waterway")
                    if t.get("natural") == "coastline" and len(o.nodes) >= 2:
                        g = wkb.loads(wf.create_linestring(o), hex=True)
                        if clip is not None and g.intersects(clip):
                            out.emit("waterways", g, {"name": "", "ww": "coastline", "tunnel": "", "width": ""})
                        continue
                    if len(o.nodes) < 2 or not (hw in HW or rw in RAIL or ww in ("canal", "river")):
                        continue
                    g = wkb.loads(wf.create_linestring(o), hex=True)
                    c = g.interpolate(0.5, normalized=True)
                    if not inbox(c.x, c.y):
                        continue
                    if ww in ("canal", "river"):
                        props = {k: t.get(k, "") for k in ("name", "tunnel", "width")}
                        out.emit("waterways", g, {"name": props.pop("name"), "ww": ww, **props})
                    if hw in HW:
                        props = {k: t.get(k, "") for k in ("name", "bridge", "tunnel", "oneway", "old_name", "lanes")}
                        out.emit("highways", g, {"name": props.pop("name"), "hw": hw, **props})
                    if rw:
                        props = {k: t.get(k, "") for k in ("service", "tunnel", "usage")}
                        out.emit("rail", g, {"rw": rw, **props})
                elif isinstance(o, osmium.osm.Node):
                    x, y = o.location.lon, o.location.lat
                    if "name" in t and any(k in t for k in NAMED_KEYS) and inbox(x, y):
                        out.emit("named", shapely.Point(x, y), {"name": t["name"], "kind": _kind(t), "area": 0})
            except Exception:  # geometrie OSM rotte: si saltano
                continue
    print(city, "oggetti letti:", n)


def main(argv: list[str] | None = None) -> None:
    argv = sys.argv[1:] if argv is None else argv
    for c in argv or ["paris"]:
        extract(c)


if __name__ == "__main__":
    main()
