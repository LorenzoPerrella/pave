"""Piante d'epoca: scaricare, georeferenziare, tagliare in tasselli, controllare.

    pave plans fetch [ID ...]          scarica le scansioni da Commons in geo/raw/plans/
    pave plans georef ID               punti di partenza (geo/gcp/ID.toml) -> modello (geo/gcp/ID.json)
    pave plans tiles [ID ...]          tasselli in web/public/tiles/ID/ per le tavole che usano la pianta
    pave plans preview ID [lon,lat,lon,lat]
                                       pianta raddrizzata con sopra gli isolati di riferimento in rosso
                                       (shots/plans/ID.jpg): per controllare l'allineamento a occhio

Le piante sono descritte in geo/plans.toml; le tavole scelgono la pianta con il campo plan di
geo/maps.json, e pianta e tavola devono stare nella stessa città (campo city, predefinito paris): i tasselli
sono nella proiezione della città. Dopo i tasselli va rilanciato `pave build`, che elenca i tasselli nei fondi.
"""

from __future__ import annotations

import math
import subprocess
import sys
import time
from typing import Any

import numpy as np
import shapely
from PIL import Image
from shapely.geometry import Polygon
from shapely.ops import unary_union

from pave.geo import georef as gr
from pave.geo.build import cached, era, fg_wall, load_maps, thiers
from pave.geo.proj import CITIES, Proj
from pave.geo.tiles import build_tiles, map_box
from pave.geo.types import Geom
from pave.images.commons import imageinfo
from pave.paths import GEO, RAW, SHOTS, UA

PLANS = GEO / "plans.toml"
# passate del raffinamento: metri per pixel, finestra in pixel, passo in metri, grado del polinomio,
# nettezza minima del picco, soglia di scarto (m), spostamento massimo accettato (m)
PASSES = [
    (6.0, 192, 500.0, 1, 1.3, 25.0, 400.0),
    (4.0, 192, 400.0, 2, 1.3, 15.0, 200.0),
    (3.0, 192, 300.0, 2, 1.3, 10.0, 100.0),
    (2.0, 192, 220.0, 3, 1.3, 8.0, 60.0),
    (1.5, 160, 140.0, 3, 1.3, 5.0, 30.0),
]


def plans() -> dict[str, dict[str, Any]]:
    return {k: v.raw for k, v in gr.load_plans(PLANS).items()}


def proj_of(cfg: dict[str, Any]) -> Proj:
    """Proiezione della città della pianta."""
    return CITIES[str(cfg.get("city", "paris"))]


def ref_blocks(cfg: dict[str, Any]) -> tuple[list[Geom], gr.Box]:
    e, year = cfg["ref"]
    west, south, east, north = cfg["area"]
    proj = proj_of(cfg)
    x0, y0 = proj.fwd(west, north)
    x1, y1 = proj.fwd(east, south)
    box = (x0, y0, x1, y1)
    inb = shapely.box(*box)
    return [b for b in era(str(e), int(year))["blocks"] if b.intersects(inb)], box


