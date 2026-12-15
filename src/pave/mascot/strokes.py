"""Tratti a fumetto (occhi, sopracciglia, bocca, braccia) sopra la pietra 3D, proiettati sulla sua faccia.

Il rendering (`scene.render`) restituisce la camera e la profondità della faccia davanti: qui i tratti si
disegnano in coordinate della faccia (x a destra, y in su, unità della pietra) e si proiettano in pixel
dell'immagine, così seguono la prospettiva e le gobbe della pietra. Ogni posa è un frammento SVG (definizioni,
viso con l'ombra leggera, eventuale primo piano) da mettere sopra l'immagine della pietra. Gli id dei
ritagli contengono il segnaposto `PVID`, che la pagina sostituisce con un id unico per ogni figura.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from typing import Any

import numpy as np
import numpy.typing as npt

INK = "#1d1a1a"
STONE = "#a9a59e"
STONE_L = "#cdc9c1"
WHITE = "#fbfaf6"
SHADE = "#d5d0c6"
MOUTH = "#4a1016"
IRIS = "#4d4037"
UID = "PVID"

Pt = tuple[float, float]
P3 = tuple[float, float, float]
POSES = ("saluta", "indica", "ferma", "pensa", "legge", "raccolto")


class Cam:
    """Proiezione dalla faccia della pietra ai pixel dell'immagine (metà della risoluzione di calcolo)."""

    def __init__(self, m: dict[str, Any]) -> None:
        self.cam = np.array(m["cam"])
        self.right = np.array(m["right"])
        self.up = np.array(m["up"])
        self.fwd = np.array(m["fwd"])
        self.th = float(m["th"])
        self.w, self.h, self.ds = int(m["W"]), int(m["H"]), int(m["ds"])
        self.xs: npt.NDArray[np.float64] = np.array(m["xs"], float)
        self.ys: npt.NDArray[np.float64] = np.array(m["ys"], float)
        self.zf: npt.NDArray[np.float64] = np.array(m["zf"], float)
        self.k = (self.w / self.ds) / 600  # scala dei tratti: 1 nell'immagine da 600 px
        self.seen: list[Pt] = []

    def z(self, x: float, y: float) -> float:
        """Profondità della faccia in (x, y), bilineare sulla griglia."""
        fx = float(np.interp(x, self.xs, np.arange(len(self.xs))))
        fy = float(np.interp(y, self.ys, np.arange(len(self.ys))))
        i0, j0 = int(min(fx, len(self.xs) - 2)), int(min(fy, len(self.ys) - 2))
        tx, ty = fx - i0, fy - j0
        z = self.zf
        top = z[j0, i0] * (1 - tx) + z[j0, i0 + 1] * tx
        bot = z[j0 + 1, i0] * (1 - tx) + z[j0 + 1, i0 + 1] * tx
        return float(top * (1 - ty) + bot * ty)

    def proj(self, p: P3) -> Pt:
        d = np.asarray(p, float) - self.cam
        zc = d @ self.fwd
        sx = (d @ self.right) / zc / self.th
        sy = (d @ self.up) / zc / (self.th * self.h / self.w)
        u, v = float((sx + 1) / 2 * self.w / self.ds), float((1 - sy) / 2 * self.h / self.ds)
        self.seen.append((u, v))
        return u, v

    def face(self, pts: Sequence[Pt]) -> list[Pt]:
        return [self.proj((x, y, self.z(x, y) + 0.004)) for x, y in pts]


def num(v: float) -> str:
    """Un decimale, senza lo zero finale."""
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def path(pts: Sequence[Pt], close: bool = True) -> str:
    s = "M" + " ".join(f"{num(u)},{num(v)}" for u, v in pts)
    return s + ("Z" if close else "")


