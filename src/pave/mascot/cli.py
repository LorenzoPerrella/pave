"""`pave mascotte`: la guida del sito, Pavé, dal rendering 3D ai file del sito.

    pave mascotte fetch      scarica da Commons la foto della grana (geo/raw/mascotte/)
    pave mascotte            rende le due pietre (berretto in testa e in mano), se non sono già in
                             geo/raw/mascotte/, e scrive web/public/mascotte/: testa.webp, mano.webp,
                             pose.js (i tratti delle pose) e icona.png (favicon e logo); poi il foglio di
                             controllo shots/mascotte/pose.png
    pave mascotte --render   rifà anche i rendering (qualche minuto)

La grana viene dal trofeo della Paris-Roubaix Challenge 2019 (foto di Julien Massa, CC0).
"""

from __future__ import annotations

import argparse
import base64
import io
import json
from pathlib import Path
from typing import Any

import numpy as np
import numpy.typing as npt
from PIL import Image

from pave.images.commons import FREE, imageinfo, metadata, text
from pave.images.fetch import curl
from pave.mascot.scene import render
from pave.mascot.strokes import POSES, base_of, draw
from pave.paths import MASCOT, RAW, SHOTS

SRC = RAW / "mascotte"
TEX_FILE = "File:Trophée du Paris-Roubaix Challenge 2019.jpg"
TEX = SRC / "roubaix.jpg"
TEX_W = 1280  # il ritaglio della grana (scene.TEX_BOX) è in pixel della miniatura da 1280
WIDTH = 1200  # larghezza di calcolo; l'immagine esce a metà
BASES = ("testa", "mano")
ICON = 64
U8 = npt.NDArray[np.uint8]


def fetch() -> None:
    """Scarica la miniatura da 1280 px della foto, se la licenza è libera."""
    SRC.mkdir(parents=True, exist_ok=True)
    ii = imageinfo([TEX_FILE], TEX_W)[TEX_FILE]["imageinfo"][0]
    lic = text(metadata(ii).get("LicenseShortName"))
    if not FREE.match(lic):
        raise SystemExit(f"{TEX_FILE}: licenza non ammessa ({lic})")
    err = curl(str(ii["thumburl"]).split("?")[0], TEX)
    if err:
        raise SystemExit(f"{TEX_FILE}: {err}")
    w = Image.open(TEX).width
    if w != TEX_W:
        raise SystemExit(f"{TEX}: larga {w} px invece di {TEX_W}")
    print(f"{TEX} ({lic})")


def rendered(base: str, again: bool) -> tuple[U8, dict[str, Any]]:
    """Il rendering di una base, dalla cache di geo/raw/mascotte/ o rifatto."""
    png, meta = SRC / f"render-{base}.png", SRC / f"render-{base}.json"
    if again or not png.exists() or not meta.exists():
        if not TEX.exists():
            raise SystemExit(f"manca {TEX}: pave mascotte fetch")
        print(f"rendering {base}", flush=True)
        r = render(base == "testa", WIDTH, TEX)
        Image.fromarray(r.rgba, "RGBA").save(png)
        meta.write_text(json.dumps(r.meta))
    return np.asarray(Image.open(png).convert("RGBA")), json.loads(meta.read_text())


def faded(im: U8) -> U8:
    """Ombra a terra sfumata verso i bordi dell'immagine (al bordo sarebbe tagliata di netto)."""
    f = im.astype(np.float32)
    a = f[..., 3]
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]).astype(np.float32)
    ramp = np.clip(edge / (w * 0.16), 0, 1)
    ramp = ramp * ramp * (3 - 2 * ramp)
    f[..., 3] = np.where(a > 250, a, a * ramp * 0.85)
    out: U8 = np.round(f).astype(np.uint8)
    return out


def solo(im: U8) -> U8:
    """Solo la figura, senza l'ombra a terra (per l'icona)."""
    o = im.copy()
    o[..., 3] = np.where(im[..., 3] > 250, im[..., 3], 0)
    return o


def bbox(im: U8, thr: int) -> tuple[int, int, int, int]:
    ys, xs = np.where(im[..., 3] > thr)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def figure(pose: dict[str, Any], href: str, img: list[int], size: int | None = None) -> str:
    """SVG completo di una posa (per il foglio di controllo e per l'icona)."""
    x, y, w, h = pose["vb"]
    dim = f' width="{size}" height="{size}"' if size else f' width="{w}" height="{h}"'
    return (
        f'<svg viewBox="{x} {y} {w} {h}"{dim}><image href="{href}" x="{img[0]}" y="{img[1]}" '
        f'width="{img[2]}" height="{img[3]}"/>{pose["s"]}</svg>'
    )


