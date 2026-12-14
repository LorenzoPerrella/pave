"""Rilievo ombreggiato delle tavole: web/public/tiles/<rilievo>/<res>/<i>_<j>.webp

    pave relief [ID ...]           quote, ombreggiatura e tasselli dei rilievi di geo/relief.toml
    pave relief --preview ID       solo l'ombreggiatura intera in shots/relief/ID.png, per guardarla

Da un modello digitale del terreno (DTM: il suolo senza edifici né alberi) per città:
  ign  RGE ALTI dell'IGN dal WMS della Géoplateforme, con le quote in float32 (image/x-bil), in EPSG:4326;
  wcs  un servizio WCS 2.0.1 che risponde con un GeoTIFF nel suo sistema (TINITALY, IDEE, GUGiK); la
       georeferenziazione si legge dai tag del GeoTIFF, senza GDAL.
Le risposte restano in geo/raw/relief/ per non chiederle due volte.

Le quote si ricampionano su una griglia regolare nella proiezione della città (la stessa delle tavole e delle
piante), si smussano (sigma: via trincee, riporti e rumore del terreno di oggi; restano colline e scarpate)
e si ombreggiano con la luce da nord-ovest, alta 45°. Il tassello è nero dove il versante è in ombra e bianco
dove prende luce, con l'opacità che cresce con lo scarto dal piano: il piano è trasparente, e il rilievo sta
bene sul tema chiaro come sullo scuro. La griglia dei tasselli è quella delle piante (pave.geo.tiles).
"""

from __future__ import annotations

import argparse
import io
import math
import time
import tomllib
import warnings
from typing import Any

import numpy as np
import numpy.typing as npt
import requests
from PIL import Image, TiffImagePlugin
from pyproj import Transformer
from scipy import ndimage

from pave.geo.build import load_maps
from pave.geo.proj import CITIES, Proj
from pave.geo.tiles import T, build_tiles, map_box
from pave.paths import GEO, RAW, SHOTS, UA

F = npt.NDArray[np.float64]
RELIEF = GEO / "relief.toml"
CACHE = RAW / "relief"
WMS = "https://data.geopf.fr/wms-r"
AZIMUTH = 315.0  # luce da nord-ovest, come nelle carte
ALTITUDE = 45.0
MARGIN = 400.0  # m oltre le tavole: lo smussamento non deve vedere il bordo
CHUNK = 1800  # pixel di griglia per richiesta, per lato
GAIN_SHADOW = 1.9
GAIN_LIGHT = 1.3
CAP = 0.5


def reliefs() -> dict[str, dict[str, Any]]:
    return tomllib.loads(RELIEF.read_text())


# ---------------------------------------------------------------- GeoTIFF senza GDAL
class Raster:
    """Una griglia di quote con la sua georeferenziazione: il centro del pixel (c, r) sta in
    (x0 + (c + 0.5)·sx, y0 − (r + 0.5)·sy) nel sistema crs."""

    def __init__(self, z: F, x0: float, y0: float, sx: float, sy: float, crs: int) -> None:
        self.z, self.x0, self.y0, self.sx, self.sy, self.crs = z, x0, y0, sx, sy, crs

    def sample(self, x: F, y: F) -> F:
        """Quote nei punti (x, y) del suo sistema, bilineari; NaN fuori e vicino ai vuoti."""
        c = (x - self.x0) / self.sx - 0.5
        r = (self.y0 - y) / self.sy - 0.5
        out: F = ndimage.map_coordinates(self.z, [r, c], order=1, mode="constant", cval=np.nan)
        return out


def read_geotiff(data: bytes, crs: int) -> Raster:
    """Quote e georeferenziazione di un GeoTIFF: ModelTransformation (34264) o tiepoint (33922) e scala (33550);
    pixel come area (predefinito) o come punto (GeoKey 1025 = 2); nodata dal tag GDAL 42113."""
    im = Image.open(io.BytesIO(data))
    if not isinstance(im, TiffImagePlugin.TiffImageFile):
        raise ValueError("la risposta non è un TIFF")
    z = np.asarray(im, dtype=np.float64).copy()
    tags = im.tag_v2
    if 34264 in tags:
        m = tags[34264]
        sx, x0, sy, y0 = float(m[0]), float(m[3]), -float(m[5]), float(m[7])
    else:
        sc, tp = tags[33550], tags[33922]
        sx, sy = float(sc[0]), float(sc[1])
        x0 = float(tp[3]) - float(tp[0]) * sx
        y0 = float(tp[4]) + float(tp[1]) * sy
    keys = tags.get(34735)
    if keys:
        for k in range(4, len(keys), 4):
            if keys[k] == 1025 and keys[k + 3] == 2:  # pixel come punto: l'angolo è mezzo pixel prima
                x0 -= sx / 2
                y0 += sy / 2
    nodata = tags.get(42113)
    if nodata is not None:
        z[z == float(str(nodata).strip("\x00"))] = np.nan
    z[z < -1000] = np.nan
    return Raster(z, x0, y0, sx, sy, crs)


