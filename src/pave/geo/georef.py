"""Georeferenziazione delle piante d'epoca scansionate.

Il modello va dai metri della proiezione della città della pianta (pave.geo.proj.CITIES, campo city di
geo/plans.toml: x verso est, y verso sud) ai pixel della scansione: un polinomio per foglio. Le piante in
più fogli (il Verniquet è riprodotto in 3×2 fogli, montati con strisce bianche in mezzo) hanno un polinomio
per ogni foglio.

1. Punti di partenza scelti a mano in geo/gcp/<pianta>.toml: bastano 2–5 luoghi riconoscibili.
2. Allineamento globale: la scansione, raddrizzata col modello di partenza, si confronta a bassa
   risoluzione con i contorni degli isolati di riferimento (ALPAGE 1791, Vasserot 1810–36, OSM),
   provando piccole variazioni di scala e rotazione; vince la correlazione di fase più netta.
3. Raffinamento a finestre: su una griglia di finestre, sempre più piccole, lo spostamento che
   massimizza la correlazione di fase dà un nuovo punto; il polinomio di ogni foglio si ricalcola
   scartando i punti anomali.

Il risultato (coefficienti, punti, residui in metri) si scrive in geo/gcp/<pianta>.json, che
`pave plans tiles` usa per i tasselli.
"""

from __future__ import annotations

import json
import math
import tomllib
from collections.abc import Iterable, Sequence
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np
import numpy.typing as npt
from PIL import Image, ImageDraw
from scipy import ndimage

from pave.geo.proj import PARIS, Proj
from pave.geo.types import Geom

F64 = npt.NDArray[np.float64]
F32 = npt.NDArray[np.float32]
U8 = npt.NDArray[np.uint8]
Rect = tuple[float, float, float, float]
Box = tuple[float, float, float, float]  # x0, y0, x1, y1 in metri

Image.MAX_IMAGE_PIXELS = None


# ---------------------------------------------------------------- polinomi
def monomials(x: F64, y: F64, deg: int) -> F64:
    """Colonne x^i y^j con i + j <= deg."""
    cols = [x**i * y**j for i in range(deg + 1) for j in range(deg + 1 - i)]
    return np.stack(cols, axis=-1)


@dataclass
class Poly:
    """Polinomio (x, y) metri -> (u, v) pixel; le coordinate sono centrate e scalate per la stabilità."""

    deg: int
    norm: tuple[float, float, float]
    cu: F64
    cv: F64

    def __call__(self, x: F64, y: F64) -> tuple[F64, F64]:
        cx, cy, s = self.norm
        m = monomials((np.asarray(x, np.float64) - cx) / s, (np.asarray(y, np.float64) - cy) / s, self.deg)
        return m @ self.cu, m @ self.cv

    def scale(self, x: float, y: float) -> float:
        """Pixel per metro nel punto (media geometrica dei due assi)."""
        h = 10.0
        u0, v0 = self(np.array([x, x + h, x]), np.array([y, y, y + h]))
        det = (u0[1] - u0[0]) * (v0[2] - v0[0]) - (u0[2] - u0[0]) * (v0[1] - v0[0])
        return math.sqrt(abs(float(det))) / h

    def to_json(self) -> dict[str, Any]:
        return {"deg": self.deg, "norm": list(self.norm), "u": self.cu.tolist(), "v": self.cv.tolist()}

    @staticmethod
    def from_json(d: dict[str, Any]) -> Poly:
        n = d["norm"]
        return Poly(int(d["deg"]), (n[0], n[1], n[2]), np.array(d["u"], np.float64), np.array(d["v"], np.float64))


