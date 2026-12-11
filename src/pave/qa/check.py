"""Controlli automatici sui dati delle tavole: pave check

    pave check            # report in docs/verifica/auto.md, riepilogo su stdout
    pave check m1792      # solo alcune tavole

Legge le tavole, i luoghi e gli intervalli di esistenza (SPAN) dai moduli TypeScript (scripts/export-data.mjs,
con Vite) e i fondi da geo/maps.json. Per ogni tavola:

  coerenza     numeri della chiave consecutivi da 1, ogni numero con il suo testo, fasi dichiarate,
               elementi e luoghi etichettati dentro la bbox;
  vie          barricate a più di 20 m dalla via più vicina dell'epoca, vertici delle frecce disegnate
               a mano a più di 35 m, luoghi a più di 120 m (quasi sempre un errore di coordinate);
  anacronismi  luoghi usati fuori dagli anni in cui esistevano (SPAN in web/src/data/places.ts), salvo
               quando l'elemento è datato (ph con un anno dentro l'intervallo) o l'etichetta è cambiata (lab).

Le eccezioni motivate stanno in ALLOW: (tavola, codice) -> motivo, e finiscono nel report.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from collections import Counter
from dataclasses import dataclass, field
from typing import Any

import shapely
from shapely.strtree import STRtree

from pave.geo.build import era, load_maps
from pave.geo.proj import CITIES
from pave.paths import DATA, ROOT

REPORT = ROOT / "docs" / "verifica" / "auto.md"
BARRICADE_M = 20.0
ARROW_M = 35.0
PLACE_M = 120.0
BBOX_TOL = 0.002  # gradi: i luoghi sul bordo restano accettati

# eccezioni verificate a mano: (tavola o *, codice, oggetto: chiave del luogo o «aN» = elemento N) -> motivo
OPEN = "spazio aperto o edificio grande: il punto sta al centro, lontano dai bordi delle vie"
OUT = "fuori dal muro: il fondo dell'epoca non ha vie in quella zona"
GARDEN = "attraverso il giardino delle Tuileries, dove non ci sono vie"
COURT = "nelle corti chiuse delle Tuileries (cour Royale, cour des Suisses), che il fondo non conta come vie"
ALLOW: dict[tuple[str, str, str], str] = {
    ("*", "luoghi-vie", "concorde"): OPEN,
    ("*", "luoghi-vie", "invalides"): OPEN,
    ("*", "luoghi-vie", "cdm"): OPEN,
    ("*", "luoghi-vie", "ecolemil"): OPEN,
    ("*", "luoghi-vie", "tuilg"): OPEN,
    ("m0", "luoghi-vie", "montmartre"): OUT,
    ("m0", "luoghi-vie", "belleville"): OUT,
    ("m0", "luoghi-vie", "pere"): OUT,
    ("m1789", "frecce", "a1"): "la carica del principe di Lambesc nel giardino delle Tuileries (12 luglio)",
    ("m1792", "frecce", "a5"): "il re attraversa il giardino fino al Manège",
    ("d1792", "frecce", "a8"): GARDEN,
    ("d1792", "frecce", "a14"): GARDEN,
    ("d1792", "frecce", "a15"): GARDEN,
    ("d1792", "frecce", "a9"): COURT,
    ("d1792", "frecce", "a13"): COURT,
    ("m1795", "frecce", "a3"): "i cannoni dal campo dei Sablons, fuori Parigi, poi i giardini delle Tuileries",
    ("m1830", "frecce", "a7"): "lungo il quai e attraverso il Louvre",
    ("m1830", "frecce", "a8"): "ritirata attraverso il giardino delle Tuileries e oltre la barriera dell'Étoile",
    ("m1848f", "frecce", "a7"): GARDEN,
    ("m1848f", "frecce", "a8"): GARDEN,
    ("m1934", "frecce", "a4"): "lungo gli Champs-Élysées, larghi 70 m",
    ("m1944", "bbox", "a13"): "la freccia entra nella tavola da fuori",
    ("m1794", "frecce", "a6"): "accerchiamento del faubourg (4 pratile): freccia schematica dagli orti a nord",
    ("m1794", "frecce", "a7"): "accerchiamento del faubourg (4 pratile): freccia schematica dalla Rapée",
    ("d1848", "frecce", "a6"): "la freccia parte schematica da Popincourt, poi segue rue de la Roquette",
    ("m1848f", "frecce", "a6"): "37 m: la freccia taglia l'angolo di rue Saint-Honoré",
}


@dataclass
class Report:
    mid: str
    issues: list[tuple[str, str]] = field(default_factory=list)  # (codice, testo)
    allowed: list[tuple[str, str, str]] = field(default_factory=list)
    stats: dict[str, int] = field(default_factory=dict)

    def add(self, code: str, text: str, key: str = "") -> None:
        why = ALLOW.get((self.mid, code, key)) or ALLOW.get(("*", code, key))
        if why:
            self.allowed.append((code, text, why))
        else:
            self.issues.append((code, text))


def export() -> dict[str, Any]:
    out = subprocess.run(
        ["node", "scripts/export-data.mjs"], cwd=ROOT, capture_output=True, text=True, check=True, env=_node_env()
    )
    data: dict[str, Any] = json.loads(out.stdout)
    return data


def _node_env() -> dict[str, str]:
    env = dict(os.environ)
    env.pop("NODE_OPTIONS", None)
    return env


def years_in(s: str | None) -> list[int]:
    return [int(y) for y in re.findall(r"\b(1[6-9]\d\d)\b", s or "")]


class Streets:
    """Vie di un'epoca in metri, con indice spaziale."""

    def __init__(self, e: str, year: int) -> None:
        streets = era(e, year).get("streets") or []
        self.geoms = [g for _, g in streets]
        self.names = [n for n, _ in streets]
        self.tree = STRtree(self.geoms) if self.geoms else None

    def nearest(self, x: float, y: float) -> tuple[float, str]:
        if self.tree is None:
            return 0.0, ""
        p = shapely.Point(x, y)
        i = int(self.tree.nearest(p))
        return float(self.geoms[i].distance(p)), self.names[i]


