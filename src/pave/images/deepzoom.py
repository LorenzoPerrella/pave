"""Piramide Deep Zoom (DZI) di un'immagine, per la vista grande con OpenSeadragon.

Livelli da 0 (1 px) a L = ceil(log2(lato lungo)); al livello l l'immagine è ridotta di 2^(L-l).
Tasselli di TILE px più OVERLAP px di bordo verso i vicini, in web/public/dz/<id>/<l>/<colonna>_<riga>.jpg.
La descrizione (larghezza, altezza, tassello, bordo) va in images.gen.json: OpenSeadragon la riceve
come oggetto e non deve leggere nessun file .dzi, così la vista funziona anche da file://.
"""

from __future__ import annotations

import math
import shutil
from pathlib import Path
from typing import TypedDict

from PIL import Image

TILE, OVERLAP, QUALITY = 510, 1, 80


class Dzi(TypedDict):
    """Quello che serve a OpenSeadragon per costruire la sorgente DZI."""

    w: int
    h: int
    ts: int
    ov: int


def max_level(w: int, h: int) -> int:
    return math.ceil(math.log2(max(w, h, 1)))


def level_size(w: int, h: int, level: int, top: int) -> tuple[int, int]:
    s = 2.0 ** (level - top)
    return max(1, math.ceil(w * s)), max(1, math.ceil(h * s))


def tile_box(c: int, r: int, w: int, h: int, ts: int = TILE, ov: int = OVERLAP) -> tuple[int, int, int, int]:
    """Riquadro (x0, y0, x1, y1) del tassello (c, r) su un livello largo w e alto h, con il bordo."""
    x0, y0 = c * ts - (ov if c else 0), r * ts - (ov if r else 0)
    return x0, y0, min((c + 1) * ts + ov, w), min((r + 1) * ts + ov, h)


def build(im: Image.Image, out: Path, ts: int = TILE, ov: int = OVERLAP, quality: int = QUALITY) -> Dzi:
    """Scrive la piramide in out/ (prima la svuota) e ne restituisce la descrizione."""
    im = im.convert("RGB")
    w, h = im.size
    if out.exists():
        shutil.rmtree(out)
    top = max_level(w, h)
    cur = im
    for level in range(top, -1, -1):
        lw, lh = level_size(w, h, level, top)
        if cur.size != (lw, lh):
            cur = cur.resize((lw, lh), Image.Resampling.LANCZOS)
        d = out / str(level)
        d.mkdir(parents=True)
        for c in range(math.ceil(lw / ts)):
            for r in range(math.ceil(lh / ts)):
                tile = cur.crop(tile_box(c, r, lw, lh, ts, ov))
                tile.save(d / f"{c}_{r}.jpg", "JPEG", quality=quality, optimize=True)
    return {"w": w, "h": h, "ts": ts, "ov": ov}
