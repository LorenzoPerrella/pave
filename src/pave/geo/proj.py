"""Proiezione delle tavole.

Equirettangolare locale centrata su una città, in metri, con il nord in alto
(y cresce verso sud, come in SVG). La stessa formula è nel renderer (web/src/atlas/project.ts).
A scala urbana la differenza rispetto a una proiezione conforme resta sotto lo 0,1%.
"""

from __future__ import annotations

import math

import numpy as np
import numpy.typing as npt
import shapely

from pave.geo.types import BBox, Geom

R = 6378137.0
DEG = math.pi / 180


class Proj:
    """lon/lat <-> metri, centrata su (lon0, lat0)."""

    def __init__(self, lon0: float, lat0: float) -> None:
        self.lon0, self.lat0 = lon0, lat0
        self.kx = R * DEG * math.cos(lat0 * DEG)
        self.ky = R * DEG

    def fwd(self, lon: float, lat: float) -> tuple[float, float]:
        return (lon - self.lon0) * self.kx, -(lat - self.lat0) * self.ky

    def inv(self, x: float, y: float) -> tuple[float, float]:
        return self.lon0 + x / self.kx, self.lat0 - y / self.ky

    def geom(self, g: Geom) -> Geom:
        """Proietta una geometria shapely in lon/lat (trasformazione vettoriale sull'array N×2)."""

        def f(c: npt.NDArray[np.float64]) -> npt.NDArray[np.float64]:
            out = c.copy()
            out[:, 0] = (c[:, 0] - self.lon0) * self.kx
            out[:, 1] = -(c[:, 1] - self.lat0) * self.ky
            return out

        return shapely.transform(g, f)

    def box(self, bbox: BBox) -> Geom:
        """bbox lon/lat (ovest, sud, est, nord) -> rettangolo in metri."""
        x0, y0 = self.fwd(bbox[0], bbox[3])
        x1, y1 = self.fwd(bbox[2], bbox[1])
        return shapely.box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))


PARIS = Proj(2.3522, 48.8566)
BERLIN = Proj(13.4050, 52.5200)
VIENNA = Proj(16.3725, 48.2083)
MILANO = Proj(9.1900, 45.4642)
NAPOLI = Proj(14.2500, 40.8450)
PIETRO = Proj(30.3150, 59.9390)
BARCELLONA = Proj(2.1700, 41.3870)  # plaça de Catalunya
VARSAVIA = Proj(21.0100, 52.2350)  # Śródmieście, tra la Città vecchia e il Politecnico
DUBLINO = Proj(-6.2600, 53.3490)  # Sackville Street (O'Connell Street), tra il GPO e il ponte
# tavola d'Europa della home: a scala continentale l'equirettangolare allunga le terre a nord del 50° parallelo
# e schiaccia quelle a sud (circa ±20% agli estremi); per una carta di inquadramento basta
EUROPA = Proj(12.0, 50.0)
# epilogo, da Lisbona a Pechino: lo stesso piano centrato a metà strada; deforma molto, serve solo a dire dove
MONDO = Proj(55.0, 40.0)
CITIES: dict[str, Proj] = {
    "paris": PARIS,
    "berlin": BERLIN,
    "vienna": VIENNA,
    "milano": MILANO,
    "napoli": NAPOLI,
    "pietrogrado": PIETRO,
    "barcellona": BARCELLONA,
    "varsavia": VARSAVIA,
    "dublino": DUBLINO,
    "europa": EUROPA,
    "mondo": MONDO,
}