# ---------------------------------------------------------------- sorgenti
def get(session: requests.Session, url: str, params: list[tuple[str, str]], kind: str) -> bytes:
    for attempt in range(6):
        try:
            r = session.get(url, params=params, timeout=300)
        except requests.ConnectionError:  # il GUGiK a volte chiude la connessione: si riprova
            time.sleep(3 * 2**attempt)
            continue
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(3 * 2**attempt)
            continue
        r.raise_for_status()
        if not r.headers.get("Content-Type", "").startswith(kind):
            raise RuntimeError(f"{url}: {r.headers.get('Content-Type')} {r.text[:300]}")
        return r.content
    raise RuntimeError(f"{url}: troppi tentativi")


def fetch_chunk(
    rid: str, cfg: dict[str, Any], n: int, box: tuple[float, float, float, float], size: tuple[int, int]
) -> Raster:
    """Le quote di un riquadro lon/lat (ovest, sud, est, nord), dalla cache o dal servizio."""
    west, south, east, north = box
    session = requests.Session()
    session.headers["User-Agent"] = UA
    if cfg["source"] == "ign":
        w, h = size
        f = CACHE / rid / f"{n}.bil"
        if not f.exists():
            params = [
                ("SERVICE", "WMS"),
                ("VERSION", "1.3.0"),
                ("REQUEST", "GetMap"),
                ("CRS", "EPSG:4326"),
                ("STYLES", ""),
                ("FORMAT", "image/x-bil;bits=32"),
                ("LAYERS", cfg["layer"]),
                ("BBOX", f"{south:.7f},{west:.7f},{north:.7f},{east:.7f}"),
                ("WIDTH", str(w)),
                ("HEIGHT", str(h)),
            ]
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(get(session, cfg.get("url", WMS), params, "image/x-bil"))
            time.sleep(1.2)  # la Géoplateforme concede una richiesta al secondo
        z = np.frombuffer(f.read_bytes(), dtype="<f4").astype(np.float64).reshape(h, w).copy()
        z[z < -1000] = np.nan
        return Raster(z, west, north, (east - west) / w, (north - south) / h, 4326)
    # WCS: il riquadro nel sistema della copertura, con un margine
    crs = int(cfg["crs"])
    tr = Transformer.from_crs(4326, crs, always_xy=True)
    lons = np.array([west, east, west, east, (west + east) / 2, (west + east) / 2, west, east])
    lats = np.array([south, south, north, north, south, north, (south + north) / 2, (south + north) / 2])
    xs, ys = tr.transform(lons, lats)
    pad_x = (xs.max() - xs.min()) * 0.03
    pad_y = (ys.max() - ys.min()) * 0.03
    ax, ay = cfg["axes"]
    f = CACHE / rid / f"{n}.tif"
    if not f.exists():
        params = [
            ("SERVICE", "WCS"),
            ("VERSION", "2.0.1"),
            ("REQUEST", "GetCoverage"),
            ("COVERAGEID", cfg["coverage"]),
            ("FORMAT", "image/tiff"),
            ("SUBSET", f"{ax}({xs.min() - pad_x:.7f},{xs.max() + pad_x:.7f})"),
            ("SUBSET", f"{ay}({ys.min() - pad_y:.7f},{ys.max() + pad_y:.7f})"),
        ]
        if "scale" in cfg:
            params.append(("SCALEFACTOR", str(cfg["scale"])))
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(get(session, cfg["url"], params, "image/tiff"))
        time.sleep(0.5)
    return read_geotiff(f.read_bytes(), crs)