def check_map(
    mid: str,
    m: dict[str, Any],
    cfg: dict[str, Any],
    places: dict[str, Any],
    span: dict[str, Any],
    routes: dict[str, Any],
    streets: Streets | None,
) -> Report:
    rep = Report(mid)
    proj = CITIES[cfg.get("city", "paris")]
    west, south, east, north = (float(v) for v in cfg["bbox"])
    year = int(cfg["year"])
    labels = m.get("lab", {})

    def ll(p: Any) -> tuple[float, float] | None:
        if isinstance(p, str):
            pl = places.get(p)
            return (pl[0], pl[1]) if pl else None
        return (float(p[0]), float(p[1]))

    def inside(lon: float, lat: float) -> bool:
        t = BBOX_TOL
        return west - t <= lon <= east + t and south - t <= lat <= north + t

    items = m["it"]
    rep.stats = {"elementi": len(items), "numeri": len({i["n"] for i in items if i.get("n")})}

    # numeri e testi della chiave
    nums = sorted({i["n"] for i in items if i.get("n")})
    if nums and nums != list(range(1, len(nums) + 1)):
        missing = sorted(set(range(1, max(nums) + 1)) - set(nums))
        rep.add("numeri", f"numeri non consecutivi: mancano {missing}")
    texts = Counter(i["n"] for i in items if i.get("n") and i.get("x"))
    for n in nums:
        if not texts[n]:
            rep.add("chiave", f"il numero {n} non ha testo nella chiave")
        elif texts[n] > 1:
            rep.add("chiave", f"il numero {n} ha {texts[n]} testi nella chiave")
    for i in items:
        if i.get("x") and not i.get("n"):
            rep.add("chiave", f"testo senza numero: «{i['x'][:50]}…»")

    # fasi: elenco di id o di oggetti {id, t, v}; ph e to devono essere fasi dichiarate
    phases = [p if isinstance(p, str) else p["id"] for p in m.get("phases") or []]
    if phases:
        if len(set(phases)) != len(phases):
            rep.add("fasi", "fasi ripetute in phases")
        for i in items:
            for key in ("ph", "to"):
                if i.get(key) and i[key] not in phases:
                    rep.add("fasi", f"fase «{i[key]}» ({key}) non dichiarata in phases")
            if i.get("ph") and i.get("to") and phases.index(i["to"]) < phases.index(i["ph"]):
                rep.add("fasi", f"«to» ({i['to']}) prima di «ph» ({i['ph']})")
        for p in m.get("phases") or []:
            v = None if isinstance(p, str) else p.get("v")
            if v and not (inside(v[0], v[1]) and inside(v[2], v[3])):
                rep.add("fasi", f"inquadratura della fase «{p['id']}» fuori dalla tavola")
    elif any(i.get("ph") for i in items):
        rep.add("fasi", "elementi con ph ma tavola senza phases: l'ordine delle fasi sarebbe quello di comparsa")

    # luoghi etichettati
    used: dict[str, list[dict[str, Any]]] = {}
    for k in m.get("lm", []):
        used.setdefault(k, [])
    for i in items:
        if i.get("at"):
            used.setdefault(i["at"], []).append(i)
        for key in ("p", "pg"):
            for p in i.get(key) or []:
                if isinstance(p, str):
                    used.setdefault(p, []).append(i)
    for k, its in used.items():
        pl = places.get(k)
        if pl is None:
            rep.add("luoghi", f"luogo sconosciuto: {k}", k)
            continue
        labelled = k in m.get("lm", []) or any(i.get("at") == k for i in its)
        if labelled and not inside(pl[0], pl[1]):
            rep.add("bbox", f"luogo {k} ({pl[2]}) fuori dalla tavola", k)
        if streets is not None:
            d, name = streets.nearest(*proj.fwd(pl[0], pl[1]))
            if d > PLACE_M:
                rep.add("luoghi-vie", f"luogo {k} ({pl[2]}) a {d:.0f} m dalla via più vicina ({name})", k)
        sp = span.get(k)
        if sp and k not in labels:
            since, until = sp
            ok_years = [year, *(y for i in its for y in years_in(i.get("ph")))]
            if not any(since <= y <= until for y in ok_years):
                rep.add(
                    "anacronismo",
                    f"luogo {k} ({pl[2]}) esiste dal {since} al {until}, tavola del {year}",
                    k,
                )

    # geometrie
    for idx, i in enumerate(items):
        tag = f"elemento {idx} ({i['t']}{', n. ' + str(i['n']) if i.get('n') else ''})"
        pts: list[tuple[float, float]] = []
        if i["t"] == "a" and i.get("r"):
            pts = [(p[0], p[1]) for p in routes.get(i["r"], [])]
            if not pts:
                rep.add("percorsi", f"{tag}: percorso {i['r']} mancante", f"a{idx}")
        for key in ("p", "pg"):
            v = i.get(key)
            if not v:
                continue
            for p in [v] if isinstance(v[0], int | float) else v:  # un punto solo (scontri, punti) o una lista
                q = ll(p)
                if q:
                    pts.append(q)
        if i.get("e"):
            pts.append((i["e"][0], i["e"][1]))
        if i.get("np"):
            pts.append((i["np"][0], i["np"][1]))
        out = [p for p in pts if not inside(*p)]
        if out:
            rep.add("bbox", f"{tag}: {len(out)} punti fuori dalla tavola, il primo {out[0]}", f"a{idx}")
        if streets is None:
            continue
        if i["t"] == "b":
            for p in i["p"]:
                d, name = streets.nearest(*proj.fwd(p[0], p[1]))
                if d > BARRICADE_M:
                    msg = f"{tag}: barricata [{p[0]}, {p[1]}] a {d:.0f} m dalla via più vicina ({name})"
                    rep.add("barricate", msg, f"a{idx}")
        if i["t"] == "a" and i.get("p"):
            for p in i["p"]:
                if isinstance(p, str):
                    continue
                d, name = streets.nearest(*proj.fwd(p[0], p[1]))
                if d > ARROW_M:
                    msg = f"{tag}: vertice [{p[0]}, {p[1]}] a {d:.0f} m dalla via più vicina ({name})"
                    rep.add("frecce", msg, f"a{idx}")
    return rep


