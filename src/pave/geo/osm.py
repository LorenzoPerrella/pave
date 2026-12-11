"""Estrae dagli estratti OSM (BBBike, file .osm.pbf in geo/raw/osm) gli strati che servono
alle tavole, in GeoJSON a una feature per riga (lon/lat).

    pave osm paris        # o berlin, vienna

Output in geo/raw/osm/<città>_<strato>.geojsonl:
  highways  vie con nome e classe
  water     specchi d'acqua (Senna, canali, laghi)
  green     parchi, giardini, cimiteri, boschi
  rail      ferrovie
  named     punti con nome (centroide), per trovare le coordinate dei luoghi
"""

import json
import sys

import osmium
import shapely
from shapely import wkb

from pave.paths import OSM as RAW

BOX = {  # lon_min, lat_min, lon_max, lat_max
    "paris": (2.10, 48.70, 2.60, 48.96),
    "berlin": (13.25, 52.44, 13.55, 52.58),
    "vienna": (16.25, 48.14, 16.50, 48.27),
}
PBF = {"paris": "Paris.osm.pbf", "berlin": "Berlin.osm.pbf", "vienna": "Wien.osm.pbf"}

HW = {
    "motorway",
    "trunk",
    "primary",
    "secondary",
    "tertiary",
    "unclassified",
    "residential",
    "living_street",
    "pedestrian",
    "motorway_link",
    "trunk_link",
    "primary_link",
    "secondary_link",
    "tertiary_link",
    "road",
    "service",
    "footway",
    "steps",
    "cycleway",
    "path",
}
GREEN_LEISURE = {"park", "garden"}
GREEN_LANDUSE = {"cemetery", "forest", "grass", "recreation_ground", "village_green"}
NAMED_KEYS = (
    "building",
    "amenity",
    "tourism",
    "historic",
    "place",
    "railway",
    "leisure",
    "public_transport",
    "man_made",
    "office",
    "government",
    "highway",
    "bridge",
)


def extract(city: str):
    box = BOX[city]
    src = RAW / PBF[city]
    inbox = lambda x, y: box[0] <= x <= box[2] and box[1] <= y <= box[3]
    wf = osmium.geom.WKBFactory()
    outs = {k: open(RAW / f"{city}_{k}.geojsonl", "w") for k in ("highways", "water", "green", "rail", "named")}

    def emit(k, geom, props):
        outs[k].write(
            json.dumps(
                {"type": "Feature", "properties": props, "geometry": shapely.geometry.mapping(geom)}, ensure_ascii=False
            )
            + "\n"
        )

    fp = (
        osmium.FileProcessor(str(src))
        .with_locations()
        .with_areas()
        .with_filter(
            osmium.filter.KeyFilter(
                "highway", "waterway", "natural", "water", "leisure", "landuse", "railway", "name", "historic", "bridge"
            )
        )
    )
    n = 0
    for o in fp:
        n += 1
        t = o.tags
        try:
            if o.is_area():
                g = None
                water = (
                    t.get("natural") == "water" or t.get("waterway") in ("riverbank", "dock", "canal") or "water" in t
                )
                green = (
                    t.get("leisure") in GREEN_LEISURE or t.get("landuse") in GREEN_LANDUSE or t.get("natural") == "wood"
                )
                if water or green or ("name" in t and any(k in t for k in NAMED_KEYS)):
                    g = wkb.loads(wf.create_multipolygon(o), hex=True)
                    c = g.representative_point()
                    if not inbox(c.x, c.y):
                        continue
                    if water:
                        emit("water", g, {"name": t.get("name", ""), "water": t.get("water", t.get("waterway", ""))})
                    if green:
                        emit(
                            "green",
                            g,
                            {"name": t.get("name", ""), "kind": t.get("leisure") or t.get("landuse") or "wood"},
                        )
                    if "name" in t and not water:
                        emit("named", c, {"name": t["name"], "kind": _kind(t), "area": round(shapely.area(g) * 1e10)})
            elif isinstance(o, osmium.osm.Way):
                if len(o.nodes) < 2:
                    continue
                hw = t.get("highway")
                rw = t.get("railway")
                if hw in HW or rw in ("rail", "light_rail", "subway", "narrow_gauge"):
                    g = wkb.loads(wf.create_linestring(o), hex=True)
                    c = g.interpolate(0.5, normalized=True)
                    if not inbox(c.x, c.y):
                        continue
                    if hw in HW:
                        emit(
                            "highways",
                            g,
                            {
                                "name": t.get("name", ""),
                                "hw": hw,
                                "bridge": t.get("bridge", ""),
                                "tunnel": t.get("tunnel", ""),
                                "oneway": t.get("oneway", ""),
                                "old_name": t.get("old_name", ""),
                                "lanes": t.get("lanes", ""),
                            },
                        )
                    if rw:
                        emit(
                            "rail",
                            g,
                            {
                                "rw": rw,
                                "service": t.get("service", ""),
                                "tunnel": t.get("tunnel", ""),
                                "usage": t.get("usage", ""),
                            },
                        )
            elif isinstance(o, osmium.osm.Node):
                if "name" in t and any(k in t for k in NAMED_KEYS):
                    x, y = o.location.lon, o.location.lat
                    if inbox(x, y):
                        emit("named", shapely.Point(x, y), {"name": t["name"], "kind": _kind(t), "area": 0})
        except Exception:
            continue
    for f in outs.values():
        f.close()
    print(city, "oggetti letti:", n)


def _kind(t):
    for k in NAMED_KEYS:
        if k in t:
            return f"{k}={t[k]}"
    return ""


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    for c in argv or ["paris"]:
        extract(c)


if __name__ == "__main__":
    main()