# ---------------------------------------------------------------- griglia, smussamento, ombreggiatura
class Grid:
    """Griglia delle quote nella proiezione della città: pixel (c, r) con il centro in
    (x0 + (c + 0.5)·res, y0 + (r + 0.5)·res), y verso sud."""

    def __init__(self, proj: Proj, box: tuple[float, float, float, float], res: float) -> None:
        self.proj, self.res = proj, res
        self.x0 = math.floor(box[0] / res) * res
        self.y0 = math.floor(box[1] / res) * res
        self.w = math.ceil((box[2] - self.x0) / res)
        self.h = math.ceil((box[3] - self.y0) / res)

    def lonlat(self, r0: int, r1: int, c0: int, c1: int) -> tuple[F, F]:
        """Lon e lat dei centri dei pixel nelle righe r0:r1 e colonne c0:c1 (la proiezione è lineare)."""
        x = self.x0 + (np.arange(c0, c1) + 0.5) * self.res
        y = self.y0 + (np.arange(r0, r1) + 0.5) * self.res
        xx, yy = np.meshgrid(x, y)
        return self.proj.lon0 + xx / self.proj.kx, self.proj.lat0 - yy / self.proj.ky


def elevation(rid: str, cfg: dict[str, Any], grid: Grid) -> F:
    """Le quote sulla griglia, a pezzi di chunk × chunk pixel (CHUNK, se relief.toml non dice altro); NaN dove
    il modello non ha dati (il mare) e, con zmin, sotto quella quota (i vuoti che un servizio riempie di zeri)."""
    z = np.full((grid.h, grid.w), np.nan)
    n = 0
    step = int(cfg.get("chunk", CHUNK))
    for r0 in range(0, grid.h, step):
        for c0 in range(0, grid.w, step):
            r1, c1 = min(grid.h, r0 + step), min(grid.w, c0 + step)
            lon, lat = grid.lonlat(r0, r1, c0, c1)
            dlon = grid.res / grid.proj.kx
            dlat = grid.res / grid.proj.ky
            box = (
                float(lon.min()) - dlon,
                float(lat.min()) - dlat,
                float(lon.max()) + dlon,
                float(lat.max()) + dlat,
            )
            src = fetch_chunk(rid, cfg, n, box, (c1 - c0 + 2, r1 - r0 + 2))
            n += 1
            if src.crs == 4326 or src.crs == 4258:  # ETRS89 e WGS84 coincidono a questa scala
                x, y = lon, lat
            else:
                x, y = Transformer.from_crs(4326, src.crs, always_xy=True).transform(lon, lat)
            if "zmin" in cfg:
                src.z[src.z < float(cfg["zmin"])] = np.nan
            z[r0:r1, c0:c1] = src.sample(np.asarray(x), np.asarray(y))
            part = z[r0:r1, c0:c1]
            gap = np.isnan(part).mean()
            if gap < 1:
                print(f"  {rid}: pezzo {n}, quote {np.nanmin(part):.0f}–{np.nanmax(part):.0f} m, vuoti {gap:.1%}")
            else:
                print(f"  {rid}: pezzo {n} vuoto")
    return z


def smooth(z: F, sigma_px: float) -> F:
    """Smussamento gaussiano che ignora i vuoti (convoluzione normalizzata)."""
    ok = ~np.isnan(z)
    num = ndimage.gaussian_filter(np.where(ok, z, 0.0), sigma_px)
    den = ndimage.gaussian_filter(ok.astype(np.float64), sigma_px)
    out: F = np.where((den > 0.3) & ok, num / np.maximum(den, 1e-9), np.nan)
    return out


def shade(z: F, res: float, exag: float) -> F:
    """Scarto dell'ombreggiatura dal piano: negativo in ombra, positivo in luce, 0 in piano, NaN nei vuoti.
    Le righe vanno verso sud, le colonne verso est."""
    gy, gx = np.gradient(z * exag, res)
    de, dn = gx, -gy  # pendenza verso est e verso nord
    az = math.radians(AZIMUTH)
    alt = math.radians(ALTITUDE)
    lx, ly, lz = math.cos(alt) * math.sin(az), math.cos(alt) * math.cos(az), math.sin(alt)
    lit = (-de * lx - dn * ly + lz) / np.sqrt(de * de + dn * dn + 1.0)
    out: F = lit - lz
    return out


def rgba(d: F) -> Image.Image:
    """Tassello dallo scarto: nero con opacità crescente in ombra, bianco in luce, trasparente in piano."""
    d = np.nan_to_num(d, nan=0.0)
    a = np.where(d < 0, np.clip(-d * GAIN_SHADOW, 0, CAP), np.clip(d * GAIN_LIGHT, 0, CAP * 0.6))
    v = np.where(d < 0, 0, 255).astype(np.uint8)
    al = np.round(a * 255).astype(np.uint8)
    return Image.fromarray(np.dstack([v, v, v, al]), "RGBA")


