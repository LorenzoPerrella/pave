"""Geometrie proiettate -> attributo d dei path SVG."""

from __future__ import annotations

import shapely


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