def ellipse(cx: float, cy: float, rx: float, ry: float, n: int = 40) -> list[Pt]:
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def quad(a: Pt, b: Pt, c: Pt, n: int = 22) -> list[Pt]:
    out = []
    for i in range(n):
        t = i / (n - 1)
        out.append(
            (
                (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
                (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
            )
        )
    return out


def tapered(a: Pt, b: Pt, c: Pt, wmid: float, wend: float, n: int = 22, bias: float = 0.5) -> list[Pt]:
    """Tratto a pennello lungo una curva: largo in mezzo, sottile in punta (in unità della faccia)."""
    pts = quad(a, b, c, n)
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        t = i / (n - 1)
        x0, y0 = pts[max(i - 1, 0)]
        x1, y1 = pts[min(i + 1, n - 1)]
        dx, dy = x1 - x0, y1 - y0
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        tt = t if bias == 0.5 else t ** (math.log(0.5) / math.log(bias))
        w = wend + (wmid - wend) * math.sin(math.pi * tt) ** 0.75
        left.append((x + nx * w / 2, y + ny * w / 2))
        right.append((x - nx * w / 2, y - ny * w / 2))
    return left + right[::-1]


class Face:
    """I tratti di una posa."""

    def __init__(self, cam: Cam) -> None:
        self.c = cam
        self.n = 0
        self.defs: list[str] = []
        self.out: list[str] = []
        self.front = ""
        self.extra: list[Pt] = []

    def id(self, s: str) -> str:
        self.n += 1
        return f"{UID}{s}{self.n}"

    def ink(self, pts: Sequence[Pt], extra: str = "") -> None:
        """Una forma piena d'inchiostro, in coordinate della faccia."""
        self.out.append(f'<path d="{path(self.c.face(pts))}" fill="{INK}"{extra}/>')

    # -- viso
    def eye(self, cx: float, cy: float, side: int, gaze: Pt = (0.0, 0.0), lid: float = 0.0, tilt: float = 0.0) -> None:
        """Occhio a mandorla: palpebra di sopra marcata, iride piccola (side -1 occhio sinistro)."""
        k = self.c.k
        w, up, lo = 0.20, 0.14, -0.088
        outer = (cx + side * w / 2, cy + tilt)
        inner = (cx - side * w / 2, cy - 0.006)
        cu = (cx - side * 0.025, cy + up * (1 - 0.8 * lid))
        cl = (cx + side * 0.012, cy + lo)
        shape = quad(outer, cu, inner, 24) + quad(inner, cl, outer, 24)[1:-1]
        cid = self.id("e")
        self.defs.append(
            f'<path id="{cid}p" d="{path(self.c.face(shape))}"/><clipPath id="{cid}"><use href="#{cid}p"/></clipPath>'
        )
        g = [f'<g class="pv-eye"><use href="#{cid}p" fill="{SHADE}"/><g clip-path="url(#{cid})">']
        g.append(f'<path d="{path(self.c.face([(x, y - 0.022) for x, y in shape]))}" fill="{WHITE}"/>')
        ix, iy = cx + gaze[0] * 0.05, cy + 0.01 + gaze[1] * (0.05 if gaze[1] < 0 else 0.03)
        g.append(f'<path d="{path(self.c.face(ellipse(ix, iy, 0.047, 0.05)))}" fill="{IRIS}"/>')
        g.append(f'<path d="{path(self.c.face(ellipse(ix, iy, 0.024, 0.026, 24)))}" fill="{INK}"/>')
        hx, hy = self.c.face([(ix - 0.017, iy + 0.019)])[0]
        g.append(f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="{2.7 * k:.1f}" fill="{WHITE}"/></g>')
        g.append(f'<use href="#{cid}p" fill="none" stroke="{INK}" stroke-width="{1.6 * k:.1f}"/>')
        # palpebra di sopra, col colpo di pennello oltre l'angolo esterno
        flick = (outer[0] + side * 0.022, outer[1] + 0.016)
        g.append(f'<path d="{path(self.c.face(tapered(flick, cu, inner, 0.03, 0.006, 26, 0.42)))}" fill="{INK}"/>')
        # palpebra di sotto, solo nel mezzo
        lw = quad(inner, cl, outer, 24)[5:-4]
        low = tapered(lw[0], (cx + side * 0.012, cy + lo * 0.93), lw[-1], 0.011, 0.003, 16)
        g.append(f'<path d="{path(self.c.face(low))}" fill="{INK}"/>')
        # piega della palpebra
        if lid < 0.4:
            a = (cx + side * 0.075, cy + 0.06 + tilt * 0.6)
            b = (cx - side * 0.012, cy + 0.118 * (1 - 0.5 * lid))
            c = (cx - side * 0.07, cy + 0.058)
            g.append(f'<path d="{path(self.c.face(tapered(a, b, c, 0.008, 0.002, 16)))}" fill="{INK}" opacity=".75"/>')
        g.append("</g>")
        self.out.append("".join(g))

    def brow(self, a: Pt, b: Pt, c: Pt, w: float) -> None:
        self.ink(tapered(a, b, c, w, 0.007))

    def line_mouth(self, a: Pt, b: Pt, c: Pt, w: float) -> None:
        self.ink(tapered(a, b, c, w, 0.007))

    def grin(self, w: float = 0.15, top: float = -0.11, depth: float = -0.245) -> None:
        """Sorriso aperto coi denti di sopra e una fossetta."""
        k = self.c.k
        upper = quad((-w, top + 0.01), (0.0, top - 0.032), (w, top + 0.026))
        lower = quad((w, top + 0.026), (0.025, depth), (-w, top + 0.01))[1:-1]
        cid = self.id("m")
        self.defs.append(
            f'<path id="{cid}p" d="{path(self.c.face(upper + lower))}"/><clipPath id="{cid}"><use href="#{cid}p"/>'
            "</clipPath>"
        )
        teeth = upper + [(x, y - 0.042) for x, y in upper[::-1]]
        tongue = ellipse(0.03, depth + 0.035, 0.075, 0.04, 28)
        edge = path(self.c.face([(x, y - 0.042) for x, y in upper]), False)
        self.out.append(
            f'<use href="#{cid}p" fill="{MOUTH}"/><g clip-path="url(#{cid})"><path d="{path(self.c.face(tongue))}" '
            f'fill="#a3434f"/><path d="{path(self.c.face(teeth))}" fill="{WHITE}"/><path d="{edge}" fill="none" '
            f'stroke="#bdb7ad" stroke-width="{1.4 * k:.1f}"/></g><use href="#{cid}p" fill="none" stroke="{INK}" '
            f'stroke-width="{3.6 * k:.1f}" stroke-linejoin="round"/>'
        )
        self.ink(tapered((w - 0.004, top + 0.03), (w + 0.024, top + 0.04), (w + 0.03, top + 0.066), 0.013, 0.004, 12))

    def smirk(self, w: float = 0.125, y: float = -0.13, lift: float = 0.04) -> None:
        """Sorriso storto: l'angolo destro sale, una sola fossetta."""
        self.ink(tapered((-w, y), (0.0, y - 0.045), (w, y + lift), 0.024, 0.008, 24, 0.55))
        a, b, c = (w - 0.006, y + lift - 0.004), (w + 0.02, y + lift + 0.004), (w + 0.026, y + lift + 0.026)
        self.ink(tapered(a, b, c, 0.012, 0.003, 12))

    # -- braccia e mani, in 3D e proiettate
    def arm(self, a3: P3, b3: P3, c3: P3) -> Pt:
        k = self.c.k
        a, b, c = self.c.proj(a3), self.c.proj(b3), self.c.proj(c3)
        d = f"M{a[0]:.1f},{a[1]:.1f} Q{b[0]:.1f},{b[1]:.1f} {c[0]:.1f},{c[1]:.1f}"
        self.out.append(
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{17.5 * k:.1f}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{STONE}" stroke-width="{10.6 * k:.1f}" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{STONE_L}" stroke-width="{2.6 * k:.1f}" stroke-linecap="round" '
            f'transform="translate({-1.4 * k:.1f} {-1.8 * k:.1f})" opacity=".9"/>'
        )
        return c

    def hand(self, at: Pt, r: float, thumb: Pt) -> None:
        k = self.c.k
        u, v = at
        tx, ty = u + thumb[0] * r * k, v + thumb[1] * r * k
        rk = r * k
        self.out.append(
            f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="{4.8 * k:.1f}" fill="{STONE}" stroke="{INK}" '
            f'stroke-width="{3.4 * k:.1f}"/><circle cx="{u:.1f}" cy="{v:.1f}" r="{rk:.1f}" fill="{STONE}" '
            f'stroke="{INK}" stroke-width="{3.6 * k:.1f}"/><path d="M{u - rk * 0.55:.1f},{v - rk * 0.25:.1f} '
            f'a{rk * 0.6:.1f},{rk * 0.6:.1f} 0 0 1 {rk * 0.5:.1f},{-rk * 0.45:.1f}" fill="none" stroke="{STONE_L}" '
            f'stroke-width="{2.4 * k:.1f}" stroke-linecap="round"/>'
        )

    def finger(self, at: Pt, to: Pt) -> None:
        k = self.c.k
        d = f"M{at[0]:.1f},{at[1]:.1f} L{to[0]:.1f},{to[1]:.1f}"
        self.out.append(
            f'<path d="{d}" stroke="{INK}" stroke-width="{9.5 * k:.1f}" stroke-linecap="round"/>'
            f'<path d="{d}" stroke="{STONE}" stroke-width="{4.2 * k:.1f}" stroke-linecap="round"/>'
        )

    def wave_lines(self, at: Pt) -> None:
        """Tre trattini di movimento intorno alla mano che saluta (classe pv-wave: la pagina li anima)."""
        k = self.c.k
        u, v = at
        ds = (
            f"M{u - 14 * k:.1f},{v - 15 * k:.1f} q{-4 * k:.1f},{-6 * k:.1f} {1 * k:.1f},{-11 * k:.1f}",
            f"M{u + 13 * k:.1f},{v - 22 * k:.1f} q{7 * k:.1f},{1 * k:.1f} {11 * k:.1f},{9 * k:.1f}",
            f"M{u + 19 * k:.1f},{v - 2 * k:.1f} q{5 * k:.1f},{5 * k:.1f} {3 * k:.1f},{13 * k:.1f}",
        )
        lines = "".join(f'<path d="{d}"/>' for d in ds)
        self.out.append(
            f'<g class="pv-wave" fill="none" stroke="{INK}" stroke-width="{3 * k:.1f}" stroke-linecap="round">'
            f"{lines}</g>"
        )


EYES: tuple[Pt, Pt] = ((-0.16, 0.06), (0.16, 0.06))


def face_saluta(f: Face) -> None:
    f.brow((-0.27, 0.205), (-0.2, 0.268), (-0.07, 0.236), 0.044)
    f.brow((0.07, 0.236), (0.2, 0.268), (0.27, 0.205), 0.044)
    for (x, y), s in zip(EYES, (-1, 1), strict=True):
        f.eye(x, y, s, (0.15, 0.1), tilt=0.012)
    f.grin()
    hand = f.arm((0.47, -0.03, 0.14), (0.74, 0.02, 0.2), (0.80, 0.40, 0.2))
    f.hand(hand, 11, (-0.75, -0.55))
    f.wave_lines(hand)
    f.extra = [(hand[0] + 34 * f.c.k, hand[1] - 30 * f.c.k)]


def face_indica(f: Face) -> None:
    f.brow((-0.27, 0.2), (-0.19, 0.236), (-0.07, 0.226), 0.044)
    f.brow((0.07, 0.24), (0.2, 0.296), (0.27, 0.262), 0.044)
    (lx, ly), (rx, ry) = EYES
    f.eye(lx, ly, -1, (0.9, 0.05), lid=0.18, tilt=0.008)
    f.eye(rx, ry, 1, (0.9, 0.05), lid=0.08, tilt=0.008)
    f.smirk()
    hand = f.arm((0.47, -0.05, 0.14), (0.70, -0.06, 0.22), (0.90, 0.0, 0.24))
    f.finger(hand, f.c.proj((1.04, 0.04, 0.27)))
    f.hand(hand, 10, (-0.2, 0.75))


def face_ferma(f: Face) -> None:
    f.brow((-0.27, 0.205), (-0.19, 0.25), (-0.07, 0.232), 0.05)
    f.brow((0.07, 0.232), (0.19, 0.25), (0.27, 0.205), 0.05)
    for (x, y), s in zip(EYES, (-1, 1), strict=True):
        f.eye(x, y, s, (0.12, 0.0), lid=0.1)
    f.smirk(0.11, -0.135, 0.032)


def face_pensa(f: Face) -> None:
    f.brow((-0.27, 0.23), (-0.19, 0.31), (-0.07, 0.28), 0.044)
    f.brow((0.07, 0.212), (0.19, 0.222), (0.27, 0.198), 0.044)
    (lx, ly), (rx, ry) = EYES
    f.eye(lx, ly, -1, (-0.7, 0.85), lid=0.05)
    f.eye(rx, ry, 1, (-0.7, 0.85), lid=0.3)
    f.line_mouth((-0.12, -0.155), (-0.05, -0.14), (0.02, -0.162), 0.02)
    hand = f.arm((0.47, -0.16, 0.16), (0.70, -0.40, 0.36), (0.24, -0.30, 0.47))
    f.finger(hand, f.c.proj((0.17, -0.205, 0.46)))
    f.hand(hand, 10.5, (0.75, 0.2))
    # nuvoletta del pensiero, coi puntini
    k = f.c.k
    tx, ty = f.c.proj((0.62, 0.70, 0.1))

    def circ(x: float, y: float, r: float, fill: str, stroke: bool = False) -> str:
        s = f' stroke="{INK}" stroke-width="{3 * k:.1f}"' if stroke else ""
        return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"{s}/>'

    bub = "".join(circ(tx + dx * k, ty + dy * k, r * k, WHITE, True) for dx, dy, r in ((-22, 40, 4), (-8, 24, 6.5)))
    cx, cy = tx + 22 * k, ty - 8 * k
    lobes = ((-26, 4, 15), (-10, -10, 17), (10, -12, 16), (26, 0, 15), (12, 12, 15), (-10, 12, 15))
    outer = "".join(circ(cx + dx * k, cy + dy * k, (r + 1.6) * k, INK) for dx, dy, r in lobes)
    inner = "".join(circ(cx + dx * k, cy + dy * k, (r - 1.4) * k, WHITE) for dx, dy, r in lobes)
    dots = "".join(circ(cx + dx * k, cy + k, 3.2 * k, INK) for dx in (-11, 0, 11))
    f.front = f'<g class="pv-think">{bub}{outer}{inner}{dots}</g>'
    f.extra = [(cx - 45 * k, cy - 32 * k), (cx + 45 * k, cy + 30 * k)]


def face_legge(f: Face) -> None:
    f.brow((-0.27, 0.215), (-0.18, 0.226), (-0.07, 0.196), 0.046)
    f.brow((0.07, 0.196), (0.18, 0.226), (0.27, 0.215), 0.046)
    for (x, y), s in zip(EYES, (-1, 1), strict=True):
        f.eye(x, y, s, (0.05, -0.95), lid=0.42)
    f.line_mouth((-0.055, -0.13), (0.0, -0.137), (0.05, -0.126), 0.017)
    # la carta piegata in tre, tenuta davanti e inclinata verso chi legge: un fiume e un percorso
    k = f.c.k
    q = [f.c.proj(p) for p in ((-0.30, -0.16, 0.50), (0.32, -0.16, 0.50), (0.32, -0.46, 0.64), (-0.30, -0.46, 0.64))]

    def lerp(a: Pt, b: Pt, t: float) -> Pt:
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)

    def at(s: float, t: float) -> Pt:  # punto della carta: s da sinistra, t dall'alto
        return lerp(lerp(q[0], q[1], s), lerp(q[3], q[2], s), t)

    panels = "".join(
        f'<path d="{path([at(i / 3, 0), at((i + 1) / 3, 0), at((i + 1) / 3, 1), at(i / 3, 1)])}" fill="{sh}"/>'
        for i, sh in enumerate(("#f3eddc", "#e6dfcb", "#f3eddc"))
    )
    river = path([at(s, 0.25 + 0.35 * math.sin(s * 5.5) * 0.5 + s * 0.4) for s in np.linspace(0.02, 0.98, 24)], False)
    route = path([at(s, 0.75 - s * 0.45 + 0.08 * math.sin(s * 9)) for s in np.linspace(0.12, 0.84, 16)], False)
    star = at(0.84, 0.36)
    folds = f"{path([at(1 / 3, 0), at(1 / 3, 1)], False)} {path([at(2 / 3, 0), at(2 / 3, 1)], False)}"
    f.out.append(
        panels
        + f'<path d="{river}" fill="none" stroke="#5b86c4" stroke-width="{3.4 * k:.1f}" stroke-linecap="round"/>'
        + f'<path d="{route}" fill="none" stroke="#c8102e" stroke-width="{2.6 * k:.1f}" '
        f'stroke-dasharray="{5 * k:.1f} {3.5 * k:.1f}" stroke-linecap="round"/>'
        + f'<circle cx="{star[0]:.1f}" cy="{star[1]:.1f}" r="{4.4 * k:.1f}" fill="#c8102e" stroke="{INK}" '
        f'stroke-width="{1.8 * k:.1f}"/>'
        + f'<path d="{folds}" stroke="#b8b09a" stroke-width="{1.6 * k:.1f}"/>'
        + f'<path d="{path(q)}" fill="none" stroke="{INK}" stroke-width="{3.6 * k:.1f}" stroke-linejoin="round"/>'
    )
    hl = f.arm((-0.49, -0.12, 0.36), (-0.52, -0.40, 0.50), (-0.30, -0.34, 0.60))
    hr = f.arm((0.49, -0.12, 0.33), (0.55, -0.42, 0.48), (0.32, -0.34, 0.60))
    f.hand(hl, 10, (0.6, -0.6))
    f.hand(hr, 10, (-0.6, -0.6))


def face_raccolto(f: Face) -> None:
    """A occhi bassi, col berretto in mano (il berretto è nel rendering)."""
    f.brow((-0.27, 0.178), (-0.18, 0.192), (-0.075, 0.236), 0.042)
    f.brow((0.075, 0.236), (0.18, 0.192), (0.27, 0.178), 0.042)
    for (x, y), s in zip(EYES, (-1, 1), strict=True):
        f.eye(x, y, s, (0.0, -0.95), lid=0.55, tilt=-0.02)
    f.line_mouth((-0.07, -0.17), (0.0, -0.152), (0.07, -0.17), 0.019)
    hl = f.arm((-0.49, -0.07, 0.36), (-0.50, -0.26, 0.50), (-0.25, -0.27, 0.60))
    hr = f.arm((0.49, -0.07, 0.33), (0.50, -0.27, 0.50), (0.25, -0.27, 0.60))
    f.hand(hl, 9.5, (0.55, -0.7))
    f.hand(hr, 9.5, (-0.55, -0.7))


DRAW: dict[str, Callable[[Face], None]] = {
    "saluta": face_saluta,
    "indica": face_indica,
    "ferma": face_ferma,
    "pensa": face_pensa,
    "legge": face_legge,
    "raccolto": face_raccolto,
}


def base_of(name: str) -> str:
    """Il rendering su cui si disegna la posa: berretto in testa o in mano."""
    return "mano" if name == "raccolto" else "testa"


def draw(name: str, meta: dict[str, Any], alpha_box: tuple[int, int, int, int], pad: float = 10.0) -> dict[str, Any]:
    """La posa: viewBox (nei pixel dell'immagine) e frammento SVG. alpha_box: riquadro dell'immagine visibile."""
    cam = Cam(meta)
    f = Face(cam)
    DRAW[name](f)
    k = cam.k
    pts = [(alpha_box[0], alpha_box[1]), (alpha_box[2], alpha_box[3]), *cam.seen, *f.extra]
    x0 = max(min(p[0] for p in pts) - pad * k, 0)
    y0 = max(min(p[1] for p in pts) - pad * k, 0)
    x1 = min(max(p[0] for p in pts) + pad * k, cam.w / cam.ds)
    y1 = min(max(p[1] for p in pts) + pad * k, cam.h / cam.ds)
    shadow = (
        f'<filter id="{UID}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="{1.3 * k:.1f}" '
        f'dy="{1.8 * k:.1f}" stdDeviation="{1.3 * k:.1f}" flood-color="#000" flood-opacity=".3"/></filter>'
    )
    svg = f'<defs>{"".join(f.defs)}{shadow}</defs><g filter="url(#{UID}sh)">{"".join(f.out)}</g>{f.front}'
    return {"b": base_of(name), "vb": [round(x0), round(y0), round(x1 - x0), round(y1 - y0)], "s": svg}