def data_uri(im: U8) -> str:
    buf = io.BytesIO()
    Image.fromarray(im, "RGBA").save(buf, "PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def browser_shots(icon_html: str, sheet: Path) -> None:
    """Icona (sfondo trasparente) e foglio di controllo, fotografati con Chromium."""
    from playwright.sync_api import sync_playwright

    from pave.qa.shots import launch

    with sync_playwright() as p:
        b = launch(p)
        page = b.new_page(viewport={"width": 200, "height": 200})
        page.set_content(icon_html)
        page.locator("#ic").screenshot(path=str(MASCOT / "icona.png"), omit_background=True)
        page = b.new_page(viewport={"width": 1400, "height": 800})
        page.goto(sheet.as_uri())
        page.wait_for_load_state("load")
        page.screenshot(path=str(sheet.with_suffix(".png")), full_page=True)
        b.close()


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave mascotte", description=__doc__.split("\n\n")[0] if __doc__ else "")
    ap.add_argument("what", nargs="?", choices=["fetch"], help="fetch: scarica la foto della grana")
    ap.add_argument("--render", action="store_true", help="rifà i rendering 3D anche se sono in cache")
    a = ap.parse_args(argv)
    if a.what == "fetch":
        fetch()
        return
    MASCOT.mkdir(parents=True, exist_ok=True)
    (SHOTS / "mascotte").mkdir(parents=True, exist_ok=True)
    imgs: dict[str, list[int]] = {}
    metas: dict[str, dict[str, Any]] = {}
    boxes: dict[str, tuple[int, int, int, int]] = {}
    solos: dict[str, tuple[U8, list[int]]] = {}
    for base in BASES:
        im, meta = rendered(base, a.render)
        f = faded(im)
        x0, y0, x1, y1 = bbox(f, 2)
        Image.fromarray(f[y0:y1, x0:x1], "RGBA").save(MASCOT / f"{base}.webp", "WEBP", quality=82, method=6)
        imgs[base] = [x0, y0, x1 - x0, y1 - y0]
        metas[base] = meta
        boxes[base] = bbox(f, 14)
        s = solo(im)
        sx0, sy0, sx1, sy1 = bbox(s, 2)
        solos[base] = (s[sy0:sy1, sx0:sx1], [sx0, sy0, sx1 - sx0, sy1 - sy0])
    poses = {n: draw(n, metas[base_of(n)], boxes[base_of(n)]) for n in POSES}
    data = {"img": imgs, "pose": poses}
    js = f"self.PAVE_MASCOTTE={json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n"
    (MASCOT / "pose.js").write_text(js)
    print(f"{MASCOT / 'pose.js'}: {len(js) // 1024} KB")

    # icona: la posa «ferma», senza ombra, in un quadrato trasparente
    s_im, s_box = solos["testa"]
    icon = figure(poses["ferma"], data_uri(s_im), s_box, ICON).replace("PVID", "ic")
    icon_html = (
        f"<style>html,body{{margin:0;background:transparent}}#ic{{width:{ICON}px;height:{ICON}px}}</style>"
        f"<div id=ic>{icon}</div>"
    )
    # foglio di controllo: tutte le pose, su carta chiara e scura
    srcs = {b: (MASCOT / f"{b}.webp").as_uri() for b in BASES}
    row = "".join(
        f"<figure>{figure(poses[n], srcs[poses[n]['b']], imgs[poses[n]['b']]).replace('PVID', f'{t}{n}')}"
        f"<figcaption>{n}</figcaption></figure>"
        for t in ("l", "d")
        for n in POSES
    )
    sheet = (
        "<style>body{margin:0;font:14px sans-serif;display:grid;grid-template-columns:repeat(6,1fr)}"
        "figure{margin:0;padding:12px;background:#f3f1ea;text-align:center}figure svg{width:200px;height:auto}"
        "figure:nth-child(n+7){background:#1b1d22;color:#ddd}</style>" + row
    )
    out = SHOTS / "mascotte" / "pose.html"
    out.write_text(sheet)
    browser_shots(icon_html, out)
    print(f"{MASCOT}: {', '.join(sorted(p.name for p in MASCOT.iterdir()))}")
