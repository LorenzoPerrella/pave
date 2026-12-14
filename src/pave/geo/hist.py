"""Fondi d'epoca ricavati dalle piante georeferenziate: geo/hist/<città>.geojson (versionate, lette da pave build).

    pave hist vienna    spalti di Vienna: il verde della pianta di Guldenstein (1832)
    pave hist berlin    isolati di Berlino: la pianta di Selter (1846)
    pave hist milano    piazza d'armi di Milano: solo aree a mano sulla pianta della SDUK (1832)
    pave hist napoli    edifici e mare di Napoli: la pianta del War Office (1943)
    pave hist barcellona  città costruita e mare di Barcellona: la pianta dell'Army Map Service (1943)
    pave hist varsavia  città costruita di Varsavia: la pianta dell'insurrezione (settembre 1944)

La scansione si raddrizza a passo fisso (il modello è quello di pave plans georef) e i pixel si classificano per
colore. Vienna: gli spalti sono acquerellati in verde, e basta una soglia. Berlino: Selter tinge gli isolati per
quartiere e lascia le vie, le piazze e l'acqua del colore della carta; le grandi aree di carta collegate tra loro sono
vie e piazze, i cortili chiusi e piccoli tornano all'isolato. I campi, tinti anche loro, si riconoscono perché dentro
non hanno quasi tratti scuri né colore pieno (le case): si scartano. L'acqua (OSM e i canali scomparsi) si toglie.
Napoli: la pianta del 1943 stampa gli edifici in nero pieno e il mare in celeste; un'apertura morfologica toglie
scritte, curve di livello e alberi, che sono tratti sottili. Barcellona: la pianta dell'Army Map Service disegna
le case in nero e il mare in celeste; dove l'inchiostro spesso (le case, non le linee delle strade di campagna) è fitto
la città è costruita, e pave build vi tiene gli isolati di OpenStreetMap. Varsavia: la pianta del 1944 stampa gli
isolati in grigio, e sopra le aree dell'insurrezione in rosso, rosa e giallo trasparenti; si confronta la luminanza
lineare di ogni pixel con quella della carta del dintorno (che sotto le tinte è tinta anch'essa, nella stessa
proporzione), e dove gli isolati grigi sono fitti la città è costruita.

Le aree tracciate a mano (depositi di legname, canali interrati dopo il 1848) stanno in geo/hist/<città>.toml, con il
motivo, e passano nella GeoJSON così come sono. Con la stessa pianta e le stesse soglie l'uscita non cambia.
"""

from __future__ import annotations

import argparse
import json
import math
import tomllib
from collections.abc import Callable
from typing import Any

import numpy as np
import numpy.typing as npt
import requests
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from shapely.geometry import LineString, Polygon, mapping
from shapely.ops import unary_union

from pave.geo import georef as gr
from pave.geo.build import berlin_water, osm_green, osm_streets, osm_water
from pave.geo.plans import plans, proj_of
from pave.geo.proj import Proj
from pave.geo.tiles import T, render_wms
from pave.geo.types import Geom
from pave.paths import GEO, RAW, UA

HIST = GEO / "hist"
Mask = npt.NDArray[np.bool_]
F32 = npt.NDArray[np.float32]


def disk(r: int) -> Mask:
    a = np.arange(-r, r + 1) ** 2
    out: Mask = np.add.outer(a, a) <= r * r
    return out


def rectified(pid: str, bbox: list[float], res: float) -> tuple[F32, Mask, Proj, tuple[float, float]]:
    """Pianta raddrizzata (RGB 0–1) sulla bbox lon/lat a passo res metri, validità e origine in metri."""
    cfg = plans()[pid]
    proj = proj_of(cfg)
    model = gr.model_from_json((GEO / "gcp" / f"{pid}.json").read_text())
    Image.MAX_IMAGE_PIXELS = None
    pyr = gr.Pyramid(Image.open(RAW / "plans" / cfg["file"]).convert("RGB"))
    x0, y0 = proj.fwd(bbox[0], bbox[3])
    x1, y1 = proj.fwd(bbox[2], bbox[1])
    rgb, ok = gr.warp(pyr, model, (x0, y0, x1, y1), res)
    return (rgb / 255).astype(np.float32), ok, proj, (x0, y0)