def fetch(ids: list[str]) -> None:
    cfg = plans()
    scans = {k: v for k, v in cfg.items() if v.get("kind", "scan") == "scan" and (not ids or k in ids)}
    info = imageinfo([v["commons"] for v in scans.values() if "commons" in v])
    for k, v in scans.items():
        dest = RAW / "plans" / v["file"]
        if dest.exists():
            print(f"{k}: già presente")
            continue
        # le scansioni che non sono su Commons hanno l'indirizzo diretto (url)
        page = info.get(v["commons"]) if "commons" in v else {"imageinfo": [{"url": v["url"]}]}
        if not page:
            print(f"{k}: file non trovato su Commons: {v['commons']}")
            continue
        url = page["imageinfo"][0]["url"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        print(f"{k}: scarico {url}")
        subprocess.run(["curl", "-sSfL", "-A", UA, "--retry", "5", "-o", str(dest), url], check=True)


def georef(pid: str) -> None:
    cfg = plans()[pid]
    t = time.time()
    im = Image.open(RAW / "plans" / cfg["file"]).convert("RGB")
    pyr = gr.Pyramid(im)
    xy, uv, names, sheets, masks = gr.load_gcp(GEO / "gcp" / f"{pid}.toml", proj_of(cfg))
    # con almeno 4 punti un'affine; con meno una similitudine, corretta poi dall'allineamento globale
    start = gr.similarity(xy, uv) if len(xy) < 4 else gr.fit_poly(xy, uv, 1)
    for n, r in zip(names, gr.residuals_m(start, xy, uv), strict=True):
        print(f"  punto di partenza {n}: {r:.0f} m")
    rects = sheets or [(0.0, 0.0, float(im.size[0]), float(im.size[1]))]
    model = gr.Model([gr.Sheet(r, start) for r in rects], im.size, masks)
    if cfg.get("refine", True) is False:
        # scansione già raddrizzata, o città troppo cambiata per confrontarla con gli isolati di oggi: vale il
        # polinomio dai punti scelti a mano (grado deg, predefinito 1), che restano i punti del modello
        deg = int(cfg.get("deg", 1))
        poly = gr.fit_poly(xy, uv, deg)
        r = gr.residuals_m(poly, xy, uv)
        loo = gr.loo_residuals_m(xy, uv, poly.deg)
        for n, a, b in zip(names, r, loo, strict=True):
            print(f"  {n}: {a:.1f} m (lasciandolo fuori {b:.1f} m)")
        model = gr.Model([gr.Sheet(rc, poly) for rc in rects], im.size, masks)
        kept0 = [gr.Match(float(a), float(b), float(c), float(d), 0.0) for (a, b), (c, d) in zip(xy, uv, strict=True)]
        rms0 = math.sqrt(float(np.mean(r**2)))
        rms_loo = math.sqrt(float(np.mean(loo**2)))
        print(
            f"{pid}: {len(xy)} punti scelti a mano, grado {poly.deg}, RMS {rms0:.1f} m, "
            f"lasciandone fuori uno {rms_loo:.1f} m"
        )
        extra = {"plan": pid, "refine": False, "loo_rms_m": round(rms_loo, 2)}
        (GEO / "gcp" / f"{pid}.json").write_text(gr.model_to_json(model, kept0, loo.tolist(), extra))
        return
    blocks, box = ref_blocks(cfg)
    if len(xy) < 4:
        model, sharp = gr.global_align(pyr, model, blocks, box)
        print(f"allineamento globale: nettezza {sharp:.2f}")
    kept: list[gr.Match] = []
    res: list[float] = []
    # deg in plans.toml limita il grado: con poche finestre fuori città un cubico si piega ai margini
    top = int(cfg.get("deg", 3))
    anchors = gr.load_anchors(GEO / "gcp" / f"{pid}.toml", proj_of(cfg))
    fixed = [gr.Match(x, y, u, v, 0.0, fixed=True) for _, x, y, u, v in anchors]
    for r, win, step, deg, min_sharp, floor_m, max_shift in PASSES:
        ref = gr.ref_raster(blocks, box, r)
        matches = gr.window_matches(pyr, model, ref, box, r, win, step, min_sharp, max_shift)
        print(f"passata a {r:g} m/px: {len(matches)} finestre" + (f" e {len(fixed)} punti fissi" if fixed else ""))
        model, kept, res = gr.refit(model, matches + fixed, min(deg, top), floor_m)
    for n, x, y, u, v in anchors:
        pu, pv, _ = model(np.array([x]), np.array([y]))
        k = model.sheets[0].poly.scale(x, y)
        print(f"  punto fisso {n}: {math.hypot(float(pu[0]) - u, float(pv[0]) - v) / k:.1f} m")
    rms = math.sqrt(float(np.mean(np.array(res) ** 2)))
    print(f"{pid}: {len(kept)} punti, RMS {rms:.1f} m ({time.time() - t:.0f} s)")
    (GEO / "gcp" / f"{pid}.json").write_text(gr.model_to_json(model, kept, res, {"plan": pid}))


def preview(pid: str, bbox: list[float] | None) -> None:
    cfg = plans()[pid]
    model = gr.model_from_json((GEO / "gcp" / f"{pid}.json").read_text())
    im = Image.open(RAW / "plans" / cfg["file"]).convert("RGB")
    pyr = gr.Pyramid(im)
    if bbox:
        cfg = {**cfg, "area": bbox}
    blocks, box = ref_blocks(cfg)
    res = max(1.0, (box[2] - box[0]) / 2400)
    warped, ok = gr.warp(pyr, model, box, res)
    out = np.where(ok[..., None], warped, 255).astype(np.uint8)
    ref = gr.ref_raster(blocks, box, res)
    edge = np.clip(ref / max(float(ref.max()), 1.0), 0, 1)[..., None]
    red = np.array([220, 0, 0], np.float32)
    out = (out * (1 - 0.8 * edge) + red * 0.8 * edge).astype(np.uint8)
    f = SHOTS / "plans" / f"{pid}{'-' + '_'.join(f'{c:g}' for c in bbox) if bbox else ''}.jpg"
    f.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(f, quality=85)
    print(f, f"{res:.1f} m/px")


def clip_area(cfg: dict[str, Any]) -> Geom | None:
    """Area utile della pianta in metri (clip in plans.toml): «fg» = dentro il muro dei Fermiers généraux,
    «thiers» = dentro la cinta di Thiers, «area» = dentro il riquadro area, più una fascia di buffer metri;
    fuori restano cartigli, tabelle e campagna disegnata a grandi linee."""
    clip = cfg.get("clip")
    if clip == "area":
        west, south, east, north = cfg["area"]
        return proj_of(cfg).box((west, south, east, north)).buffer(float(cfg.get("buffer", 0)), join_style="mitre")
    if clip == "thiers":
        return cached("thiers", thiers).buffer(float(cfg.get("buffer", 1000)))
    if clip != "fg":
        return None
    # il muro manca dove passa la Senna: si chiudono i varchi allargandolo di 300 m, si prende il buco
    # (l'interno ristretto di 300 m) e lo si riallarga di 300 m più la fascia voluta
    wall = unary_union(fg_wall()).buffer(300)
    ring = max(getattr(wall, "geoms", [wall]), key=lambda g: g.area)
    hole = max((Polygon(h) for h in ring.interiors), key=lambda g: g.area)
    return hole.buffer(300 + float(cfg.get("buffer", 150)))


def tiles(ids: list[str]) -> None:
    cfg = plans()
    maps = load_maps()
    for pid in ids or list(cfg):
        city = str(cfg[pid].get("city", "paris"))
        proj = CITIES[city]
        use = {k: m for k, m in maps.items() if m.get("plan") == pid}
        for k, m in use.items():
            if m.get("city", "paris") != city:
                raise SystemExit(f"{k}: tavola di {m.get('city', 'paris')}, pianta {pid} di {city}")
        boxes = [map_box(m["bbox"], proj) for m in use.values()]
        if not boxes:
            print(f"{pid}: nessuna tavola la usa")
            continue
        build_tiles(pid, cfg[pid], boxes, clip_area(cfg[pid]), proj)


def main(argv: list[str] | None = None) -> None:
    args = sys.argv[1:] if argv is None else argv
    if not args:
        print(__doc__)
        return
    cmd, rest = args[0], args[1:]
    if cmd == "fetch":
        fetch(rest)
    elif cmd == "georef" and rest:
        for pid in rest:
            georef(pid)
    elif cmd == "tiles":
        tiles(rest)
    elif cmd == "preview" and rest:
        bbox = [float(c) for c in rest[1].split(",")] if len(rest) > 1 else None
        preview(rest[0], bbox)
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
