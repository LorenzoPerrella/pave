"""Larghezza delle vie del centro di Parigi nel 1830 e oggi: `pave analysis widths`.

Per ogni epoca: gli ostacoli (isolati o edifici, e la Senna) disegnati in un raster a 1 m e la trasformata di distanza
dello spazio aperto; gli assi delle vie si campionano ogni 2 m.

- 1830: isolati e vie del catasto Vasserot (ALPAGE, Vasserot_2_Ilots_calibres, Vasserot_1_Voies), Senna del 1830.
- oggi: edifici OSM con i cortili chiusi riempiti, Senna e vie OSM (senza marciapiedi, sentieri, gallerie).

Il 1791 resta fuori: le linee di Rues_1791 corrono lungo un lato della via, non sull'asse, e metà dei punti cade
dentro gli isolati del Verniquet. Il fondo OSM delle tavole non serve qui: i suoi isolati sono la città meno le vie
allargate a una misura fissa per tipo, e la larghezza sarebbe quella che gli abbiamo dato noi.

La larghezza in un punto è il diametro del cerchio più grande che sta nella sezione trasversale della via (section):
non dipende da dove corre la linea dell'asse. Piazze, passaggi, cortili, viali dei giardini e linee senza nome non
contano (NOT_STREETS).

Scrive web/src/data/widths.gen.json: per epoca la lunghezza delle vie per classe di larghezza, i quartili e i tratti
di 10 m con la loro larghezza (per le tre piante affiancate di numeri.html)."""

from __future__ import annotations

import argparse
import itertools
import json
from typing import Any

import numpy as np
import numpy.typing as npt
import osmium
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely import wkb
from shapely.geometry import LineString, MultiPolygon, Polygon, mapping, shape
from shapely.ops import unary_union

from pave.geo.build import _alpage, osm_iter
from pave.geo.proj import PARIS
from pave.paths import DATA, OSM

Geom = Any
#: il centro dei quartieri delle barricate: dalle Halles al Marais, dalla Senna ai boulevard di Saint-Denis e
#: Saint-Martin (rue Saint-Denis, rue Saint-Martin, Saint-Merri, rue Transnonain, l'Hôtel de Ville)
AREA = (2.3405, 48.8545, 2.3650, 48.8700)
#: margine del raster intorno all'area, perché le distanze vicino al bordo non siano troncate
MARGIN = 120
STEP = 2.0
#: classi di larghezza in metri (l'ultima aperta)
CLASSES = (0, 6, 10, 15, 25)
#: vie OSM di oggi: niente marciapiedi, sentieri, scale e piste ciclabili, che non sono vie con un loro spazio
HW_TODAY = {
    "trunk",
    "primary",
    "secondary",
    "tertiary",
    "unclassified",
    "residential",
    "living_street",
    "pedestrian",
    "road",
    "primary_link",
    "secondary_link",
    "tertiary_link",
}
#: vie di controllo: la larghezza mediana misurata si confronta con quella ufficiale (docs/verifica/numeri.md)
CHECK = (
    "Boulevard de Sébastopol",
    "Rue de Rivoli",
    "Rue Rambuteau",
    "Rue de Turbigo",
    "Rue Étienne Marcel",
    "Rue Saint-Denis",
    "Rue Quincampoix",
)
#: non sono vie, nelle due epoche: piazze, sagrati, passaggi e gallerie, cortili, viali dei giardini, mercati.
#: Restano fuori anche le linee senza nome (oggi sono i percorsi del Forum des Halles e dei giardini).
NOT_STREETS = ("place", "parvis", "passage", "galerie", "cour ", "allée", "jardin", "square", "marché", "carreau")
BUILDINGS = OSM / "paris_buildings_centro.geojsonl"
OUT = DATA / "widths.gen.json"


def frame() -> tuple[float, float, float, float]:
    """L'area in metri (x0, y0, x1, y1) nella proiezione di Parigi; y cresce verso sud: (x0, y0) è a nord-ovest."""
    x0, y0, x1, y1 = PARIS.box(AREA).bounds
    return x0, y0, x1, y1


def extract_buildings() -> None:
    """Gli edifici OSM che toccano l'area, da Paris.osm.pbf a geo/raw/osm/paris_buildings_centro.geojsonl."""
    lon0, lat0, lon1, lat1 = AREA
    pad = 0.003
    box = shapely.box(lon0 - pad, lat0 - pad, lon1 + pad, lat1 + pad)
    wf = osmium.geom.WKBFactory()
    fp = (
        osmium.FileProcessor(str(OSM / "Paris.osm.pbf"))
        .with_locations()
        .with_areas()
        .with_filter(osmium.filter.KeyFilter("building"))
    )
    n = 0
    with BUILDINGS.open("w") as out:
        for o in fp:
            if not isinstance(o, osmium.osm.Area) or "building" not in o.tags:
                continue
            try:
                g = wkb.loads(wf.create_multipolygon(o), hex=True)
            except Exception:  # geometrie OSM rotte: si saltano
                continue
            if not g.intersects(box):
                continue
            out.write(json.dumps({"type": "Feature", "properties": {}, "geometry": mapping(g)}) + "\n")
            n += 1
    print("edifici nell'area:", n)