def wms_rectified(pid: str, bbox: list[float], res: float) -> tuple[F32, Mask, Proj, tuple[float, float]]:
    """Come rectified, per una pianta servita da un WMS (kind = "wms"): i tasselli di pave plans tiles a res metri
    per pixel, dalla cache di geo/raw/wms/, cuciti; origine sull'angolo del primo tassello."""
    cfg = plans()[pid]
    proj = proj_of(cfg)
    x0, y0 = proj.fwd(bbox[0], bbox[3])
    x1, y1 = proj.fwd(bbox[2], bbox[1])
    s = T * res
    i0, i1 = math.floor(x0 / s), math.ceil(x1 / s)
    j0, j1 = math.floor(y0 / s), math.ceil(y1 / s)
    rgba = np.zeros(((j1 - j0) * T, (i1 - i0) * T, 4), np.uint8)
    with requests.Session() as session:
        session.headers["User-Agent"] = UA
        for j in range(j0, j1):
            for i in range(i0, i1):
                tile = render_wms(pid, cfg, i, j, res, session, proj)
                if tile is not None:
                    rgba[(j - j0) * T : (j - j0 + 1) * T, (i - i0) * T : (i - i0 + 1) * T] = np.asarray(tile)
    ok: Mask = rgba[..., 3] > 0
    return (rgba[..., :3] / 255).astype(np.float32), ok, proj, (i0 * s, j0 * s)


def lab(rgb: F32) -> F32:
    """sRGB (0–1) -> CIE Lab (D65)."""
    c = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    out: F32 = np.stack(
        [116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1
    ).astype(np.float32)
    return out


def vectorize(mask: Mask, origin: tuple[float, float], res: float) -> Geom:
    """Maschera -> poligoni in metri (righe di pixel unite), senza scalini da mezzo pixel."""
    x0, y0 = origin
    boxes = []
    for i, row in enumerate(mask):
        d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]]))
        for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1), strict=True):
            boxes.append(shapely.box(x0 + a * res, y0 + i * res, x0 + b * res, y0 + (i + 1) * res))
    return unary_union(boxes).buffer(0.5 * res, join_style="mitre").buffer(-0.5 * res, join_style="mitre")


def rasterize(g: Geom, shape: tuple[int, int], origin: tuple[float, float], res: float) -> Mask:
    """Poligoni in metri -> maschera sulla griglia."""
    x0, y0 = origin
    im = Image.new("1", (shape[1], shape[0]), 0)
    draw = ImageDraw.Draw(im)

    def px(ring: Any) -> list[tuple[float, float]]:
        return [((x - x0) / res, (y - y0) / res) for x, y in ring.coords]

    for poly in getattr(g, "geoms", [g]):
        if poly.geom_type != "Polygon" or poly.is_empty:
            continue
        draw.polygon(px(poly.exterior), fill=1)
        for h in poly.interiors:
            draw.polygon(px(h), fill=0)
    out: Mask = np.array(im, dtype=bool)
    return out


def to_lonlat(g: Geom, proj: Proj) -> Geom:
    return shapely.transform(g, lambda c: np.array([proj.inv(x, y) for x, y in c]).reshape(-1, 2))


def rounded(g: Geom) -> dict[str, Any]:
    """GeoJSON con 5 decimali (circa 1 m)."""
    g = shapely.set_precision(g, 1e-5)
    m: dict[str, Any] = mapping(g)

    def r(c: Any) -> Any:
        return [r(x) for x in c] if isinstance(c[0], list | tuple) else [round(c[0], 5), round(c[1], 5)]

    m["coordinates"] = r(m["coordinates"])
    return m


