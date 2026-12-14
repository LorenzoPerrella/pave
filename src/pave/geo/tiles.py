"""Tasselli delle piante d'epoca: web/public/tiles/<pianta>/<res>/<i>_<j>.webp

Griglia comune a tutte le tavole di una città, nella sua proiezione (pave.geo.proj.CITIES, metri):
il tassello (i, j) al livello res (metri per pixel) copre x in [i·T·res, (i+1)·T·res) e
y in [j·T·res, (j+1)·T·res), con T = 512 pixel. I livelli vanno da `finest` (in plans.toml)
raddoppiando. Si generano solo i tasselli che toccano le tavole della pianta (campo plan in
geo/maps.json) e che hanno qualcosa da mostrare.

Due sorgenti:
  scan  scansione georeferenziata (geo/gcp/<pianta>.json, da `pave plans georef`), campionata
        con interpolazione bilineare dal livello giusto della piramide;
  wms   servizio WMS (dell'IGN, data.geopf.fr, o un altro indicato da `url` in plans.toml, come
        l'ICGC per Barcellona): la proiezione delle tavole è lineare in lon/lat, quindi ogni tassello
        è una richiesta EPSG:4326 della sua bbox; le risposte restano in geo/raw/wms/ per non
        chiederle due volte.
"""

from __future__ import annotations

import io
import math
import time
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Any

import numpy as np
import requests
import shapely
from PIL import Image

from pave.geo.georef import Model, Pyramid, grid, model_from_json
from pave.geo.proj import PARIS, Proj
from pave.geo.types import Geom
from pave.paths import GEO, PUBLIC, RAW, UA

T = 512
TILES = PUBLIC / "tiles"
WMS = "https://data.geopf.fr/wms-r"


def res_key(res: float) -> str:
    """Nome della cartella del livello: 1, 2, 0.5…"""
    return f"{res:g}"


def levels(finest: float, widest_m: float) -> list[float]:
    """Livelli da finest raddoppiando finché una tavola larga widest_m sta in circa 1000 pixel."""
    out = [finest]
    while out[-1] * 1000 < widest_m:
        out.append(out[-1] * 2)
    return out


def tile_box(i: int, j: int, res: float) -> tuple[float, float, float, float]:
    s = T * res
    return (i * s, j * s, (i + 1) * s, (j + 1) * s)


def tiles_for(box: tuple[float, float, float, float], res: float) -> Iterator[tuple[int, int]]:
    """Indici dei tasselli che toccano il rettangolo box (metri)."""
    s = T * res
    for j in range(math.floor(box[1] / s), math.ceil(box[3] / s)):
        for i in range(math.floor(box[0] / s), math.ceil(box[2] / s)):
            yield i, j


def map_box(bbox: list[float], proj: Proj = PARIS) -> tuple[float, float, float, float]:
    x0, y0 = proj.fwd(bbox[0], bbox[3])
    x1, y1 = proj.fwd(bbox[2], bbox[1])
    return (x0, y0, x1, y1)


def render_scan(pyr: Pyramid, model: Model, i: int, j: int, res: float, clip: Geom | None) -> Image.Image | None:
    """Tassello RGBA dalla scansione; None se nessun pixel cade nella pianta (e nell'area utile clip)."""
    box = tile_box(i, j, res)
    if clip is not None and not clip.intersects(shapely.box(*box)):
        return None
    gx, gy = grid(box, res)
    u, v, ok = model(gx, gy)
    if clip is not None:
        ok &= shapely.contains_xy(clip, gx, gy)
    if not ok.any():
        return None
    c = model.sheets[0].poly.scale(float(gx.mean()), float(gy.mean())) * res
    rgb = np.clip(pyr.sample(u, v, c), 0, 255).astype(np.uint8)
    a = np.where(ok, 255, 0).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, a]), "RGBA")


