"""Pavé in 3D: raymarching di campi di distanza in numpy, con la grana di un pavé vero proiettata sopra.

La scena è una pietra squadrata e smussata (deformata da un rumore frattale, con scheggiature sugli spigoli e la
faccia davanti consumata) e un berretto frigio di lana con la coccarda, in testa o in mano. Viso e braccia non
sono qui: li disegna `strokes` sopra il rendering, nella prospettiva della camera che `render` restituisce.
La luce viene da sinistra in alto; l'ombra a terra cade su un piano invisibile e resta nel canale alfa.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import numpy.typing as npt
from PIL import Image
from scipy import ndimage as ndi

A = npt.NDArray[np.float32]
F32 = np.float32
RNG = np.random.default_rng(11)
LAT = RNG.random((32, 32, 32)).astype(F32)

# ---------------------------------------------------------------- rumore


def vnoise(p: A) -> A:
    """Rumore di valore 3D in [-1, 1], interpolazione trilineare levigata; p: (N, 3)."""
    i = np.floor(p).astype(np.int32)
    f = (p - i).astype(F32)
    f = f * f * (3 - 2 * f)
    a, b = i & 31, (i + 1) & 31
    x0, y0, z0 = a[:, 0], a[:, 1], a[:, 2]
    x1, y1, z1 = b[:, 0], b[:, 1], b[:, 2]
    fx, fy, fz = f[:, 0], f[:, 1], f[:, 2]
    c00 = LAT[x0, y0, z0] * (1 - fx) + LAT[x1, y0, z0] * fx
    c10 = LAT[x0, y1, z0] * (1 - fx) + LAT[x1, y1, z0] * fx
    c01 = LAT[x0, y0, z1] * (1 - fx) + LAT[x1, y0, z1] * fx
    c11 = LAT[x0, y1, z1] * (1 - fx) + LAT[x1, y1, z1] * fx
    c0 = c00 * (1 - fy) + c10 * fy
    c1 = c01 * (1 - fy) + c11 * fy
    out: A = ((c0 * (1 - fz) + c1 * fz) * 2 - 1).astype(F32)
    return out


def fbm(p: A, octaves: int = 3, lac: float = 2.03, gain: float = 0.5) -> A:
    """Rumore frattale: somma di ottave di vnoise."""
    s = np.zeros(len(p), F32)
    amp, q = 1.0, p
    for _ in range(octaves):
        s += F32(amp) * vnoise(q)
        q = (q * F32(lac) + F32(17.3)).astype(F32)
        amp *= gain
    return s


# ---------------------------------------------------------------- primitive

Vec = tuple[float, float, float]


def length(v: A) -> A:
    out: A = np.sqrt(np.einsum("ij,ij->i", v, v))
    return out


def vec(v: Vec | A) -> A:
    return np.asarray(v, F32)


def sd_round_box(p: A, b: Vec, r: float) -> A:
    q = np.abs(p) - (vec(b) - F32(r))
    out: A = length(np.maximum(q, 0)) + np.minimum(q.max(axis=1), 0) - F32(r)
    return out


def sd_sphere(p: A, c: Vec | A, r: float) -> A:
    out: A = length(p - vec(c)) - F32(r)
    return out


def smin(a: A, b: A, k: float) -> A:
    """Unione morbida."""
    h = np.clip(0.5 + 0.5 * (b - a) / F32(k), 0, 1).astype(F32)
    out: A = b * (1 - h) + a * h - F32(k) * h * (1 - h)
    return out


def smax(a: A, b: A, k: float) -> A:
    """Intersezione morbida."""
    return -smin(-a, -b, k)


def bezier(pts: list[Vec], t: A) -> A:
    p = np.asarray(pts, F32)
    u = 1 - t
    out: A = (
        (u**3)[:, None] * p[0]
        + (3 * u * u * t)[:, None] * p[1]
        + (3 * u * t * t)[:, None] * p[2]
        + (t**3)[:, None] * p[3]
    )
    return out


def rot_x(a: float) -> A:
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], F32)


def rot_z(a: float) -> A:
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], F32)


def unit(v: Vec) -> A:
    a = vec(v)
    out: A = a / F32(np.linalg.norm(a))
    return out


# ---------------------------------------------------------------- la scena

STONE_B: Vec = (0.50, 0.44, 0.42)
# scheggiature: (normale, distanza) sugli spigoli
CHIPS = [
    (unit(n), F32(o))
    for n, o in (
        ((-0.55, 0.62, 0.56), 0.60),
        ((0.62, 0.66, -0.42), 0.62),
        ((0.70, -0.45, 0.55), 0.66),
        ((-0.60, -0.55, -0.58), 0.68),
        ((0.05, 0.72, 0.69), 0.585),
        ((0.74, 0.08, 0.67), 0.625),
    )
]

# berretto: dorso lungo una curva di Bézier, base tagliata, risvolto, coccarda
CAP_SPINE: list[Vec] = [(0.03, 0.34, -0.03), (0.06, 0.88, -0.06), (-0.26, 1.04, 0.12), (-0.52, 0.62, 0.24)]
CAP_T = np.linspace(0, 1, 16).astype(F32)
CAP_PTS = bezier(CAP_SPINE, CAP_T)
CAP_R = (0.47 * (1 - CAP_T) ** 1.25 + 0.065 * CAP_T).astype(F32)
CA = float(np.radians(30))
COCK_C = vec((0.425 * np.sin(CA), 0.60, 0.425 * np.cos(CA)))
COCK_N = unit((np.sin(CA), 0.25, np.cos(CA)))
# in mano: davanti alla pietra, più piccolo e girato
HAND_AT = vec((0.0, -0.30, 0.60))
HAND_S = 0.42
HAND_R = rot_x(float(np.radians(-25))).T @ rot_z(float(np.radians(8))).T

LIGHT = unit((-0.55, 0.78, 0.55))
CAM = vec((1.45, 1.55, 5.6))
LOOK = vec((0.12, 0.30, 0.0))
FOV = 25.0


def stone_sd(p: A) -> A:
    """La pietra: scatola smussata deformata, scheggiata e granulosa; vicino alla superficie il calcolo pieno."""
    d0 = sd_round_box(p, STONE_B, 0.07)
    d = d0.copy()
    near = d0 < 0.09
    if near.any():
        q = p[near]
        q14 = q * F32(1.4)
        warp = np.stack([fbm(q14 + F32(3.1), 2), fbm(q14 + F32(9.7), 2), fbm(q14 + F32(21.5), 2)], 1)
        qq = (q + warp * F32(0.035)).astype(F32)
        dd = sd_round_box(qq, STONE_B, 0.07)
        for n, o in CHIPS:
            dd = smax(dd, qq @ n - o, 0.015)
        # la faccia davanti è consumata: grana meno profonda
        worn = np.clip((q[:, 2] - 0.25) / 0.15, 0, 1) * np.clip((0.3 - np.abs(q[:, 1])) / 0.2 + 0.4, 0, 1)
        dd = dd + fbm(q * F32(5.5), 3) * F32(0.011) * (1 - 0.6 * worn).astype(F32)
        d[near] = dd
    d[~near] = d0[~near] - F32(0.06)
    return d


def cap_frame(p: A, on_head: bool) -> A:
    """Coordinate locali del berretto (in testa o in mano)."""
    if on_head:
        return p
    q = ((p - HAND_AT) / F32(HAND_S)) @ HAND_R
    out: A = (q + vec((0, 0.62, 0))).astype(F32)
    return out


def cap_sd(p: A, on_head: bool) -> tuple[A, A]:
    """Distanza dal berretto e distanza dalla sola coccarda (per il materiale)."""
    q = cap_frame(p, on_head)
    scale = F32(1.0 if on_head else HAND_S)
    bound = sd_sphere(q, (-0.08, 0.70, 0.05), 0.98)
    d = np.full(len(p), 9, F32)
    dc = np.full(len(p), 9, F32)
    m = bound < 0.08
    if m.any():
        qm = q[m]
        dm = np.full(len(qm), 9, F32)
        for c, r in zip(CAP_PTS, CAP_R, strict=True):
            dm = smin(dm, sd_sphere(qm, c, float(r)), 0.07)
        # pieghe della stoffa
        fold = np.sin(qm[:, 0] * 11 + qm[:, 2] * 6 + fbm(qm * F32(2.2), 2) * 3.0)
        fold2 = np.sin(qm[:, 1] * 16 - qm[:, 0] * 5 + fbm(qm * F32(3.1) + F32(5), 2) * 2.5)
        dm = dm + F32(0.014) * np.abs(fold) ** 0.7 + F32(0.008) * fold2 + fbm(qm * F32(9), 2) * F32(0.004)
        dm = smax(dm.astype(F32), F32(0.43) - qm[:, 1], 0.012)
        # risvolto: toro ellittico
        xz = qm[:, [0, 2]] / np.array([0.505, 0.47], F32)
        rr = np.sqrt((xz**2).sum(1))
        dt = (np.sqrt(((rr - 1) * F32(0.485)) ** 2 + (qm[:, 1] - F32(0.465)) ** 2) - F32(0.055)).astype(F32)
        dm = smin(dm, dt, 0.02)
        # coccarda: disco a pieghe
        v = qm - COCK_C
        h = v @ COCK_N
        rad = length((v - h[:, None] * COCK_N).astype(F32))
        ang = np.arctan2(v[:, 1], v[:, 0])
        pleat = F32(0.004) * np.sin(ang * 40) * np.clip(rad / 0.1, 0, 1)
        dco = (np.maximum(rad - F32(0.105), np.abs(h - pleat - F32(0.012)) - F32(0.012)) - F32(0.004)).astype(F32)
        dm = np.minimum(dm, dco)
        d[m] = dm * scale
        dc[m] = dco * scale
    d[~m] = bound[~m] * scale
    return d, dc


@dataclass
class Scene:
    """La pietra con il berretto in testa (on_head) o in mano."""

    on_head: bool

    def sd(self, p: A) -> A:
        out: A = np.minimum(stone_sd(p), cap_sd(p, self.on_head)[0])
        return out

    def material(self, p: A) -> npt.NDArray[np.int8]:
        """0 pietra, 2 berretto, 3 coccarda."""
        ds = stone_sd(p)
        dc, dco = cap_sd(p, self.on_head)
        m = np.zeros(len(p), np.int8)
        m[dc < ds] = 2
        m[(m == 2) & (dco <= dc + 1e-4)] = 3
        return m


# ---------------------------------------------------------------- texture


class Tex:
    """Grana di una foto, con la luce della foto tolta, proiettata in tre piani (triplanare)."""

    def __init__(self, path: Path, box: tuple[int, int, int, int]) -> None:
        im = np.asarray(Image.open(path).convert("RGB").crop(box)).astype(F32) / 255
        lin = im**2.2
        # toglie la luce della foto: divide per la media su grande scala
        low = np.stack([ndi.gaussian_filter(lin[..., c], 40) for c in range(3)], -1)
        flat = lin / np.maximum(low, 1e-3) * lin.reshape(-1, 3).mean(0)
        self.img: A = np.clip(flat, 0, 1.5).astype(F32)
        self.h, self.w = self.img.shape[:2]

    def sample(self, u: A, v: A) -> A:
        # ripetizione a specchio, senza giunte
        u = np.abs((u % 2 + 2) % 2 - 1)
        v = np.abs((v % 2 + 2) % 2 - 1)
        x = (1 - u) * (self.w - 1)
        y = (1 - v) * (self.h - 1)
        out: A = np.stack(
            [ndi.map_coordinates(self.img[..., c], [y, x], order=1, mode="nearest") for c in range(3)], -1
        ).astype(F32)
        return out

    def triplanar(self, p: A, n: A, s: float) -> A:
        w = np.abs(n) ** 4
        w /= w.sum(1, keepdims=True)
        sf = F32(s)
        cx = self.sample(p[:, 2] * sf + F32(0.62), p[:, 1] * sf + F32(0.38))
        cy = self.sample(p[:, 0] * sf + F32(0.40), p[:, 2] * sf + F32(0.62))
        cz = self.sample(p[:, 0] * sf + F32(0.36), p[:, 1] * sf + F32(0.40))
        out: A = cx * w[:, :1] + cy * w[:, 1:2] + cz * w[:, 2:3]
        return out


TEX_BOX = (130, 260, 1010, 900)  # ritaglio della foto da 1280 px: solo il granito, senza muschio e cielo
TEX_SCALE = 0.62

# ---------------------------------------------------------------- render


def normals(sc: Scene, p: A) -> A:
    e = F32(0.0015)
    k = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F32)
    n = np.zeros_like(p)
    for kk in k:
        n += kk * sc.sd(p + kk * e)[:, None]
    out: A = (n / np.maximum(length(n)[:, None], 1e-9)).astype(F32)
    return out


def soft_shadow(sc: Scene, ro: A, rd: A, k: float = 10.0, steps: int = 40, hmax: float = 0.2, jitter: float = 0.0) -> A:
    res = np.ones(len(ro), F32)
    t = np.full(len(ro), 0.02, F32) + RNG.random(len(ro)).astype(F32) * F32(jitter)
    act = np.arange(len(ro))
    for _ in range(steps):
        if len(act) == 0:
            break
        h = sc.sd(ro[act] + rd[act] * t[act, None])
        res[act] = np.minimum(res[act], F32(k) * h / t[act])
        t[act] += np.clip(h, 0.01, hmax)
        act = act[(res[act] > 0.002) & (t[act] < 2.5)]
    out: A = np.clip(res, 0, 1)
    return out


def ambient_occlusion(sc: Scene, p: A, n: A) -> A:
    occ = np.zeros(len(p), F32)
    sca = 1.0
    for i in range(5):
        h = F32(0.012 + 0.06 * i)
        occ += (h - sc.sd(p + n * h)) * F32(sca)
        sca *= 0.75
    out: A = np.clip(1 - 2.2 * occ, 0, 1).astype(F32)
    return out


@dataclass
class Render:
    """Immagine RGBA (uint8, metà della risoluzione di calcolo) e camera per proiettare i tratti."""

    rgba: npt.NDArray[np.uint8]
    meta: dict[str, Any]


def shade(sc: Scene, tex: Tex, p: A, rd: A) -> A:
    """Colore lineare dei punti colpiti."""
    n = normals(sc, p)
    mat = sc.material(p)
    v = -rd
    sh = soft_shadow(sc, p + n * F32(0.004), np.broadcast_to(LIGHT, p.shape).astype(F32))
    ao = ambient_occlusion(sc, p, n)
    dif = np.clip(n @ LIGHT, 0, 1)
    hem = 0.5 + 0.5 * n[:, 1]
    sky = vec((0.50, 0.55, 0.66))
    gnd = vec((0.30, 0.27, 0.24))
    amb = (sky * hem[:, None] + gnd * (1 - hem)[:, None]) * ao[:, None]
    sun = vec((1.0, 0.95, 0.86)) * F32(2.4)
    hv = LIGHT + v
    hv /= length(hv)[:, None]
    nh = np.clip((n * hv).sum(1), 0, 1)
    fres = (1 - np.clip((n * v).sum(1), 0, 1)) ** 4
    col = np.zeros((len(p), 3), F32)

    # pietra: grana della foto, più liscia e lucida sulla faccia consumata
    ms = mat == 0
    if ms.any():
        alb = tex.triplanar(p[ms], n[ms], TEX_SCALE)
        front = np.clip((n[ms, 2] - 0.55) / 0.35, 0, 1) * np.clip((p[ms, 2] - 0.3) / 0.1, 0, 1)
        m0 = alb.mean(0, keepdims=True)
        alb = m0 + (alb - m0) * (1 - 0.45 * front)[:, None]
        spec = (0.06 + 0.10 * front) * nh[ms] ** (18 + 30 * front)
        cav = ao[ms] ** 1.6
        lit = sun * (dif[ms] * sh[ms] * (0.55 + 0.45 * cav))[:, None] + amb[ms] * cav[:, None]
        col[ms] = alb * lit + (spec * sh[ms])[:, None] * sun
    # berretto di lana: luce avvolgente e lucentezza radente
    mc = mat == 2
    if mc.any():
        q = cap_frame(p[mc], sc.on_head)
        wool = fbm(q * vec((60, 25, 60)), 2)
        alb = vec((0.50, 0.020, 0.028)) * (1 + 0.16 * wool)[:, None]
        wrap = np.clip((n[mc] @ LIGHT + 0.35) / 1.35, 0, 1)
        sheen = 0.35 * fres[mc]
        lit = sun * (wrap * np.maximum(sh[mc], 0.12))[:, None] + amb[mc]
        col[mc] = alb * lit + (sheen * ao[mc])[:, None] * vec((0.9, 0.35, 0.35))
    # coccarda tricolore: blu al centro, bianco, rosso fuori
    mk = mat == 3
    if mk.any():
        q = cap_frame(p[mk], sc.on_head)
        v3 = q - COCK_C
        h = v3 @ COCK_N
        rad = length((v3 - h[:, None] * COCK_N).astype(F32))
        alb = np.tile(vec((0.55, 0.03, 0.04)), (len(q), 1))
        alb[rad < 0.075] = vec((0.80, 0.78, 0.72))
        alb[rad < 0.040] = vec((0.025, 0.05, 0.22))
        col[mk] = alb * (sun * (dif[mk] * sh[mk])[:, None] + amb[mk]) + (0.12 * nh[mk] ** 20 * sh[mk])[:, None] * sun
    return col


def render(on_head: bool, width: int, tex_path: Path) -> Render:
    """Rende la scena a width px (uscita a width/2) e restituisce immagine e camera."""
    t0 = time.time()
    sc = Scene(on_head)
    tex = Tex(tex_path, TEX_BOX)
    w, h = width, int(width * 0.9)
    fwd = LOOK - CAM
    fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, vec((0, 1, 0)))
    right /= np.linalg.norm(right)
    up = np.cross(right, fwd)
    th = float(np.tan(np.radians(FOV) / 2))
    js, is_ = np.meshgrid(np.arange(h, dtype=F32), np.arange(w, dtype=F32), indexing="ij")
    sx = (is_ + 0.5) / w * 2 - 1
    sy = 1 - (js + 0.5) / h * 2
    rd = fwd + right * (sx * th)[..., None] + up * (sy * th * h / w)[..., None]
    rays: A = (rd / np.linalg.norm(rd, axis=-1, keepdims=True)).reshape(-1, 3).astype(F32)
    ro: A = np.broadcast_to(CAM, rays.shape).astype(F32)
    n_px = len(rays)

    # marcia dei raggi
    t = np.full(n_px, 3.5, F32)
    hit = np.zeros(n_px, bool)
    act = np.arange(n_px)
    for _ in range(260):
        if len(act) == 0:
            break
        d = sc.sd(ro[act] + rays[act] * t[act, None])
        t[act] += d * F32(0.75)
        got = d < F32(0.0007) * t[act]
        hit[act[got]] = True
        act = act[~got & (t[act] <= 8.5)]
    print(f"  marcia {time.time() - t0:.0f} s", flush=True)

    img = np.zeros((n_px, 4), F32)
    idx = np.where(hit)[0]
    img[idx, :3] = shade(sc, tex, ro[idx] + rays[idx] * t[idx, None], rays[idx])
    img[idx, 3] = 1

    # ombra a terra, catturata su un piano invisibile sotto la pietra
    miss = np.where(~hit)[0]
    tg = (F32(-0.445) - ro[miss, 1]) / rays[miss, 1]
    ok = (tg > 0) & (rays[miss, 1] < 0)
    mi = miss[ok]
    pg = ro[mi] + rays[mi] * tg[ok, None]
    near = np.abs(pg[:, 0]) + np.abs(pg[:, 2]) < 3.0
    mi, pg = mi[near], pg[near]
    if len(mi):
        up0 = vec((0, 0.002, 0))
        light = np.broadcast_to(LIGHT, pg.shape).astype(F32)
        sg = soft_shadow(sc, pg + up0, light, k=5, steps=90, hmax=0.05, jitter=0.04)
        contact = np.clip(1 - sc.sd(pg + vec((0, 0.02, 0))) / 0.09, 0, 1) ** 2
        img[mi, 3] = np.clip((1 - sg) * 0.40 + contact * 0.40, 0, 0.7)
        img[mi, :3] = 0
        a = img[:, 3].reshape(h, w).copy()
        solid = hit.reshape(h, w)
        a_soft = ndi.gaussian_filter(np.where(solid, 0.7, a), w / 160)
        img[:, 3] = np.where(solid, 1, a_soft).reshape(-1)

    # tono, gamma, premoltiplicazione per ricampionare pulito, metà risoluzione
    rgb = img[:, :3]
    rgb = (np.clip(rgb / (1 + rgb * 0.35), 0, 1) ** (1 / 2.2)).astype(F32)
    alpha = img[:, 3:]
    pm = np.concatenate([rgb * alpha, alpha], 1).reshape(h, w, 4)
    im = Image.fromarray((np.clip(pm, 0, 1) * 255).astype(np.uint8), "RGBa")
    im = im.resize((w // 2, h // 2), Image.Resampling.LANCZOS).convert("RGBA")
    meta = camera(sc, fwd, right, up, th, w, h)
    print(f"  rendering {time.time() - t0:.0f} s", flush=True)
    return Render(np.asarray(im), meta)


def camera(sc: Scene, fwd: A, right: A, up: A, th: float, w: int, h: int) -> dict[str, Any]:
    """Camera e profondità della faccia davanti su una griglia, per proiettare i tratti disegnati."""
    xs = np.linspace(-0.5, 0.5, 51).astype(F32)
    ys = np.linspace(-0.44, 0.44, 45).astype(F32)
    gx, gy = np.meshgrid(xs, ys)
    q = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, 0.75, F32)], 1).astype(F32)
    for _ in range(80):
        q[:, 2] -= np.maximum(stone_sd(q), 0) * F32(0.8)
    zf = np.where(stone_sd(q) < 0.01, q[:, 2], 0.42).reshape(gy.shape)
    return {
        "cam": CAM.tolist(),
        "right": right.tolist(),
        "up": up.tolist(),
        "fwd": fwd.tolist(),
        "th": th,
        "W": w,
        "H": h,
        "ds": 2,
        "xs": xs.tolist(),
        "ys": ys.tolist(),
        "zf": zf.tolist(),
        "on_head": sc.on_head,
    }