def hand(city: str, proj: Proj) -> list[tuple[dict[str, Any], Geom]]:
    """Aree di geo/hist/<città>.toml: poligoni (pg) o linee con larghezza (ln, w), in metri."""
    f = HIST / f"{city}.toml"
    if not f.exists():
        return []
    out = []
    for a in tomllib.loads(f.read_text()).get("area", []):
        if "pg" in a:
            g = Polygon([proj.fwd(*c) for c in a["pg"]])
        else:
            g = LineString([proj.fwd(*c) for c in a["ln"]]).buffer(a["w"] / 2, cap_style="flat")
        props = {k: v for k, v in a.items() if k not in ("pg", "ln")}
        out.append((props, g))
    return out


# ------------------------------------------------------------------ Vienna
def vienna() -> list[tuple[dict[str, Any], Geom]]:
    """Spalti: il verde acquerellato della pianta di Guldenstein."""
    res = 2.0
    rgb, ok, proj, origin = rectified("wien1832", [16.340, 48.192, 16.395, 48.224], res)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    green = (sat > 0.2) & (b < g - 0.10) & (g > r - 0.12) & ok
    m = ndi.binary_closing(green, structure=disk(7))  # viali alberati fino a circa 25 m
    m = ndi.binary_opening(m, structure=disk(3))  # via le righe sottili (sponde della Wien)
    lab_, n = ndi.label(m)
    sizes = ndi.sum(m, lab_, range(1, n + 1)) * res * res
    m = np.isin(lab_, 1 + np.flatnonzero(sizes > 16000))
    poly = vectorize(m, origin, res).simplify(2.5)
    # radure e chioschi chiusi; restano i buchi grandi
    poly = unary_union(
        [
            Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 20000])
            for p in getattr(poly, "geoms", [poly])
        ]
    )
    fonte = "wien1832: verde degli spalti estratto dalla pianta di Guldenstein raddrizzata"
    return [({"kind": "glacis", "fonte": fonte}, poly), *hand("vienna", proj)]


# ------------------------------------------------------------------ Berlino
BERLIN_BOX = [13.366, 52.498, 13.450, 52.534]
"""Dove si ricavano gli isolati del 1846 (un po' più della tavola mberlin)."""


