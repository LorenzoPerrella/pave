# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2", "pyproj>=3", "requests>=2"]
# ///
"""Costruisce i fondi delle tavole: site/data/base/<id>.json

    uv run tools/build_geo.py            # tutte le tavole di geo/maps.json
    uv run tools/build_geo.py m1792      # solo alcune

Per ogni tavola: Senna e acque, isolati, parchi, mura, strade fuori città, etichette di vie,
tutto proiettato (metri, equirettangolare locale, vedi geo_common.Proj), ritagliato alla bbox
e semplificato in proporzione alla scala. Con "raster" scarica anche un fondo WMS dell'IGN.
"""
import json
import pickle
import re
import sys
from pathlib import Path

import requests
import shapely
from shapely.geometry import shape
from shapely.ops import linemerge, unary_union

sys.path.insert(0, str(Path(__file__).parent))
from geo_common import ALPAGE, BERLIN, OSM, PARIS, RAW, ROOT, SITE, VIENNA, read_gpkg, svg_path  # noqa: E402

CACHE = RAW / "cache"
CACHE.mkdir(parents=True, exist_ok=True)
OUT = SITE / "data" / "base"
OUT.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "paris-atlas-build/1.0 (historical atlas; offline build)"}

ATTR = {
    "1791": "Isolati, vie e acque 1791: ALPAGE (P. Rouet, L. Hermenault), ODbL; mura: ALPAGE (A.-L. Bethe et al.)",
    "1830": "Isolati e acque 1810–1836: ALPAGE, catasto Vasserot (P. Rouet; A.-L. Bethe), ODbL",
    "osm": "© OpenStreetMap contributors, ODbL",
}


def norm(s):
    return " ".join(str(s or "").replace("None", "").split())


def cached(name, fn):
    f = CACHE / f"{name}.pkl"
    if f.exists():
        return pickle.loads(f.read_bytes())
    v = fn()
    f.write_bytes(pickle.dumps(v))
    return v


# ---------------------------------------------------------------- epoche
def _alpage(fname, proj=PARIS):
    feats, _ = read_gpkg(ALPAGE / fname)
    return [(p, proj.geom(g)) for p, g in feats]


def fg_wall():
    return [g for p, g in _alpage("Enceintes.gpkg") if p.get("Libelle") == "Fermiers généraux"]


