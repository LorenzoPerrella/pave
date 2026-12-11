"""Geometrie proiettate -> attributo d dei path SVG."""

from __future__ import annotations

from collections.abc import Callable, Iterable

from pave.geo.types import Geom


def _number_format(nd: int) -> Callable[[float], str]:
    if nd == 0:
        return lambda v: str(int(v))
    return lambda v: f"{v:.{nd}f}".rstrip("0").rstrip(".")


def _join(tokens: list[str]) -> str:
    """Numeri separati da spazi, ma nessuno spazio davanti ai negativi (il segno basta)."""
    out = tokens[0]
    for t in tokens[1:]:
        out += t if t.startswith("-") else " " + t
    return out


def svg_path(geom: Geom, nd: int = 0) -> str:
    """Geometria proiettata -> attributo d di un path SVG, con nd decimali.

    Ogni anello è «M x y l dx dy dx dy …»: il comando l una volta sola, poi coppie relative.
    """
    parts: list[str] = []
    fmt = _number_format(nd)

    def ring(coords: Iterable[tuple[float, float]], close: bool) -> None:
        pts: list[tuple[float, float]] = []
        last = None
        for x, y in coords:
            p = (round(x, nd), round(y, nd))
            if p != last:
                pts.append(p)
                last = p
        if len(pts) < 2:
            return
        px, py = pts[0]
        rel: list[str] = []
        for x, y in pts[1:]:
            rel += [fmt(x - px), fmt(y - py)]
            px, py = x, y
        parts.append("M" + _join([fmt(pts[0][0]), fmt(pts[0][1])]) + "l" + _join(rel) + ("z" if close else ""))

    def walk(g: Geom) -> None:
        t = g.geom_type
        if t == "Polygon":
            ring(g.exterior.coords, True)
            for i in g.interiors:
                ring(i.coords, True)
        elif t in ("LineString", "LinearRing"):
            ring(g.coords, False)
        elif t.startswith("Multi") or t == "GeometryCollection":
            for s in g.geoms:
                walk(s)

    walk(geom)
    return "".join(parts)