def berlin() -> list[tuple[dict[str, Any], Geom]]:
    """Isolati del 1846 dalla pianta di Selter."""
    res = 1.5
    rgb, ok, proj, origin = rectified("berlin1846", BERLIN_BOX, res)
    lum, a, b = np.moveaxis(lab(rgb), -1, 0)
    paper = ((np.hypot(a + 1, b - 3) < 9) & (lum > 70)) | ~ok
    paper = ndi.binary_closing(paper, structure=disk(1))  # le lettere dei nomi nelle vie
    lab_, n = ndi.label(paper)
    sizes = ndi.sum(paper, lab_, range(1, n + 1)) * res * res
    big = sizes >= 3000  # vie, piazze, acqua, campi: le aree di carta grandi; i cortili piccoli restano all'isolato
    edge = np.unique(np.concatenate([lab_[0], lab_[-1], lab_[:, 0], lab_[:, -1]]))
    big[edge[edge > 0] - 1] = True
    blocks = ~np.isin(lab_, 1 + np.flatnonzero(big)) & ok
    # acqua (OSM e canali scomparsi) e Tiergarten: non sono isolati anche se la pianta li disegna fitti
    box = (BERLIN_BOX[0], BERLIN_BOX[1], BERLIN_BOX[2], BERLIN_BOX[3])
    water = osm_water("berlin", proj, box, berlin_water, 3000)
    extra = hand("berlin", proj)
    water = unary_union([water, *(g for p, g in extra if p["kind"] == "acqua")]).buffer(2)
    park = osm_green("berlin", proj, box, lambda p, g: p["name"] in ("Großer Tiergarten", "Tiergarten"))
    shape = (blocks.shape[0], blocks.shape[1])
    blocks &= ~rasterize(unary_union([water, park]), shape, origin, res)
    blocks = ndi.binary_opening(blocks, structure=disk(2))  # righe dei confini e delle pieghe nelle vie
    # campi e orti: tinti come gli isolati, ma con poche case (colore pieno o tratteggio scuro, non le righe sottili)
    built = ndi.binary_opening((lum < 50) | (np.hypot(a, b) > 32), structure=disk(1))
    lab2, n2 = ndi.label(blocks)
    idx = range(1, n2 + 1)
    area = ndi.sum(blocks, lab2, idx) * res * res
    dens = ndi.mean(built, lab2, idx)
    field = (area >= 25000) & (dens <= 0.25)  # i campi sono grandi; un isolato vero sotto i 2,5 ha resta intero
    town = np.isin(lab2, 1 + np.flatnonzero((area > 150) & ~field))
    # nei campi restano solo le case, con il loro cortile
    houses = ndi.binary_closing(ndi.binary_dilation(built, structure=disk(2)), structure=disk(3))
    rural = np.isin(lab2, 1 + np.flatnonzero(field)) & houses
    blocks = town | rural
    blocks = fill_small_holes(blocks, 6000 / (res * res))
    poly = vectorize(blocks, origin, res).buffer(-1.5, join_style="mitre").buffer(1.5, join_style="mitre").simplify(2.5)
    # via le righe rimaste (cornice, pieghe della carta): poligoni più sottili di 8 m o più piccoli di 150 m²
    poly = unary_union([p for p in getattr(poly, "geoms", [poly]) if p.area > 150 and 2 * p.area / p.length > 8])
    print(f"  Berlino: {len(getattr(poly, 'geoms', [poly]))} isolati, {poly.area / 1e4:.0f} ha")
    fonte = "berlin1846: isolati ricavati dalla pianta di Selter raddrizzata"
    return [
        ({"kind": "isolati", "fonte": fonte}, poly),
        ({"kind": "copertura", "fonte": "berlin1846: riquadro in cui gli isolati vengono dalla pianta"}, proj.box(box)),
        *extra,
    ]


def fill_small_holes(m: Mask, max_px: float) -> Mask:
    """Riempie i buchi chiusi più piccoli di max_px pixel."""
    holes = ndi.binary_fill_holes(m) & ~m
    lab_, n = ndi.label(holes)
    if n == 0:
        return m
    sizes = ndi.sum(holes, lab_, range(1, n + 1))
    out: Mask = m | np.isin(lab_, 1 + np.flatnonzero(sizes < max_px))
    return out


NAPOLI_BOX = [14.200, 40.822, 14.295, 40.878]
"""Dove si ricavano edifici e mare del 1943 (tutta la pianta del War Office, cornice esclusa)."""