def _polys(g: Geom) -> list[Polygon]:
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, MultiPolygon):
        return list(g.geoms)
    if hasattr(g, "geoms"):
        return [p for x in g.geoms for p in _polys(x)]
    return []


def _lines(g: Geom) -> list[LineString]:
    if isinstance(g, LineString):
        return [g]
    if hasattr(g, "geoms"):
        return [p for x in g.geoms for p in _lines(x)]
    return []


class Grid:
    """Raster a 1 m che copre l'area più il margine; riga 0 a nord, come la proiezione."""

    def __init__(self) -> None:
        x0, y0, x1, y1 = frame()
        self.ox, self.oy = x0 - MARGIN, y0 - MARGIN
        self.w = int(np.ceil(x1 - x0 + 2 * MARGIN))
        self.h = int(np.ceil(y1 - y0 + 2 * MARGIN))
        self.clip = shapely.box(self.ox, self.oy, self.ox + self.w, self.oy + self.h)

    def px(self, coords: Any) -> list[tuple[float, float]]:
        return [(c[0] - self.ox, c[1] - self.oy) for c in coords]

    def mask(self, solid: list[Geom], water: list[Geom]) -> npt.NDArray[np.bool_]:
        """True dove c'è un ostacolo: acqua (con le isole) e isolati o edifici."""
        img = Image.new("1", (self.w, self.h), 0)
        d = ImageDraw.Draw(img)
        for layer in (water, solid):
            for g in layer:
                for p in _polys(g.intersection(self.clip)):
                    if p.is_empty or len(p.exterior.coords) < 4:
                        continue
                    d.polygon(self.px(p.exterior.coords), fill=1)
                    for hole in p.interiors:
                        if len(hole.coords) >= 4:
                            d.polygon(self.px(hole.coords), fill=0)
        return np.asarray(img, dtype=bool)


Named = tuple[str, Geom]


def era_1830() -> tuple[list[Geom], list[Geom], list[Named]]:
    blocks = [g.buffer(0) for _, g in _alpage("Vasserot_2_Ilots_calibres.gpkg")]
    water = [g.buffer(0) for _, g in _alpage("Vasserot_2_Hydro.gpkg")]
    streets = [(str(p.get("NOM_ENTIER") or ""), g) for p, g in _alpage("Vasserot_1_Voies.gpkg")]
    return blocks, water, streets


def era_oggi() -> tuple[list[Geom], list[Geom], list[Named]]:
    if not BUILDINGS.exists():
        extract_buildings()
    with BUILDINGS.open() as fh:
        bld = [PARIS.geom(shape(json.loads(line)["geometry"])).buffer(0) for line in fh]
    # gli edifici attaccati diventano isolati; i cortili chiusi da ogni lato non sono vie
    merged = unary_union([b.buffer(0.6, quad_segs=2) for b in bld]).buffer(-0.6, quad_segs=2)
    blocks = [Polygon(p.exterior) for p in _polys(merged)]
    water = [PARIS.geom(g).buffer(0) for p, g in osm_iter("water") if p.get("water") in ("river", "riverbank", "")]
    streets = [
        (str(p.get("name") or ""), PARIS.geom(g))
        for p, g in osm_iter("highways")
        if p.get("hw") in HW_TODAY and p.get("tunnel") in ("", "no") and p.get("bridge") in ("", "no")
    ]
    return blocks, water, streets


ERAS = {"1830": era_1830, "oggi": era_oggi}


#: semilarghezza massima della sezione trasversale e passo, in metri
REACH, DT_STEP = 45.0, 0.5


def section(dist: npt.NDArray[np.float64], grid: Grid, line: LineString, n: int) -> list[float]:
    """Larghezza della via nei punti di campionamento: il diametro del cerchio più grande che sta nella sezione
    trasversale (perpendicolare all'asse) attraverso il punto. Non dipende da dove corre la linea dell'asse
    dentro la via; agli incroci dà il cerchio che sta nell'incrocio. 0 se il punto cade in un ostacolo."""
    d = STEP * (np.arange(n) + 0.5)
    a = np.array([line.interpolate(max(0.0, x - 1)).coords[0][:2] for x in d])
    b = np.array([line.interpolate(min(line.length, x + 1)).coords[0][:2] for x in d])
    c = np.array([line.interpolate(x).coords[0][:2] for x in d])
    t = b - a
    t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-9)[:, None]
    nrm = np.stack([-t[:, 1], t[:, 0]], axis=1)
    off = np.arange(-REACH, REACH + DT_STEP, DT_STEP)
    xs = c[:, 0, None] + nrm[:, 0, None] * off[None, :] - grid.ox
    ys = c[:, 1, None] + nrm[:, 1, None] * off[None, :] - grid.oy
    ci, ri = xs.astype(int), ys.astype(int)
    ok = (ci >= 0) & (ci < grid.w) & (ri >= 0) & (ri < grid.h)
    vals = np.where(ok, dist[np.clip(ri, 0, grid.h - 1), np.clip(ci, 0, grid.w - 1)], 0.0)
    mid = len(off) // 2
    blocked = vals <= 0
    # primo ostacolo a destra e a sinistra del punto lungo la sezione
    right = np.where(blocked[:, mid:].any(1), mid + blocked[:, mid:].argmax(1), len(off))
    left = np.where(blocked[:, : mid + 1].any(1), mid - blocked[:, mid::-1].argmax(1), -1)
    idx = np.arange(len(off))[None, :]
    inside = (idx > left[:, None]) & (idx < right[:, None])
    w = 2 * np.where(inside, vals, 0.0).max(1)
    w[blocked[:, mid]] = 0.0
    return [float(x) for x in w]