def fit_poly(xy: F64, uv: F64, deg: int, w: F64 | None = None) -> Poly:
    """Minimi quadrati, pesati con w se c'è; il grado scende se i punti non bastano."""
    need = {1: 3, 2: 8, 3: 14}
    while deg > 1 and len(xy) < need[deg]:
        deg -= 1
    if len(xy) < 3:
        raise ValueError(f"servono almeno 3 punti, ce ne sono {len(xy)}")
    cx, cy = (float(c) for c in xy.mean(axis=0))
    s = max(float(xy.std(axis=0).max()), 1.0)
    m = monomials((xy[:, 0] - cx) / s, (xy[:, 1] - cy) / s, deg)
    sw = np.ones(len(xy)) if w is None else np.sqrt(w)
    cu = np.linalg.lstsq(m * sw[:, None], uv[:, 0] * sw, rcond=None)[0]
    cv = np.linalg.lstsq(m * sw[:, None], uv[:, 1] * sw, rcond=None)[0]
    return Poly(deg, (cx, cy, s), cu, cv)


def similarity(xy: F64, uv: F64) -> Poly:
    """Scala, rotazione e traslazione (4 parametri), anche da due soli punti; come Poly di grado 1."""
    a = np.zeros((2 * len(xy), 4))
    b = np.zeros(2 * len(xy))
    a[0::2] = np.c_[xy[:, 0], -xy[:, 1], np.ones(len(xy)), np.zeros(len(xy))]
    a[1::2] = np.c_[xy[:, 1], xy[:, 0], np.zeros(len(xy)), np.ones(len(xy))]
    b[0::2], b[1::2] = uv[:, 0], uv[:, 1]
    p, q, tu, tv = np.linalg.lstsq(a, b, rcond=None)[0]
    # monomi di grado 1 nell'ordine di monomials: 1, y, x
    return Poly(1, (0.0, 0.0, 1.0), np.array([tu, -q, p]), np.array([tv, p, q]))


def residuals_m(poly: Poly, xy: F64, uv: F64) -> F64:
    """Distanza in metri tra i pixel previsti e quelli misurati."""
    u, v = poly(xy[:, 0], xy[:, 1])
    k = poly.scale(float(xy[:, 0].mean()), float(xy[:, 1].mean()))
    return np.asarray(np.hypot(u - uv[:, 0], v - uv[:, 1]) / k, np.float64)


def loo_residuals_m(xy: F64, uv: F64, deg: int) -> F64:
    """Errore di ogni punto previsto dal polinomio calcolato senza di lui (leave-one-out): misura onesta della
    precisione quando i punti sono pochi e il polinomio potrebbe adattarsi troppo."""
    out = np.zeros(len(xy))
    for i in range(len(xy)):
        keep = np.arange(len(xy)) != i
        poly = fit_poly(xy[keep], uv[keep], deg)
        out[i] = residuals_m(poly, xy[i : i + 1], uv[i : i + 1])[0]
    return out


def robust_fit(
    xy: F64, uv: F64, deg: int, floor_m: float = 6.0, w: F64 | None = None, fixed: npt.NDArray[np.bool_] | None = None
) -> tuple[Poly, npt.NDArray[np.bool_]]:
    """Fit con scarto iterativo dei punti oltre max(3 × deviazione robusta, floor_m) metri; i punti fixed (con
    peso w) restano sempre."""
    keep = np.ones(len(xy), bool)
    ww = np.ones(len(xy)) if w is None else w
    fx = np.zeros(len(xy), bool) if fixed is None else fixed
    poly = fit_poly(xy, uv, deg, ww)
    for _ in range(12):
        poly = fit_poly(xy[keep], uv[keep], deg, ww[keep])
        r = residuals_m(poly, xy, uv)
        lim = max(3 * 1.4826 * float(np.median(r[keep & ~fx] if (keep & ~fx).any() else r[keep])), floor_m)
        new = (r <= lim) | fx
        if new.sum() < 3 or (new == keep).all():
            break
        keep = new
    return poly, keep


# ---------------------------------------------------------------- modello a fogli
@dataclass
class Sheet:
    rect: Rect  # pixel della scansione: x0, y0, x1, y1
    poly: Poly