def napoli() -> list[tuple[dict[str, Any], Geom]]:
    """Edifici e mare del 1943 dalla pianta del War Office: edifici in nero pieno, mare in celeste."""
    res = 1.5
    rgb, ok, proj, origin = rectified("napoli1943", NAPOLI_BOX, res)
    lum, a, _ = np.moveaxis(lab(rgb), -1, 0)
    # mare: celeste (a* intorno a -15, la carta sta sopra +1); le scritte e il reticolo dentro si chiudono
    sea = ok & (a < -8) & (lum > 50)
    sea = ndi.binary_closing(sea, structure=disk(5))
    sea = fill_small_holes(sea, 3000 / (res * res))
    sea = ndi.binary_opening(sea, structure=disk(3))
    lab_, n = ndi.label(sea)
    sizes = ndi.sum(sea, lab_, range(1, n + 1)) * res * res
    sea = np.isin(lab_, 1 + np.flatnonzero(sizes > 20000))
    # edifici: nero pieno; l'apertura toglie i tratti più sottili (binari, reticolo, curve di livello)
    dark = ok & (lum < 52) & ~sea
    blocks = ndi.binary_opening(dark, structure=disk(2))
    blocks = fill_small_holes(blocks, 30 / (res * res))
    # i nomi delle vie sono stampati dentro le vie: via le macchie piccole che stanno quasi tutte nelle vie di oggi
    box = (NAPOLI_BOX[0], NAPOLI_BOX[1], NAPOLI_BOX[2], NAPOLI_BOX[3])
    streets = rasterize(osm_streets("napoli", proj, box)[0], blocks.shape, origin, res)
    lab2, n2 = ndi.label(blocks)
    idx = range(1, n2 + 1)
    area = ndi.sum(blocks, lab2, idx) * res * res
    inst = ndi.mean(streets, lab2, idx)
    blocks = np.isin(lab2, 1 + np.flatnonzero((area > 400) | (inst < 0.6)))
    # le scritte, i tratteggi delle colline e i simboli degli alberi sono larghi quanto una casa piccola. Fuori
    # dalla città fitta (quota di nuclei larghi almeno 10 m in un intorno di circa 180 m) restano solo le macchie
    # con un nucleo così, piene e quasi rettangolari: le case di campagna e le ville sulla pianta lo sono
    core = ndi.binary_opening(blocks, structure=disk(3))
    lab3, _ = ndi.label(blocks)
    cored = np.isin(lab3, np.setdiff1d(np.unique(lab3[core]), [0]))
    urban = ndi.uniform_filter(core.astype(np.float32), size=121) > 0.2
    blocks &= urban | cored
    # a mano: le scritte rimaste e i contorni degli edifici che si rimettono interi (geo/hist/napoli.toml)
    extra = hand("napoli", proj)
    clear = [g for p, g in extra if p["kind"] == "scritta"] + [g.buffer(12) for p, g in extra if p["kind"] == "isolato"]
    blocks &= ~rasterize(unary_union(clear), blocks.shape, origin, res)
    poly = vectorize(blocks, origin, res).simplify(1.0)
    x0, y0 = origin
    keep = []
    for p in getattr(poly, "geoms", [poly]):
        a_, t = p.area, 2 * p.area / p.length
        rect = a_ / max(p.minimum_rotated_rectangle.area, 1.0)
        c = p.representative_point()
        i, j = int((c.y - y0) / res), int((c.x - x0) / res)
        town = bool(urban[min(i, urban.shape[0] - 1), min(j, urban.shape[1] - 1)])
        small = town and a_ > 40 and t > 2.5
        if small or (a_ > 150 and t > 6 and rect > 0.75) or (a_ > 1500 and t > 8 and rect > 0.45):
            keep.append(p)
    poly = unary_union(keep)
    water = vectorize(sea, origin, res).buffer(-1.5).buffer(1.5).simplify(2.0)
    n = len(getattr(poly, "geoms", [poly]))
    print(f"  Napoli: {n} edifici, {poly.area / 1e4:.0f} ha; mare {water.area / 1e6:.2f} km²")
    valid = vectorize(ok, origin, res).buffer(-3).simplify(2.0)
    fonte = "napoli1943: ricavati dalla pianta del War Office raddrizzata"
    return [
        ({"kind": "isolati", "fonte": f"edifici {fonte}"}, poly),
        ({"kind": "acqua", "fonte": f"mare e porto {fonte}"}, water),
        ({"kind": "copertura", "fonte": "napoli1943: area coperta dalla pianta"}, valid),
        *extra,
    ]


BCN_BOX = [2.105, 41.360, 2.215, 41.445]
"""Dove si ricavano città costruita e mare del 1943 (la pianta dell'Army Map Service, cornice e riquadro esclusi)."""