def pyramid(d: F, levels: int) -> list[F]:
    """Lo scarto alla risoluzione della griglia e dimezzato levels volte (media dei 2×2, senza i vuoti)."""
    out = [d]
    for _ in range(levels):
        a = out[-1]
        h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2
        b = a[:h, :w].reshape(h // 2, 2, w // 2, 2)
        with warnings.catch_warnings(), np.errstate(invalid="ignore"):
            warnings.simplefilter("ignore", RuntimeWarning)  # i 2×2 tutti vuoti restano NaN
            m = np.nanmean(b, axis=(1, 3)) if np.isnan(b).any() else b.mean(axis=(1, 3))
        out.append(m)
    return out


def tile_render(grid: Grid, pyr: list[F]) -> Any:
    """Funzione (i, j, res) -> tassello per pave.geo.tiles.build_tiles."""

    def render(i: int, j: int, res: float) -> Image.Image | None:
        k = 0
        while k + 1 < len(pyr) and grid.res * 2 ** (k + 1) <= res + 1e-9:
            k += 1
        rk = grid.res * 2**k
        u = (i * T * res + (np.arange(T) + 0.5) * res - grid.x0) / rk - 0.5
        v = (j * T * res + (np.arange(T) + 0.5) * res - grid.y0) / rk - 0.5
        uu, vv = np.meshgrid(u, v)
        d = ndimage.map_coordinates(pyr[k], [vv, uu], order=1, mode="constant", cval=np.nan)
        im = rgba(d)
        if np.asarray(im)[..., 3].max() < 4:
            return None
        return im

    return render


# ---------------------------------------------------------------- comando
def users(rid: str) -> list[str]:
    return [k for k, m in load_maps().items() if m.get("relief") == rid]


def compute(rid: str, cfg: dict[str, Any]) -> tuple[Grid, F, list[tuple[float, float, float, float]]]:
    maps = load_maps()
    ids = users(rid)
    if not ids:
        raise SystemExit(f"{rid}: nessuna tavola lo usa (campo relief in geo/maps.json)")
    proj = CITIES[str(cfg["city"])]
    boxes = []
    for k in ids:
        if maps[k].get("city", "paris") != cfg["city"]:
            raise SystemExit(f"{k} è di {maps[k].get('city', 'paris')}, il rilievo {rid} di {cfg['city']}")
        boxes.append(map_box(maps[k]["bbox"], proj))
    union = (
        min(b[0] for b in boxes) - MARGIN,
        min(b[1] for b in boxes) - MARGIN,
        max(b[2] for b in boxes) + MARGIN,
        max(b[3] for b in boxes) + MARGIN,
    )
    grid = Grid(proj, union, float(cfg["res"]))
    print(f"{rid}: {len(ids)} tavole, griglia {grid.w}×{grid.h} a {grid.res:g} m")
    z = elevation(rid, cfg, grid)
    zs = smooth(z, float(cfg["sigma"]) / grid.res)
    return grid, shade(zs, grid.res, float(cfg["z"])), boxes


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave relief", description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("ids", nargs="*", help="rilievi di geo/relief.toml (predefinito: tutti)")
    ap.add_argument("--preview", action="store_true", help="solo l'ombreggiatura intera in shots/relief/")
    a = ap.parse_args(argv)
    cfgs = reliefs()
    for rid in a.ids or list(cfgs):
        cfg = cfgs[rid]
        grid, d, boxes = compute(rid, cfg)
        if a.preview:
            out = SHOTS / "relief" / f"{rid}.png"
            out.parent.mkdir(parents=True, exist_ok=True)
            bg = Image.new("RGBA", (grid.w, grid.h), (244, 239, 228, 255))
            bg.alpha_composite(rgba(d))
            bg.convert("RGB").save(out)
            print(f"  {out}")
            continue
        widest = max(b[2] - b[0] for b in boxes)
        n = 0
        while grid.res * 2 ** (n + 1) <= widest / 1000:
            n += 1
        build_tiles(rid, cfg, boxes, proj=grid.proj, render=tile_render(grid, pyramid(d, n + 1)))
    print("ora: pave build (le tavole elencano i tasselli del rilievo)")