@dataclass
class Model:
    """Metri -> pixel della scansione, foglio per foglio; mask: zone della scansione da non usare."""

    sheets: list[Sheet]
    size: tuple[int, int]
    masks: list[list[tuple[float, float]]] = field(default_factory=list)
    _mask: U8 | None = None

    MASK_STEP = 8

    def mask_img(self) -> U8:
        if self._mask is None:
            w, h = self.size
            k = self.MASK_STEP
            im = Image.new("L", (w // k + 1, h // k + 1), 0)
            d = ImageDraw.Draw(im)
            for poly in self.masks:
                d.polygon([(x / k, y / k) for x, y in poly], fill=1)
            self._mask = np.asarray(im, np.uint8)
        return self._mask

    def __call__(self, x: F64, y: F64, tol: float = 6.0) -> tuple[F64, F64, npt.NDArray[np.bool_]]:
        """Pixel (u, v) e validità: il punto cade in un foglio (con tolleranza tol px) e fuori dalle maschere."""
        best = np.full(np.shape(x), -np.inf)
        u = np.zeros(np.shape(x))
        v = np.zeros(np.shape(x))
        for sh in self.sheets:
            su, sv = sh.poly(x, y)
            x0, y0, x1, y1 = sh.rect
            margin = np.minimum(np.minimum(su - x0, x1 - su), np.minimum(sv - y0, y1 - sv))
            take = margin > best
            u = np.where(take, su, u)
            v = np.where(take, sv, v)
            best = np.where(take, margin, best)
        ok = best >= -tol
        w, h = self.size
        ok &= (u >= 0) & (v >= 0) & (u < w) & (v < h)
        if self.masks:
            m = self.mask_img()
            k = self.MASK_STEP
            iu = np.clip((u / k).astype(np.intp), 0, m.shape[1] - 1)
            iv = np.clip((v / k).astype(np.intp), 0, m.shape[0] - 1)
            ok &= m[iv, iu] == 0
        return u, v, ok

    def sheet_of(self, u: F64, v: F64) -> npt.NDArray[np.intp]:
        """Indice del foglio che contiene il pixel (u, v), -1 se nessuno."""
        out = np.full(np.shape(u), -1, np.intp)
        for i, sh in enumerate(self.sheets):
            x0, y0, x1, y1 = sh.rect
            out[(u >= x0) & (u < x1) & (v >= y0) & (v < y1) & (out < 0)] = i
        return out


# ---------------------------------------------------------------- immagini
def sample(img: npt.NDArray[Any], u: F64, v: F64) -> F32:
    """Campionamento bilineare in coordinate continue (il pixel j copre [j, j+1))."""
    h, w = img.shape[:2]
    uu = np.clip(np.asarray(u) - 0.5, 0, w - 1.0001)
    vv = np.clip(np.asarray(v) - 0.5, 0, h - 1.0001)
    j0 = uu.astype(np.intp)
    i0 = vv.astype(np.intp)
    fx = (uu - j0).astype(np.float32)
    fy = (vv - i0).astype(np.float32)
    if img.ndim == 3:
        fx, fy = fx[..., None], fy[..., None]
    a = img[i0, j0].astype(np.float32)
    b = img[i0, j0 + 1].astype(np.float32)
    c = img[i0 + 1, j0].astype(np.float32)
    d = img[i0 + 1, j0 + 1].astype(np.float32)
    top = a + (b - a) * fx
    bot = c + (d - c) * fx
    out: F32 = top + (bot - top) * fy
    return out


class Pyramid:
    """La scansione e le sue riduzioni di 2, 4, 8… (filtro a box), per campionare senza aliasing."""

    def __init__(self, im: Image.Image, levels: int = 6) -> None:
        self.size = im.size
        self.levels: list[U8] = []
        cur = im
        for _ in range(levels):
            self.levels.append(np.asarray(cur))
            if min(cur.size) < 512:
                break
            cur = cur.reduce(2)

    def pick(self, px_per_out: float) -> int:
        """Livello con pixel non più grandi di quelli d'uscita (px_per_out pixel della scansione per pixel)."""
        k = math.floor(math.log2(max(px_per_out, 1.0)))
        return max(0, min(k, len(self.levels) - 1))

    def sample(self, u: F64, v: F64, px_per_out: float) -> F32:
        k = self.pick(px_per_out)
        f = 2.0**k
        return sample(self.levels[k], u / f, v / f)


def grid(box: Box, res: float) -> tuple[F64, F64]:
    """Centri dei pixel di una griglia di passo res metri che copre box."""
    x0, y0, x1, y1 = box
    nx = max(1, round((x1 - x0) / res))
    ny = max(1, round((y1 - y0) / res))
    xs = x0 + (np.arange(nx) + 0.5) * res
    ys = y0 + (np.arange(ny) + 0.5) * res
    gx, gy = np.meshgrid(xs, ys)
    return gx, gy


def warp(pyr: Pyramid, model: Model, box: Box, res: float, rows: int = 256) -> tuple[F32, npt.NDArray[np.bool_]]:
    """Scansione raddrizzata sulla griglia di box (passo res metri), a blocchi di righe; più la validità."""
    gx, gy = grid(box, res)
    c = model.sheets[0].poly.scale((box[0] + box[2]) / 2, (box[1] + box[3]) / 2) * res
    shape = gx.shape
    out: F32 | None = None
    ok = np.zeros(shape, bool)
    for r0 in range(0, shape[0], rows):
        u, v, k = model(gx[r0 : r0 + rows], gy[r0 : r0 + rows])
        s = pyr.sample(u, v, c)
        if out is None:
            out = np.zeros(shape + s.shape[2:], np.float32)
        out[r0 : r0 + rows] = s
        ok[r0 : r0 + rows] = k
    assert out is not None
    return out, ok


def gray(a: F32) -> F32:
    return a if a.ndim == 2 else a @ np.array([0.299, 0.587, 0.114], np.float32)


def blur(a: F32, r: float) -> F32:
    """Sfocatura gaussiana di deviazione r pixel."""
    out: F32 = ndimage.gaussian_filter(a.astype(np.float32), r, mode="nearest")
    return out


def scan_edges(img: F32, res: float) -> F32:
    """Tratti della scansione: scuro locale (passa-alto) e bordi tra campiture di colore diverso."""
    g = gray(img)
    dark = 255.0 - g
    hp = np.clip(dark - blur(dark, max(2.0, 12 / res)), 0, None)
    gy, gx = np.gradient(blur(g, 0.8))
    e = hp + 0.5 * np.hypot(gx, gy)
    return blur(e, 0.7)


def scan_fill(img: F32, res: float) -> F32:
    """Campiture: quanto è scuro o colorato il pixel rispetto alla carta (gli isolati colorati delle piante
    dell'Ottocento, le vie restano chiare); scritte e tratti sottili si attenuano con una sfocatura."""
    g = gray(img)
    sat = img.max(axis=2) - img.min(axis=2) if img.ndim == 3 else np.zeros_like(g)
    f = (255.0 - g) + 0.7 * sat
    f = blur(f, max(1.0, 2.5 / res))
    return f - blur(f, max(4.0, 80 / res))


def ref_raster(blocks: Iterable[Geom], box: Box, res: float, fill: bool = False) -> F32:
    """Contorni (o campiture, con fill) degli isolati di riferimento su una griglia di passo res metri."""
    x0, y0, x1, y1 = box
    w = max(1, round((x1 - x0) / res))
    h = max(1, round((y1 - y0) / res))
    im = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(im)
    width = max(1, round(3 / res))

    def px(c: Sequence[tuple[float, float]]) -> list[tuple[float, float]]:
        return [((x - x0) / res, (y - y0) / res) for x, y, *_ in c]

    for b in blocks:
        for p in getattr(b, "geoms", [b]):
            if p.is_empty or p.geom_type != "Polygon":
                continue
            if fill:
                d.polygon(px(p.exterior.coords), fill=255)
                for ring in p.interiors:
                    d.polygon(px(ring.coords), fill=0)
            else:
                for ring in [p.exterior, *p.interiors]:
                    d.line(px(ring.coords), fill=255, width=width)
    a = blur(np.asarray(im, np.float32), max(1.0, 2.5 / res) if fill else 0.8)
    return a - blur(a, max(4.0, 80 / res)) if fill else a


# ---------------------------------------------------------------- correlazione
def hann(n: int, m: int) -> F32:
    return np.outer(np.hanning(n), np.hanning(m)).astype(np.float32)


def phase_corr(a: F32, b: F32) -> tuple[float, float, float]:
    """Spostamento (dx, dy) tale che a(p + d) ≈ b(p), e nettezza del picco (rapporto col secondo picco)."""
    w = hann(*a.shape)
    fa = np.fft.rfft2((a - a.mean()) * w)
    fb = np.fft.rfft2((b - b.mean()) * w)
    cross = fa * np.conj(fb)
    cross /= np.abs(cross) ** 0.75 + 1e-6
    r = np.fft.irfft2(cross, s=a.shape)
    r = blur(r.astype(np.float32), 1.0)
    h, wd = r.shape
    i, j = np.unravel_index(int(np.argmax(r)), r.shape)
    peak = float(r[i, j])

    # sotto-pixel: parabola sui vicini
    def sub(c0: float, cm: float, cp: float) -> float:
        den = cm - 2 * c0 + cp
        return 0.0 if den == 0 else 0.5 * (cm - cp) / den

    dy = i + sub(peak, float(r[(i - 1) % h, j]), float(r[(i + 1) % h, j]))
    dx = j + sub(peak, float(r[i, (j - 1) % wd]), float(r[i, (j + 1) % wd]))
    if dy > h / 2:
        dy -= h
    if dx > wd / 2:
        dx -= wd
    # secondo picco fuori da un intorno del primo
    q = r.copy()
    rr = max(3, h // 32)
    for di in range(-rr, rr + 1):
        q[(i + di) % h, [(j + dj) % wd for dj in range(-rr, rr + 1)]] = -np.inf
    second = float(q.max())
    sharp = peak / second if second > 0 else 10.0
    return float(dx), float(dy), sharp


@dataclass
class Match:
    x: float
    y: float
    u: float
    v: float
    sharp: float
    fixed: bool = False


ANCHOR_W = 5.0
"""Peso di un punto fisso (anchors in geo/gcp/<pianta>.toml) rispetto a una finestra."""


def window_matches(
    pyr: Pyramid,
    model: Model,
    ref: F32,
    ref_box: Box,
    res: float,
    win: int,
    step_m: float,
    min_sharp: float,
    max_shift_m: float = 1e9,
    fill: bool = False,
) -> list[Match]:
    """Per ogni finestra di win pixel (passo step_m metri) con abbastanza contorni, il punto corrispondente."""
    x0, y0, _, _ = ref_box
    warped, ok = warp(pyr, model, ref_box, res)
    edges = scan_fill(warped, res) if fill else scan_edges(warped, res)
    h, w = ref.shape
    out: list[Match] = []
    step = max(8, round(step_m / res))
    half = win // 2
    thr = float(np.percentile(np.abs(ref), 75))
    for ci in range(half, h - half + 1, step):
        for cj in range(half, w - half + 1, step):
            sl = (slice(ci - half, ci + half), slice(cj - half, cj + half))
            rw = ref[sl]
            if (np.abs(rw) > thr).mean() < 0.04 or ok[sl].mean() < 0.9:
                continue
            dx, dy, sharp = phase_corr(edges[sl], rw)
            if sharp < min_sharp or max(abs(dx), abs(dy)) > half * 0.8 or math.hypot(dx, dy) * res > max_shift_m:
                continue
            x = x0 + (cj + 0.0) * res
            y = y0 + (ci + 0.0) * res
            u, v, valid = model(np.array([x + dx * res]), np.array([y + dy * res]))
            if valid[0]:
                out.append(Match(x, y, float(u[0]), float(v[0]), sharp))
    return out


def refit(model: Model, matches: list[Match], deg: int, floor_m: float) -> tuple[Model, list[Match], list[float]]:
    """Ricalcola il polinomio di ogni foglio dai punti che vi cadono; restituisce i punti tenuti e i residui."""
    xy = np.array([[m.x, m.y] for m in matches], np.float64)
    uv = np.array([[m.u, m.v] for m in matches], np.float64)
    fixed = np.array([m.fixed for m in matches], bool)
    w = np.where(fixed, ANCHOR_W, 1.0)
    which = model.sheet_of(uv[:, 0], uv[:, 1])
    sheets: list[Sheet] = []
    kept: list[Match] = []
    res: list[float] = []
    for i, sh in enumerate(model.sheets):
        sel = np.flatnonzero(which == i)
        if len(sel) < 3:
            print(f"  foglio {i}: {len(sel)} punti, tengo il modello precedente")
            sheets.append(sh)
            continue
        poly, keep = robust_fit(xy[sel], uv[sel], deg, floor_m, w[sel], fixed[sel])
        r = residuals_m(poly, xy[sel][keep], uv[sel][keep])
        print(
            f"  foglio {i}: {keep.sum()}/{len(sel)} punti, grado {poly.deg}, "
            f"RMS {math.sqrt(float(np.mean(r**2))):.1f} m, max {float(r.max()):.1f} m"
        )
        sheets.append(Sheet(sh.rect, poly))
        kept += [matches[j] for j in sel[keep]]
        res += r.tolist()
    return Model(sheets, model.size, model.masks), kept, res


# ---------------------------------------------------------------- allineamento globale
def perturb(poly: Poly, cx: float, cy: float, scale: float, rot_deg: float, tx: float, ty: float) -> Poly:
    """Poly di grado 1 composto con una similitudine intorno a (cx, cy) in metri."""
    a = math.radians(rot_deg)
    ca, sa = math.cos(a) * scale, math.sin(a) * scale
    # p' = c + R s (p - c) + t
    u0, v0 = poly(np.array([cx + tx]), np.array([cy + ty]))
    ux, vx = poly(np.array([cx + tx + ca]), np.array([cy + ty + sa]))
    uy, vy = poly(np.array([cx + tx - sa]), np.array([cy + ty + ca]))
    du_x, dv_x = float(ux[0] - u0[0]), float(vx[0] - v0[0])
    du_y, dv_y = float(uy[0] - u0[0]), float(vy[0] - v0[0])
    # u = u0 + du_x (x - cx) + du_y (y - cy), in monomi (1, y, x) senza normalizzazione
    cu = np.array([u0[0] - du_x * cx - du_y * cy, du_y, du_x])
    cv = np.array([v0[0] - dv_x * cx - dv_y * cy, dv_y, dv_x])
    return Poly(1, (0.0, 0.0, 1.0), cu, cv)


def global_align(
    pyr: Pyramid, model: Model, blocks: list[Geom], box: Box, res: float = 8.0, fill: bool = False
) -> tuple[Model, float]:
    """Prova scale ±6% e rotazioni ±4°, con la traslazione dalla correlazione di fase su tutta l'area."""
    ref = ref_raster(blocks, box, res, fill)
    feat = scan_fill if fill else scan_edges
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    base = model.sheets[0].poly
    best: tuple[float, Poly] | None = None
    for s in np.linspace(0.94, 1.06, 7):
        for rot in np.linspace(-4, 4, 9):
            p = perturb(base, cx, cy, float(s), float(rot), 0.0, 0.0)
            m = Model([Sheet((0, 0, *model.size), p)], model.size, model.masks)
            warped, _ = warp(pyr, m, box, res)
            dx, dy, sharp = phase_corr(feat(warped, res), ref)
            if best is None or sharp > best[0]:
                a = math.radians(float(rot))
                ca, sa = math.cos(a) * float(s), math.sin(a) * float(s)
                tx, ty = (ca * dx - sa * dy) * res, (sa * dx + ca * dy) * res
                best = (sharp, perturb(base, cx, cy, float(s), float(rot), tx, ty))
    assert best is not None
    sharp, poly = best
    return Model([Sheet(sh.rect, poly) for sh in model.sheets], model.size, model.masks), sharp


# ---------------------------------------------------------------- configurazione
@dataclass
class PlanCfg:
    id: str
    raw: dict[str, Any]

    @property
    def kind(self) -> str:
        return str(self.raw.get("kind", "scan"))

    @property
    def city(self) -> str:
        return str(self.raw.get("city", "paris"))


def load_plans(path: Path) -> dict[str, PlanCfg]:
    d = tomllib.loads(path.read_text())
    return {k: PlanCfg(k, v) for k, v in d.items() if isinstance(v, dict)}


def load_gcp(path: Path, proj: Proj = PARIS) -> tuple[F64, F64, list[str], list[Rect], list[list[tuple[float, float]]]]:
    """Punti di partenza (metri nella proiezione proj, pixel, nomi), fogli e maschere da geo/gcp/<pianta>.toml."""
    d = tomllib.loads(path.read_text())
    names: list[str] = []
    xy: list[tuple[float, float]] = []
    uv: list[tuple[float, float]] = []
    for name, u, v, lon, lat in d["points"]:
        names.append(str(name))
        xy.append(proj.fwd(float(lon), float(lat)))
        uv.append((float(u), float(v)))
    sheets = [tuple(float(c) for c in r) for r in d.get("sheets", [])]
    masks = [[(float(p[0]), float(p[1])) for p in poly] for poly in d.get("masks", [])]
    return (
        np.array(xy, np.float64),
        np.array(uv, np.float64),
        names,
        [(r[0], r[1], r[2], r[3]) for r in sheets],
        masks,
    )


def load_anchors(path: Path, proj: Proj = PARIS) -> list[tuple[str, float, float, float, float]]:
    """Punti fissi di geo/gcp/<pianta>.toml (anchors: [nome, x, y, lon, lat]), in metri e pixel: entrano in ogni
    passata del raffinamento con peso ANCHOR_W, dove gli isolati di oggi non servono (spianate, parchi)."""
    d = tomllib.loads(path.read_text())
    out: list[tuple[str, float, float, float, float]] = []
    for name, u, v, lon, lat in d.get("anchors", []):
        x, y = proj.fwd(float(lon), float(lat))
        out.append((str(name), x, y, float(u), float(v)))
    return out


def model_to_json(model: Model, matches: list[Match], residuals: list[float], extra: dict[str, Any]) -> str:
    r = np.array(residuals) if residuals else np.zeros(1)
    d = {
        **extra,
        "size": list(model.size),
        "rms_m": round(float(np.sqrt(np.mean(r**2))), 2),
        "p90_m": round(float(np.percentile(r, 90)), 2),
        "max_m": round(float(r.max()), 2),
        "n": len(matches),
        "sheets": [{"rect": list(sh.rect), **sh.poly.to_json()} for sh in model.sheets],
        "masks": [[list(p) for p in poly] for poly in model.masks],
        "points": [[round(m.x, 1), round(m.y, 1), round(m.u, 1), round(m.v, 1)] for m in matches],
    }
    return json.dumps(d, ensure_ascii=False, indent=None, separators=(",", ":")) + "\n"


def model_from_json(text: str) -> Model:
    d = json.loads(text)
    sheets = [Sheet((s["rect"][0], s["rect"][1], s["rect"][2], s["rect"][3]), Poly.from_json(s)) for s in d["sheets"]]
    masks = [[(p[0], p[1]) for p in poly] for poly in d.get("masks", [])]
    return Model(sheets, (d["size"][0], d["size"][1]), masks)