def barcellona() -> list[tuple[dict[str, Any], Geom]]:
    """Città costruita e mare dalla pianta dell'Army Map Service (1943): densità dell'inchiostro spesso, più il nucleo
    sicuro tracciato a mano; il mare è celeste."""
    res = 2.0
    rgb, ok, proj, origin = rectified("bcn1943", BCN_BOX, res)
    lum, a, b = np.moveaxis(lab(rgb), -1, 0)
    # inchiostro nero (il reticolo blu sovrastampato no); l'apertura toglie i tratti sottili: strade, sentieri, scritte
    ink = ndi.binary_opening(ok & (lum < 50) & (b > -12), structure=disk(2))
    # costruito: almeno il 12% di inchiostro spesso in una finestra di 200 m; poi si chiudono i varchi delle vie
    built = ok & (ndi.uniform_filter(ink.astype(np.float32), size=100) > 0.12)
    extra = hand("barcellona", proj)
    core = unary_union([g for p, g in extra if p["kind"] == "citta"])
    built |= rasterize(core, built.shape, origin, res)
    built = ndi.binary_closing(built, structure=disk(8))
    built = ndi.binary_opening(built, structure=disk(12))
    lab_, n = ndi.label(built)
    sizes = ndi.sum(built, lab_, range(1, n + 1)) * res * res
    built = np.isin(lab_, 1 + np.flatnonzero(sizes > 60000))
    built = fill_small_holes(built, 40000 / (res * res))
    # mare: celeste (a* intorno a -5; la carta sta intorno a 0); scritte e reticolo dentro si chiudono
    sea = ok & (a < -3) & (lum > 55)
    sea = ndi.binary_closing(sea, structure=disk(4))
    sea = fill_small_holes(sea, 5000 / (res * res))
    sea = ndi.binary_opening(sea, structure=disk(3))
    lab2, n2 = ndi.label(sea)
    sizes2 = ndi.sum(sea, lab2, range(1, n2 + 1)) * res * res
    sea = np.isin(lab2, 1 + np.flatnonzero(sizes2 > 20000))
    city = vectorize(built & ~sea, origin, res).simplify(4.0)
    water = vectorize(sea, origin, res).buffer(-1.5).buffer(1.5).simplify(2.0)
    valid = vectorize(ok, origin, res).buffer(-3).simplify(2.0)
    print(f"  Barcellona: città costruita {city.area / 1e6:.1f} km²; mare {water.area / 1e6:.2f} km²")
    fonte = "bcn1943: ricavata dalla pianta dell'Army Map Service raddrizzata"
    return [
        ({"kind": "costruito", "fonte": f"città costruita {fonte}"}, city),
        ({"kind": "acqua", "fonte": f"mare e porto {fonte}"}, water),
        ({"kind": "copertura", "fonte": "bcn1943: area coperta dalla pianta"}, valid),
        *extra,
    ]


VARSAVIA_BOX = [20.905, 52.170, 21.098, 52.298]
"""Varsavia: come VA_BOX di build.py."""


def varsavia() -> list[tuple[dict[str, Any], Geom]]:
    """Città costruita dalla pianta dell'insurrezione (settembre 1944): densità degli isolati grigi, anche sotto le
    tinte delle aree tenute dagli insorti."""
    res = 3.0
    rgb, ok, proj, origin = rectified("waw1944", VARSAVIA_BOX, res)
    lin = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    y = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # carta del dintorno (circa 60 m): il massimo locale, appena sfocato. Le tinte trasparenti moltiplicano carta e
    # isolati per lo stesso fattore, e il rapporto resta quello della carta bianca
    paper = ndi.uniform_filter(ndi.grey_dilation(y, size=(21, 21)), size=11)
    ratio = y / np.maximum(paper, 1e-3)
    # isolati: tra il nero delle scritte e la carta; l'apertura (circa 20 m) toglie linee, binari, puntinati e scritte
    blk = ndi.binary_opening(ok & (ratio > 0.2) & (ratio < 0.62), structure=disk(3))
    # costruito: almeno un quarto di isolati in una finestra di 150 m; poi si chiudono i varchi delle vie
    built = ok & (ndi.uniform_filter(blk.astype(np.float32), size=50) > 0.25)
    extra = hand("varsavia", proj)
    core = unary_union([g for p, g in extra if p["kind"] == "citta"])
    built |= rasterize(core, built.shape, origin, res)
    built = ndi.binary_closing(built, structure=disk(5))
    built = ndi.binary_opening(built, structure=disk(8))
    lab_, n = ndi.label(built)
    sizes = ndi.sum(built, lab_, range(1, n + 1)) * res * res
    built = np.isin(lab_, 1 + np.flatnonzero(sizes > 60000))
    built = fill_small_holes(built, 40000 / (res * res))
    city = vectorize(built, origin, res).simplify(4.0)
    valid = vectorize(ok, origin, res).buffer(-3).simplify(2.0)
    print(f"  Varsavia: città costruita {city.area / 1e6:.1f} km²")
    return [
        (
            {
                "kind": "costruito",
                "fonte": "città costruita waw1944: ricavata dalla pianta dell'insurrezione raddrizzata",
            },
            city,
        ),
        ({"kind": "copertura", "fonte": "waw1944: area coperta dalla pianta"}, valid),
        *extra,
    ]