def simplify(run: list[int]) -> list[int]:
    """Una linea [classe, x, y, ...] con meno vertici (tolleranza 1,5 m): le vie sono quasi diritte."""
    if len(run) <= 5:
        return run
    xy = np.array(run[1:], dtype=float).reshape(-1, 2)
    g = LineString(xy).simplify(1.5)
    return [run[0], *(round(v) for c in g.coords for v in c)]


def cls(w: float) -> int:
    """Indice della classe di larghezza."""
    return sum(1 for lo in CLASSES[1:] if w >= lo)


def widths(era: str, names: tuple[str, ...] = ()) -> dict[str, Any]:
    """La misura di un'epoca; names: vie di cui dare la larghezza mediana (controllo)."""
    blocks, water, named_streets = ERAS[era]()
    streets = [(n, g) for n, g in named_streets if n.strip() and not n.lower().startswith(NOT_STREETS)]
    grid = Grid()
    obst = grid.mask(blocks, water)
    dist = ndimage.distance_transform_edt(~obst)
    x0, y0, x1, y1 = frame()
    area = shapely.box(x0, y0, x1, y1)
    samples: list[float] = []
    off = 0
    segs: list[list[int]] = []
    named: dict[str, list[float]] = {n: [] for n in names}
    for name, g in streets:
        for line in _lines(g.intersection(area)):
            n = int(line.length // STEP)
            if n < 2:
                continue
            pts = [line.interpolate(STEP * (i + 0.5)) for i in range(n)]
            ws = section(dist, grid, line, n)
            for w in ws:
                if w <= 0:
                    off += 1
                else:
                    samples.append(w)
            for key in named:
                if name.lower() == key.lower():
                    named[key] += [w for w in ws if w > 0]
            # per le piante: tratti di 10 m con la classe della larghezza mediana; i tratti vicini della stessa
            # classe diventano una linea sola, [classe, x, y, x, y, ...] in metri dall'angolo nord-ovest
            run: list[int] = []
            for i in range(0, n, 5):
                chunk = [w for w in ws[i : i + 5] if w > 0]
                a, b = pts[i], pts[min(i + 5, n - 1)]
                k = cls(float(np.median(chunk))) if chunk else -1
                xy = [round(a.x - x0), round(a.y - y0), round(b.x - x0), round(b.y - y0)]
                if run and run[0] == k and k >= 0:
                    run += xy[2:]
                    continue
                if run and run[0] >= 0:
                    segs.append(run)
                run = [k, *xy]
            if run and run[0] >= 0:
                segs.append(run)
    # la Senna dentro l'area, per orientarsi nelle piante: anelli esterni semplificati a 3 m
    river = unary_union(water).intersection(area).simplify(3)
    rings = [[round(v) for x, y in q.exterior.coords for v in (x - x0, y - y0)] for q in _polys(river) if q.area > 2000]
    arr = np.array(samples)
    edges = [*CLASSES, np.inf]
    hist = [
        {"lo": lo, "hi": None if np.isinf(hi) else hi, "m": round(float(((arr >= lo) & (arr < hi)).sum()) * STEP)}
        for lo, hi in itertools.pairwise(edges)
    ]
    q = np.percentile(arr, [25, 50, 75])
    return {
        "len": round(len(samples) * STEP),
        "off": round(off / (off + len(samples)), 3),
        "q": [round(float(v), 1) for v in q],
        "hist": hist,
        "segs": [simplify(r) for r in segs],
        "water": rings,
        "named": {k: round(float(np.median(v)), 1) for k, v in named.items() if v},
    }


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave analysis", description=__doc__.split("\n")[0])
    ap.add_argument("what", choices=["widths"], help="analisi da fare")
    ap.add_argument("--street", action="append", default=[], help="dai la larghezza mediana di questa via (controllo)")
    args = ap.parse_args(argv)
    x0, y0, x1, y1 = frame()
    out: dict[str, Any] = {"area": list(AREA), "w": round(x1 - x0), "h": round(y1 - y0), "classes": list(CLASSES)}
    for era in ERAS:
        r = widths(era, (*CHECK, *args.street))
        print(era, f"{r['len'] / 1000:.1f} km di vie", "quartili", r["q"], "fuori dallo spazio aperto", r["off"])
        for k, v in r["named"].items():
            print(f"  {k}: {v} m")
        r["named"] = {k: v for k, v in r["named"].items() if k in CHECK}
        out[era] = r
    OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print("scritto", OUT.relative_to(DATA.parents[2]))
