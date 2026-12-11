"""Proiezione, path SVG, percorsi su un grafo piccolo."""

from __future__ import annotations

import pytest
import shapely

from pave.geo.proj import PARIS, Proj
from pave.geo.route import NoRouteError, _extend, dijkstra, era_of, nearest
from pave.geo.svg import svg_path


def test_proj_origin_and_round_trip() -> None:
    assert PARIS.fwd(PARIS.lon0, PARIS.lat0) == (0, 0)
    for lon, lat in [(2.3, 48.9), (2.4122, 48.8155), (2.2499, 48.8001)]:
        x, y = PARIS.fwd(lon, lat)
        assert PARIS.inv(x, y) == pytest.approx((lon, lat), abs=1e-9)


def test_proj_orientation_and_scale() -> None:
    p = Proj(0, 0)
    x, y = p.fwd(0.001, 0.001)
    assert x > 0 and y < 0  # est a destra, nord in alto (y SVG verso il basso)
    assert x == pytest.approx(111.32, abs=0.01)  # 1/1000 di grado all'equatore
    # a Parigi un grado di longitudine è più corto di uno di latitudine
    ex, _ = PARIS.fwd(PARIS.lon0 + 1, PARIS.lat0)
    _, ny = PARIS.fwd(PARIS.lon0, PARIS.lat0 + 1)
    assert ex / -ny == pytest.approx(0.658, abs=0.001)


def test_proj_geom_matches_fwd_and_box() -> None:
    line = shapely.LineString([(2.33, 48.85), (2.36, 48.87)])
    g = PARIS.geom(line)
    assert [c for xy in g.coords for c in xy] == pytest.approx([*PARIS.fwd(2.33, 48.85), *PARIS.fwd(2.36, 48.87)])
    b = PARIS.box((2.33, 48.85, 2.36, 48.87))
    x0, y0, x1, y1 = b.bounds
    assert (x0, y1) == pytest.approx(PARIS.fwd(2.33, 48.85))
    assert (x1, y0) == pytest.approx(PARIS.fwd(2.36, 48.87))


def test_svg_path_line_and_polygon() -> None:
    assert svg_path(shapely.LineString([(0, 0), (10, 5), (10, -3)])) == "M0 0l10 5 0-8"
    sq = shapely.Polygon([(0, 0), (4, 0), (4, 4), (0, 4)])
    assert svg_path(sq) == "M0 0l4 0 0 4-4 0 0-4z"


def test_svg_path_decimals_duplicates_and_multi() -> None:
    # punti che coincidono dopo l'arrotondamento si scartano; decimali senza zeri finali
    ln = shapely.LineString([(0.04, 0), (0.01, 0.02), (1.26, 0.5)])
    assert svg_path(ln, 1) == "M0 0l1.3 0.5"
    multi = shapely.MultiLineString([[(0, 0), (1, 1)], [(5, 5), (5, 5.2)]])
    assert svg_path(multi) == "M0 0l1 1"  # il secondo tratto si riduce a un punto
    assert svg_path(shapely.Polygon()) == ""


def test_era_of() -> None:
    assert era_of("1791") == ("1791", 1791)
    assert era_of("1830") == ("1830", 1830)
    assert era_of("osm1944") == ("osm", 1944)


def test_extend_lengthens_both_ends() -> None:
    (out,) = _extend(shapely.LineString([(0, 0), (10, 0)]), 2)
    assert list(out.coords) == [(-2, 0), (0, 0), (10, 0), (12, 0)]


def _grid() -> dict[tuple[float, float], list[tuple[tuple[float, float], float]]]:
    """a-b-c in linea (lati 1), più una scorciatoia lunga a-c (3) e un nodo isolato d."""
    a, b, c, d = (0.0, 0.0), (1.0, 0.0), (2.0, 0.0), (9.0, 9.0)
    return {a: [(b, 1), (c, 3)], b: [(a, 1), (c, 1)], c: [(b, 1), (a, 3)], d: []}


def test_dijkstra_shortest_and_cost() -> None:
    adj = _grid()
    a, b, c = (0.0, 0.0), (1.0, 0.0), (2.0, 0.0)
    assert dijkstra(adj, a, c) == [a, b, c]
    assert dijkstra(adj, a, a) == [a]
    # con un costo che favorisce l'arco diretto (come --prefer) cambia strada
    assert dijkstra(adj, a, c, lambda u, v, w: w * 0.1 if {u, v} == {a, c} else w) == [a, c]


def test_dijkstra_no_route_and_nearest() -> None:
    adj = _grid()
    with pytest.raises(NoRouteError):
        dijkstra(adj, (0.0, 0.0), (9.0, 9.0))
    assert nearest(adj, (1.2, 0.3)) == (1.0, 0.0)