def era_1791():
    blocks = [g.buffer(0) for _, g in _alpage("Ilots_1791.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Hydro_1791.gpkg")])
    streets = [(norm(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie"))), g)
               for p, g in _alpage("Rues_1791.gpkg")]
    city = unary_union(blocks).buffer(60).buffer(-45)
    roads = unary_union([g for _, g in streets]).difference(city)
    bastille = unary_union([g for p, g in _alpage("Bastille.gpkg") if str(p.get("DD1")) == "1370"])
    return {"blocks": blocks, "water": water, "streets": streets, "roads": roads,
            "wallf": unary_union(fg_wall()), "bastille": bastille}


def era_1830():
    blocks = [g.buffer(0) for _, g in _alpage("Vasserot_2_Ilots_calibres.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Vasserot_2_Hydro.gpkg")])
    streets = [(norm(p.get("NOM_ENTIER") or p.get("NOM")), g) for p, g in _alpage("Vasserot_1_Voies.gpkg")]
    city = unary_union(blocks).buffer(60).buffer(-45)
    # fuori dal muro Vasserot non disegna: si usano le vie del 1791 (la rete esterna cambia poco)
    out1791 = [g for p, g in _alpage("Rues_1791.gpkg")]
    roads = unary_union(out1791).difference(city)
    return {"blocks": blocks, "water": water, "streets": streets, "roads": roads,
            "wallf": unary_union(fg_wall())}


ERAS = {"1791": lambda: cached("era1791", era_1791), "1830": lambda: cached("era1830", era_1830)}


# ---------------------------------------------------------------- uscita
def tol_for(w):
    return max(0.25, w / 2600)


def path_of(geom, box, tol, nd):
    if geom is None or geom.is_empty:
        return ""
    g = shapely.clip_by_rect(geom, *box)
    if g.is_empty:
        return ""
    g = g.simplify(tol, preserve_topology=True)
    return svg_path(g, nd)


def street_label_path(streets, rx, box, proj):
    """Linea più lunga della via (in metri, ovest -> est) dentro la bbox, per un textPath."""
    r = re.compile(rx, re.I)
    gs = [g for n, g in streets if r.search(n)]
    if not gs:
        print("  ! via non trovata:", rx)
        return None
    u = unary_union(gs)
    m = linemerge(u) if u.geom_type == "MultiLineString" else u
    m = shapely.clip_by_rect(m, *box)
    parts = [p for p in getattr(m, "geoms", [m]) if p.geom_type == "LineString"]
    if not parts:
        return None
    best = max(parts, key=lambda p: p.length)
    c = list(best.coords)
    if c[0][0] > c[-1][0]:
        c.reverse()
    return shapely.LineString(c)


def build(mid, cfg):
    proj = {"berlin": BERLIN, "vienna": VIENNA}.get(cfg.get("city", "paris"), PARIS)
    w_, s_, e_, n_ = cfg["bbox"]
    x0, y0 = proj.fwd(w_, n_)
    x1, y1 = proj.fwd(e_, s_)
    box = (x0, y0, x1, y1)
    W, H = x1 - x0, y1 - y0
    tol = tol_for(W)
    nd = 0 if tol >= 1 else 1
    era = ERAS[cfg["era"]]()
    L = {}
    L["water"] = path_of(era["water"], box, tol, nd)
    L["blocks"] = path_of(unary_union([b for b in era["blocks"] if b.intersects(shapely.box(*box))]), box, tol, nd)
    L["roads"] = path_of(era.get("roads"), box, tol, nd)
    L["wallf"] = path_of(era.get("wallf"), box, tol * 0.5, nd)
    if cfg.get("bastille") and era.get("bastille") is not None:
        L["bastille"] = path_of(era["bastille"], box, 0.3, 1)
    L = {k: v for k, v in L.items() if v}
    S = []
    for rx, text in cfg.get("sl", []):
        ln = street_label_path(era["streets"], rx, box, proj)
        if ln is not None and ln.length > 120:
            S.append({"n": text, "d": svg_path(ln.simplify(tol * 3), nd)})
    out = {"id": mid, "c": [proj.lon0, proj.lat0], "v": [round(x0, 1), round(y0, 1), round(W, 1), round(H, 1)],
           "era": cfg["era"], "L": L, "S": S, "src": ATTR[cfg["era"]]}
    if cfg.get("raster"):
        out["R"] = fetch_raster(mid, cfg["raster"], cfg["bbox"], (x0, y0, W, H))
    f = OUT / f"{mid}.json"
    f.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(f"{mid}: {round(W)}×{round(H)} m, tol {tol:.2f} m, {f.stat().st_size // 1024} KB")


def fetch_raster(mid, layer, bbox, xywh, px=2000):
    w_, s_, e_, n_ = bbox
    W, H = xywh[2], xywh[3]
    h = round(px * H / W)
    url = ("https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:4326&STYLES="
           f"&FORMAT=image/jpeg&LAYERS={layer}&BBOX={s_},{w_},{n_},{e_}&WIDTH={px}&HEIGHT={h}")
    d = SITE / "img" / "base"
    d.mkdir(parents=True, exist_ok=True)
    f = d / f"{mid}-{layer.split('.')[-1].lower()}.jpg"
    if not f.exists():
        r = requests.get(url, headers=UA, timeout=120)
        r.raise_for_status()
        f.write_bytes(r.content)
    return {"src": f"img/base/{f.name}", "x": round(xywh[0], 1), "y": round(xywh[1], 1),
            "w": round(W, 1), "h": round(H, 1),
            "attr": "Carte de l'état-major (1820–1866), IGN – Géoplateforme, Licence Ouverte"}


def main(ids):
    cfg = json.loads((ROOT / "geo" / "maps.json").read_text())["maps"]
    for mid in ids or cfg:
        build(mid, cfg[mid])


if __name__ == "__main__":
    main(sys.argv[1:])
