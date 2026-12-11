"""Proiezione delle tavole.

Equirettangolare locale centrata su una città, in metri, con il nord in alto
(y cresce verso sud, come in SVG). La stessa formula è nel renderer (site/js/atlas.js).
A scala urbana la differenza rispetto a una proiezione conforme resta sotto lo 0,1%.
"""

from __future__ import annotations

import shapely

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