DUBLINO_BOX = [-6.335, 53.312, -6.205, 53.378]
"""Dublino: come DU_BOX di build.py."""


def dublino() -> list[tuple[dict[str, Any], Geom]]:
    """Città costruita dalla pianta dell'Ordnance Survey (rilievo del 1906–08): gli isolati sono tratteggiati, le vie
    bianche. Conta quanto la pianta è più scura della carta intorno, in media su 45 m; il confine rosso del borough no.
    """
    res = 4.0
    rgb, ok, proj, origin = rectified("dublin1931", DUBLINO_BOX, res)
    _, a, _ = np.moveaxis(lab(rgb), -1, 0)
    lin = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    y = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    red = a > 15
    paper = ndi.uniform_filter(ndi.grey_dilation(np.where(red, 0, y), size=(15, 15)), size=9)
    dark = np.clip(1 - y / np.maximum(paper, 1e-3), 0, 1)
    dark[red] = 0
    # costruito: tratteggio fitto in una finestra di 45 m; l'apertura (circa 25 m) toglie le fasce lungo le strade di
    # campagna e i confini dei campi
    built = ok & (ndi.uniform_filter(dark, size=11) > 0.24)
    built = ndi.binary_opening(built, structure=disk(3))
    extra = hand("dublino", proj)
    core = unary_union([g for p, g in extra if p["kind"] == "citta"])
    built |= rasterize(core, built.shape, origin, res)
    built = ndi.binary_closing(built, structure=disk(3))
    lab_, n = ndi.label(built)
    sizes = ndi.sum(built, lab_, range(1, n + 1)) * res * res
    built = np.isin(lab_, 1 + np.flatnonzero(sizes > 20000))
    built = fill_small_holes(built, 20000 / (res * res))
    city = vectorize(built, origin, res).simplify(4.0)
    valid = vectorize(ok, origin, res).buffer(-3).simplify(2.0)
    print(f"  Dublino: città costruita {city.area / 1e6:.1f} km²")
    return [
        (
            {
                "kind": "costruito",
                "fonte": "città costruita dublin1931: ricavata dalla pianta dell'Ordnance Survey raddrizzata",
            },
            city,
        ),
        ({"kind": "copertura", "fonte": "dublin1931: area coperta dalla pianta"}, valid),
        *extra,
    ]


def polygonal(g: Geom) -> Geom:
    """Solo le parti poligonali (un'intersezione può lasciare linee e punti sui bordi)."""
    return unary_union([p for p in getattr(g, "geoms", [g]) if p.geom_type in ("Polygon", "MultiPolygon")])


BERLIN19_BOX = [13.326, 52.488, 13.447, 52.537]
"""Berlino 1919: dal Tiergarten alla stazione di Slesia, da Wedding a Kreuzberg (dove c'è la pianta di Straube)."""