def write_report(reps: list[Report]) -> None:
    n_iss = sum(len(r.issues) for r in reps)
    n_all = sum(len(r.allowed) for r in reps)
    lines = [
        "# Verifica automatica delle tavole",
        "",
        "Generato da `uv run pave check` (`src/pave/qa/check.py`): non modificare a mano.",
        "",
        f"Tavole: {len(reps)}. Problemi aperti: {n_iss}. Eccezioni motivate: {n_all}.",
        "",
        "Soglie: barricate a più di "
        f"{BARRICADE_M:.0f} m dalla via più vicina dell'epoca, vertici delle frecce disegnate a mano a più di "
        f"{ARROW_M:.0f} m, luoghi a più di {PLACE_M:.0f} m. Le vie sono quelle del fondo della tavola "
        "(ALPAGE 1791, Vasserot 1810–36, OSM con le vie posteriori tolte).",
        "",
        "| Tavola | Elementi | Numeri | Problemi | Eccezioni |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    for r in reps:
        lines.append(f"| {r.mid} | {r.stats['elementi']} | {r.stats['numeri']} | {len(r.issues)} | {len(r.allowed)} |")
    for r in reps:
        if not (r.issues or r.allowed):
            continue
        lines += ["", f"## {r.mid}", ""]
        lines += [f"- **{c}**: {t}" for c, t in r.issues]
        lines += [f"- {c} (eccezione): {t}. _{w}_" for c, t, w in r.allowed]
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text("\n".join(lines) + "\n")


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    data = export()
    cfgs = load_maps()
    routes = json.loads((DATA / "routes.gen.json").read_text())
    places, span = data["places"], data.get("span", {})
    cache: dict[tuple[str, int], Streets] = {}
    reps: list[Report] = []
    for mid, m in data["maps"].items():
        if args and mid not in args:
            continue
        cfg = cfgs[m.get("base") or mid]
        st = None
        if cfg["era"] in ("1791", "1830", "osm"):
            key = (cfg["era"], int(cfg["year"]) if cfg["era"] == "osm" else 0)
            if key not in cache:
                cache[key] = Streets(cfg["era"], int(cfg["year"]))
            st = cache[key]
        reps.append(check_map(mid, m, dict(cfg), places, span, routes, st))
    if not args:
        write_report(reps)
        print("report:", REPORT.relative_to(ROOT))
    for r in reps:
        for c, t in r.issues:
            print(f"{r.mid}: [{c}] {t}")
    n = sum(len(r.issues) for r in reps)
    print(f"{len(reps)} tavole, {n} problemi aperti")
    return 1 if n else 0


if __name__ == "__main__":
    sys.exit(main())
