"""La misura della larghezza delle vie (pave analysis): la sezione trasversale non dipende da dove corre l'asse."""

from __future__ import annotations

import numpy as np
from scipy import ndimage
from shapely.geometry import LineString

from pave.geo import analysis as an


def _corridor(width: int) -> tuple[an.Grid, np.ndarray]:
    """Una via diritta da ovest a est, larga width metri, al centro del raster."""
    grid = an.Grid()
    obst = np.ones((grid.h, grid.w), dtype=bool)
    mid = grid.h // 2
    obst[mid - width // 2 : mid + width // 2, :] = False
    return grid, ndimage.distance_transform_edt(~obst)


def test_section_ignores_off_centre_axis() -> None:
    grid, dist = _corridor(10)
    mid = grid.oy + grid.h // 2
    x0 = grid.ox + 200
    for dy in (0.0, -3.0, 3.5):  # asse al centro, o spostato di qualche metro verso un muro
        line = LineString([(x0, mid + dy), (x0 + 100, mid + dy)])
        ws = an.section(dist, grid, line, int(line.length // an.STEP))
        assert abs(float(np.median(ws)) - 10) <= 1.5


def test_section_zero_inside_obstacle() -> None:
    grid, dist = _corridor(10)
    y = grid.oy + grid.h // 2 + 30
    line = LineString([(grid.ox + 200, y), (grid.ox + 260, y)])
    assert all(w == 0 for w in an.section(dist, grid, line, int(line.length // an.STEP)))


def test_classes() -> None:
    assert [an.cls(w) for w in (3, 6, 9.9, 10, 14, 15, 24, 25, 40)] == [0, 1, 1, 2, 2, 3, 3, 4, 4]