def berlin1919() -> list[tuple[dict[str, Any], Geom]]:
    """Isolati e acque del 1910 dalla pianta di Straube (1:4000, dal WMS del Landesarchiv): le vie e le piazze sono
    gialle, i giardini verdi, l'acqua celeste; tutto il resto della carta coperta è isolato."""
    res = 2.0
    rgb, ok, proj, origin = wms_rectified("straube1910", BERLIN19_BOX, res)
    lum, a, b = np.moveaxis(lab(rgb), -1, 0)
    chroma = np.hypot(a, b)
    water = ok & (a < -5) & (b < 10) & (lum > 70)  # celeste verdino (i giardini hanno b* sopra 20)
    open_ = ok & (((chroma > 21) & (lum > 70)) | water)  # vie gialle, giardini verdi, acqua
    open_ = ndi.binary_closing(open_, structure=disk(2))  # le scritte e le linee dei binari nelle vie
    lab_, n = ndi.label(open_)
    sizes = ndi.sum(open_, lab_, range(1, n + 1)) * res * res
    big = sizes >= 3000  # le vie fanno una rete sola; le macchie dentro gli isolati restano agli isolati
    streets = np.isin(lab_, 1 + np.flatnonzero(big))
    blocks = ok & ~streets
    blocks = ndi.binary_opening(blocks, structure=disk(2))  # righe del reticolo e delle cornici dei fogli
    blocks = fill_small_holes(blocks, 2000 / (res * res))
    poly = vectorize(blocks, origin, res).buffer(-1.0, join_style="mitre").buffer(1.0, join_style="mitre")
    poly = poly.simplify(2.0)
    poly = unary_union([p for p in getattr(poly, "geoms", [poly]) if p.area > 200 and 2 * p.area / p.length > 8])
    water = ndi.binary_opening(ndi.binary_closing(water, structure=disk(3)), structure=disk(2))
    lab2, n2 = ndi.label(water)
    sizes2 = ndi.sum(water, lab2, range(1, n2 + 1)) * res * res
    water = np.isin(lab2, 1 + np.flatnonzero(sizes2 > 4000))
    wpoly = vectorize(water, origin, res).buffer(-1.0).buffer(1.0).simplify(2.0)
    valid = vectorize(ok, origin, res).buffer(-30).simplify(4.0)
    print(f"  Berlino 1919: {len(getattr(poly, 'geoms', [poly]))} isolati, {poly.area / 1e4:.0f} ha")
    fonte = "straube1910: ricavati dalla pianta di Straube (WMS del Landesarchiv)"
    return [
        ({"kind": "isolati", "fonte": f"isolati {fonte}"}, polygonal(poly.intersection(valid))),
        ({"kind": "acqua", "fonte": f"acque {fonte}"}, wpoly),
        ({"kind": "copertura", "fonte": "straube1910: area coperta dalla pianta"}, valid),
        *hand("berlin1919", proj),
    ]


def milano() -> list[tuple[dict[str, Any], Geom]]:
    """Solo le aree a mano: la pianta della SDUK è incisa a tratteggio, senza colori da classificare."""
    return hand("milano", proj_of({"city": "milano"}))


CITIES: dict[str, Callable[[], list[tuple[dict[str, Any], Geom]]]] = {
    "vienna": vienna,
    "berlin": berlin,
    "milano": milano,
    "napoli": napoli,
    "barcellona": barcellona,
    "varsavia": varsavia,
    "dublino": dublino,
    "berlin1919": berlin1919,
}
CITY_OF = {"berlin1919": "berlin"}
"""File di geo/hist/ che non hanno il nome della città (la proiezione è quella della città)."""


def write(city: str) -> None:
    feats = CITIES[city]()
    proj = proj_of({"city": CITY_OF.get(city, city)})
    lines = [
        json.dumps(
            {"type": "Feature", "properties": p, "geometry": rounded(to_lonlat(g, proj))},
            ensure_ascii=False,
            separators=(",", ":"),
        )
        for p, g in feats
    ]
    f = HIST / f"{city}.geojson"
    f.write_text('{"type":"FeatureCollection","features":[\n' + ",\n".join(lines) + "\n]}\n")
    print(f, f"{f.stat().st_size // 1024} KB")


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave hist", description=__doc__.split("\n\n")[0])
    ap.add_argument("city", nargs="+", choices=sorted(CITIES))
    for c in ap.parse_args(argv).city:
        write(c)


if __name__ == "__main__":
    main()