def render_wms(
    plan: str, cfg: dict[str, Any], i: int, j: int, res: float, session: requests.Session, proj: Proj = PARIS
) -> Image.Image | None:
    """Tassello dal WMS della pianta (url in plans.toml, se no l'IGN; EPSG:4326, ordine lat,lon), dalla cache.

    Sopra wms_max metri per pixel il tassello si ricompone dai 2^k × 2^k tasselli del livello wms_max."""
    top = float(cfg.get("wms_max", math.inf))
    if res > top:
        f = round(res / top)
        sub = [[render_wms(plan, cfg, i * f + u, j * f + v, top, session, proj) for u in range(f)] for v in range(f)]
        if all(t is None for row in sub for t in row):
            return None
        big = Image.new("RGBA", (T * f, T * f), (0, 0, 0, 0))
        for v, row in enumerate(sub):
            for u, t in enumerate(row):
                if t is not None:
                    big.paste(t, (u * T, v * T))
        return big.resize((T, T), Image.Resampling.LANCZOS)
    cache = RAW / "wms" / plan / res_key(res) / f"{i}_{j}.png"
    if not cache.exists():
        x0, y0, x1, y1 = tile_box(i, j, res)
        west, north = proj.inv(x0, y0)
        east, south = proj.inv(x1, y1)
        params = {
            "SERVICE": "WMS",
            "VERSION": "1.3.0",
            "REQUEST": "GetMap",
            "CRS": "EPSG:4326",
            "STYLES": "",
            "FORMAT": cfg.get("format", "image/png"),
            "LAYERS": cfg["layer"],
            "BBOX": f"{south:.7f},{west:.7f},{north:.7f},{east:.7f}",
            "WIDTH": str(T),
            "HEIGHT": str(T),
            "TRANSPARENT": "TRUE",
        }
        for attempt in range(6):
            r = session.get(cfg.get("url", WMS), params=params, timeout=120)
            if r.status_code in (429, 500, 502, 503, 504):
                time.sleep(3 * 2**attempt)
                continue
            r.raise_for_status()
            if not r.headers.get("Content-Type", "").startswith("image/"):
                raise RuntimeError(f"WMS {plan} {i},{j}: {r.text[:300]}")
            break
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(r.content)
        time.sleep(0.15)
    im = Image.open(io.BytesIO(cache.read_bytes())).convert("RGBA")
    a = np.asarray(im)
    if a[..., 3].max() == 0:
        return None
    return im


def write_tile(im: Image.Image, path: Path, quality: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    a = np.asarray(im)
    if a[..., 3].min() == 255:
        im = im.convert("RGB")
    im.save(path, "WEBP", quality=quality, method=6)


def existing(plan: str) -> dict[float, set[tuple[int, int]]]:
    """Tasselli già scritti, per livello."""
    out: dict[float, set[tuple[int, int]]] = {}
    root = TILES / plan
    if not root.exists():
        return out
    for d in root.iterdir():
        if d.is_dir():
            out[float(d.name)] = {(int(a), int(b)) for a, b in (f.stem.split("_") for f in d.glob("*.webp"))}
    return out


def build_tiles(
    plan: str,
    cfg: dict[str, Any],
    boxes: list[tuple[float, float, float, float]],
    clip: Geom | None = None,
    proj: Proj = PARIS,
    render: Callable[[int, int, float], Image.Image | None] | None = None,
) -> None:
    """Scrive i tasselli della pianta per le tavole che la usano (boxes in metri, nella proiezione proj).

    Con render (i, j, res) -> tassello i tasselli vengono da lì invece che dalla scansione o dal WMS:
    è il rilievo ombreggiato (pave.geo.relief)."""
    widest = max(b[2] - b[0] for b in boxes)
    lv = levels(float(cfg.get("finest", 1)), widest)
    quality = int(cfg.get("quality", 72))
    out = TILES / plan
    kind = cfg.get("kind", "scan")
    pyr: Pyramid | None = None
    model: Model | None = None
    session = requests.Session()
    session.headers["User-Agent"] = UA
    if kind == "scan" and render is None:
        model = model_from_json((GEO / "gcp" / f"{plan}.json").read_text())
        im = Image.open(RAW / "plans" / cfg["file"]).convert("RGB")
        pyr = Pyramid(im)
    old = existing(plan)
    for res in lv:
        want = sorted({t for b in boxes for t in tiles_for(b, res)})
        n = 0
        for i, j in want:
            f = out / res_key(res) / f"{i}_{j}.webp"
            if render is not None:
                tile = render(i, j, res)
            elif pyr is not None and model is not None:
                tile = render_scan(pyr, model, i, j, res, clip)
            else:
                tile = render_wms(plan, cfg, i, j, res, session, proj)
            if tile is None:
                f.unlink(missing_ok=True)
                continue
            write_tile(tile, f, quality)
            n += 1
        # tasselli di una generazione precedente non più richiesti
        for i, j in old.get(res, set()) - set(want):
            (out / res_key(res) / f"{i}_{j}.webp").unlink(missing_ok=True)
        size = sum(p.stat().st_size for p in (out / res_key(res)).glob("*.webp")) if n else 0
        print(f"  {plan} {res_key(res)} m/px: {n} tasselli, {size / 1e6:.1f} MB")
    for res in set(old) - set(lv):
        for p in (out / res_key(res)).glob("*.webp"):
            p.unlink()
        (out / res_key(res)).rmdir()
