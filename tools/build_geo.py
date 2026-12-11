# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2", "pyproj>=3", "requests>=2"]
# ///
"""Costruisce i fondi delle tavole: site/data/base/<id>.json

    uv run tools/build_geo.py            # tutte le tavole di geo/maps.json
    uv run tools/build_geo.py m1792      # solo alcune
    uv run tools/build_geo.py --debug    # scarica anche il Plan IGN attuale per site/debug.html

Per ogni tavola: Senna e acque, ponti, isolati, parchi, mura, strade fuori città, etichette di vie,
tutto proiettato (metri, equirettangolare locale, vedi geo_common.Proj), ritagliato alla bbox
e semplificato in proporzione alla scala.

Epoche:
  1791   ALPAGE: isolati, vie e acque del 1791 (da Verniquet), Bastiglia
  1830   ALPAGE: catasto Vasserot (1810–1836)
  osm    OpenStreetMap: isolati ricavati togliendo le vie (larghezza per classe) e le acque;
         per l'anno della tavola si tolgono le vie aperte dopo (EXCL) e i parchi non ancora creati.
         Fuori dalla cinta di Thiers solo le strade principali.
Per tutte: muro dei Fermiers généraux (ALPAGE, fino al 1860), cinta di Thiers (dal 1844, ricavata
dai boulevards des Maréchaux, che corrono lungo l'antica via militare interna).
"""
import json
import pickle
import re
import sys
from pathlib import Path

import requests
import shapely
from shapely.geometry import Polygon, shape
from shapely.ops import linemerge, unary_union

sys.path.insert(0, str(Path(__file__).parent))
from geo_common import ALPAGE, BERLIN, OSM, PARIS, RAW, ROOT, SITE, VIENNA, read_gpkg, svg_path  # noqa: E402

CACHE = RAW / "cache"
CACHE.mkdir(parents=True, exist_ok=True)
OUT = SITE / "data" / "base"
OUT.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "paris-atlas-build/1.0 (historical atlas; offline build)"}

ATTR = {
    "1791": "isolati, vie e acque 1791: ALPAGE (P. Rouet, L. Hermenault), ODbL; mura: ALPAGE (A.-L. Bethe et al.)",
    "1830": "isolati e acque 1810–1836: ALPAGE, catasto Vasserot (P. Rouet; A.-L. Bethe), ODbL",
    "osm": "isolati ricavati da © OpenStreetMap contributors, ODbL, togliendo le vie aperte dopo la data",
}
ATTR_THIERS = "cinta di Thiers ricostruita dai boulevards des Maréchaux (OSM)"


def norm(s):
    return " ".join(str(s or "").replace("None", "").split())


def cached(name, fn):
    f = CACHE / f"{name}.pkl"
    if f.exists():
        return pickle.loads(f.read_bytes())
    v = fn()
    f.write_bytes(pickle.dumps(v))
    return v


# ---------------------------------------------------------------- OSM
def osm_iter(layer, city="paris", pre=None):
    with open(OSM / f"{city}_{layer}.geojsonl") as fh:
        for line in fh:
            if pre and not pre(line):
                continue
            f = json.loads(line)
            yield f["properties"], shape(f["geometry"])


# Ponti sulla Senna: nome OSM -> anno di apertura (nello stesso sito). Solo questi vengono disegnati.
BRIDGES = {
    "Pont Notre-Dame": 1507, "Pont Saint-Michel": 1378, "Petit-Pont": 1186, "Petit Pont": 1186,
    "Pont Neuf": 1607, "Pont Marie": 1635, "Pont Saint-Louis": 1634, "Pont au Double": 1634,
    "Pont au Change": 1647, "Pont de la Tournelle": 1656, "Pont Royal": 1689, "Pont de la Concorde": 1791,
    "Pont des Arts": 1804, "Pont d'Austerlitz": 1807, "Pont d'Iéna": 1814, "Pont de Grenelle": 1827,
    "Pont d'Arcole": 1828, "Pont de l'Archevêché": 1828, "Pont des Invalides": 1829, "Pont de Bercy": 1832,
    "Pont Louis-Philippe": 1834, "Pont du Carrousel": 1834, "Pont National": 1853, "Pont de l'Alma": 1856,
    "Passerelle Léopold-Sédar-Senghor": 1861, "Pont du Garigliano": 1866, "Pont de Sully": 1876,
    "Pont de Bir-Hakeim": 1878, "Pont de Tolbiac": 1882, "Pont Mirabeau": 1896, "Pont Alexandre III": 1900,
    "Pont Alexandre-III": 1900, "Passerelle Debilly": 1900,
    "Petit-Pont - Cardinal Lustiger": 1186, "Pont de Bir Hakeim": 1878, "Pont de Grenelle - Cadets de Saumur": 1827,
    # fuori Parigi
    "Pont de Neuilly": 1772, "Pont de Saint-Cloud": 1600, "Pont de Sèvres": 1820, "Pont de Suresnes": 1842,
    "Pont d'Asnières": 1823, "Pont de Clichy": 1822, "Pont d'Ivry": 1829, "Pont de Charenton": 1300,
}
CITY = (2.19, 48.79, 2.50, 48.93)  # area in cui si leggono i dati OSM di Parigi (lon/lat)
HW_W = {"trunk": 26, "primary": 24, "secondary": 18, "tertiary": 14, "unclassified": 10, "residential": 10,
        "living_street": 8, "pedestrian": 10, "road": 10, "trunk_link": 10, "primary_link": 10,
        "secondary_link": 10, "tertiary_link": 10}
# vie aperte dopo una certa data: (regex sul nome, anno di apertura, bbox lon/lat del tratto o None)
EXCL = [
    (r"^Avenue de l'Opéra$", 1879, None),
    (r"^Rue Réaumur$", 1897, None),
    (r"^Rue Étienne[- ]Marcel$", 1884, None),
    (r"^Rue du Louvre$", 1888, (2.338, 48.8625, 2.346, 48.869)),
    (r"^Boulevard Raspail$", 1913, (2.318, 48.8478, 2.332, 48.8565)),
    (r"^Boulevard Haussmann$", 1927, (2.3355, 48.8700, 2.3445, 48.8745)),
    (r"^Boulevard Saint[- ]Germain$", 1877, (2.3317, 48.8500, 2.3418, 48.8560)),
    (r"^Boulevard Henri[- ]IV$", 1876, None),
    (r"^Pont de Sully$", 1876, None),
    (r"^Avenue de France$", 1995, None),
    (r"Périphérique", 1973, None),
]
GREEN = [  # parchi: (regex, anno di apertura al pubblico o di sistemazione)
    (r"^Jardin des Tuileries$", 1667), (r"^Jardin du Luxembourg$", 1612), (r"^Jardin des Plantes$", 1640),
    (r"^Parc Monceau$", 1861), (r"^Parc des Buttes-Chaumont$", 1867), (r"^Parc Montsouris$", 1878),
    (r"^Bois de Boulogne$", 1858), (r"^Bois de Vincennes$", 1860), (r"^Champ-de-Mars$", 1909),
    (r"^Jardins? du Trocadéro$", 1878), (r"^Jardins des Champs-Élysées$", 1840), (r"^Square du Temple", 1857),
]


def thiers():
    """Poligono della cinta di Thiers: bordo a circa 60 m oltre l'asse dei boulevards des Maréchaux."""
    rx = re.compile(r"^(Boulevard (Masséna|Poniatowski|Soult|Davout|Mortier|Sérurier|Macdonald|Ney|Bessières|Berthier|"
                    r"Gouvion[- ]Saint[- ]Cyr|de l'Amiral[- ]Bruix|Lannes|Suchet|Murat|du Général[- ]Martial[- ]Valin|"
                    r"Victor|Lefebvre|Brune|Jourdan|Kellermann|d'Indochine|d'Algérie|du Général d'Armée Jean Simon)|Pont National|Pont du Garigliano)$")
    lines = [PARIS.geom(g) for p, g in osm_iter("highways", pre=lambda l: '"Boulevard ' in l or '"Pont ' in l)
             if rx.match(p["name"]) and p["hw"] not in ("cycleway", "footway", "path", "service", "steps")]
    u = unary_union(lines).buffer(260, quad_segs=4)
    big = max(getattr(u, "geoms", [u]), key=lambda g: g.area)
    poly = Polygon(big.exterior).buffer(-200, quad_segs=4)
    assert poly.area > 70e6, f"cinta di Thiers non chiusa: {poly.area / 1e6:.1f} km²"
    return poly


def era_osm(year):
    def build():
        inside = cached("thiers", thiers)
        if year >= 1925:   # cinta demolita (1919–29), la «zone» annessa e costruita: il limite si sposta verso l'esterno
            inside = inside.buffer(250, quad_segs=4)
        seine = unary_union([PARIS.geom(g).buffer(0) for p, g in osm_iter("water")
                             if "Seine" in (p["name"] or "") and g.intersects(shapely.box(*CITY))])
        streets, major, bridges, names = [], [], [], []
        ex = [(re.compile(r), y, b) for r, y, b in EXCL]
        for p, g in osm_iter("highways", pre=lambda l: '"tunnel": "yes"' not in l):
            hw, n = p["hw"], p["name"]
            b0 = g.bounds
            if b0[2] < CITY[0] or b0[0] > CITY[2] or b0[3] < CITY[1] or b0[1] > CITY[3]:
                continue
            if hw.startswith("motorway"):
                continue
            skip = False
            for r, y, b in ex:
                if year < y and n and r.search(n):
                    if b is None or g.intersects(shapely.box(*b)):
                        skip = True
                        break
            if skip:
                continue
            gp = PARIS.geom(g)
            if p["bridge"] in ("yes", "viaduct") and gp.intersects(seine):
                # ponte sulla Senna: solo se esisteva nell'anno della tavola
                if BRIDGES.get(n, 9999) <= year and hw not in ("cycleway", "steps", "path"):
                    bridges.append(gp.buffer(5 if "Passerelle" in n or n == "Pont des Arts" else 9, cap_style="flat"))
                    names.append((n, gp))
                continue
            if hw not in HW_W:
                continue
            if hw in ("trunk", "primary", "secondary") and not gp.within(inside):
                major.append(gp)
            streets.append(gp.buffer(HW_W[hw] / 2, quad_segs=2))
            if n:
                names.append((n, gp))
        water = unary_union([PARIS.geom(g).buffer(0) for p, g in osm_iter("water")
                             if p["water"] in ("river", "canal", "riverbank", "lake", "pond", "basin", "")
                             and g.intersects(shapely.box(*CITY))])
        green = []
        gx = [(re.compile(r), y) for r, y in GREEN]
        for p, g in osm_iter("green"):
            if not g.intersects(shapely.box(*CITY)):
                continue
            if p["kind"] == "cemetery" or any(r.search(p["name"] or "") and y <= year for r, y in gx):
                green.append(PARIS.geom(g).buffer(0))
        su = unary_union(streets)
        blocks = inside.difference(su).difference(water)
        blocks = [b for b in getattr(blocks, "geoms", [blocks]) if b.area > 150]
        return {"blocks": blocks, "water": water, "streets": names, "roads": unary_union(major).difference(inside),
                "green": unary_union(green), "bridges": unary_union(bridges).intersection(water.buffer(30)),
                "wallt": inside.exterior}
    return build


# ---------------------------------------------------------------- ALPAGE
def _alpage(fname, proj=PARIS):
    feats, _ = read_gpkg(ALPAGE / fname)
    return [(p, proj.geom(g)) for p, g in feats]


def fg_wall():
    return [g for p, g in _alpage("Enceintes.gpkg") if p.get("Libelle") == "Fermiers généraux"]


def bridges_1791(streets):
    return [g.buffer(8, cap_style="flat") for n, g in streets if n.lower().startswith("pont ")]


def era_1791():
    blocks = [g.buffer(0) for _, g in _alpage("Ilots_1791.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Hydro_1791.gpkg")])
    streets = [(norm(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie"))), g)
               for p, g in _alpage("Rues_1791.gpkg")]
    city = unary_union(blocks).buffer(60).buffer(-45)
    roads = unary_union([g for _, g in streets]).difference(city)
    bastille = unary_union([g for p, g in _alpage("Bastille.gpkg") if str(p.get("DD1")) == "1370"])
    return {"blocks": blocks, "water": water, "streets": streets, "roads": roads,
            "bridges": unary_union(bridges_1791(streets)).intersection(water.buffer(20)),
            "wallf": unary_union(fg_wall()), "bastille": bastille}


def era_1830():
    blocks = [g.buffer(0) for _, g in _alpage("Vasserot_2_Ilots_calibres.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Vasserot_2_Hydro.gpkg")])
    streets = [(norm(p.get("NOM_ENTIER") or p.get("NOM")), g) for p, g in _alpage("Vasserot_1_Voies.gpkg")]
    city = unary_union(blocks).buffer(60).buffer(-45)
    s1791 = [(norm(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie"))), g)
             for p, g in _alpage("Rues_1791.gpkg")]
    # fuori dal muro Vasserot non disegna: si usano le vie del 1791 (la rete esterna cambia poco)
    roads = unary_union([g for _, g in s1791]).difference(city)
    return {"blocks": blocks, "water": water, "streets": streets, "roads": roads,
            "b1791": unary_union(bridges_1791(s1791)), "wallf": unary_union(fg_wall())}


def osm_bridges(year, lo):
    """Ponti OSM aperti tra lo (escluso) e year (incluso), per completare le epoche ALPAGE."""
    out = []
    for p, g in osm_iter("highways", pre=lambda l: '"bridge": "yes"' in l):
        y = BRIDGES.get(p["name"])
        if y and lo < y <= year:
            out.append(PARIS.geom(g).buffer(5 if p["name"] == "Pont des Arts" else 8, cap_style="flat"))
    return unary_union(out) if out else None


def era(cfg):
    e, year = cfg["era"], cfg["year"]
    if e == "1791":
        return cached("era1791", era_1791)
    if e == "1830":
        d = dict(cached("era1830", era_1830))
        extra = cached(f"bridges1791-{year}", lambda: osm_bridges(year, 1791))
        b = unary_union([x for x in (d["b1791"], extra) if x is not None])
        d["bridges"] = b.intersection(d["water"].buffer(20))
        return d
    if e == "osm":
        return cached(f"osm{year}", era_osm(year))
    raise ValueError(e)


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


def street_label_path(streets, rx, box):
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


def build(mid, cfg, debug=False):
    proj = {"berlin": BERLIN, "vienna": VIENNA}.get(cfg.get("city", "paris"), PARIS)
    w_, s_, e_, n_ = cfg["bbox"]
    x0, y0 = proj.fwd(w_, n_)
    x1, y1 = proj.fwd(e_, s_)
    box = (x0, y0, x1, y1)
    W, H = x1 - x0, y1 - y0
    tol = tol_for(W)
    nd = 0 if tol >= 1 else 1
    E = era(cfg)
    year = cfg["year"]
    L = {}
    L["water"] = path_of(E["water"], box, tol, nd)
    L["bridges"] = path_of(E.get("bridges"), box, tol * 0.5, nd)
    L["blocks"] = path_of(unary_union([b for b in E["blocks"] if b.intersects(shapely.box(*box))]), box, tol, nd)
    L["green"] = path_of(E.get("green"), box, tol, nd)
    L["roads"] = path_of(E.get("roads"), box, tol, nd)
    if year < 1861:
        L["wallf"] = path_of(E.get("wallf") or unary_union(fg_wall()), box, tol * 0.5, nd)
    if 1844 <= year < 1920:   # cinta di Thiers: costruita 1841–44, demolita 1919–29
        L["wallt"] = path_of(E.get("wallt") or cached("thiers", thiers).exterior, box, tol, nd)
    if cfg.get("bastille") and E.get("bastille") is not None:
        L["bastille"] = path_of(E["bastille"], box, 0.3, 1)
    L = {k: v for k, v in L.items() if v}
    S = []
    for rx, text in cfg.get("sl", []):
        ln = street_label_path(E["streets"], rx, box)
        if ln is not None and ln.length > 120:
            S.append({"n": text, "d": svg_path(ln.simplify(tol * 3), nd)})
    src = ATTR[cfg["era"]] + ("; " + ATTR_THIERS if "wallt" in L else "")
    out = {"id": mid, "c": [proj.lon0, proj.lat0], "v": [round(x0, 1), round(y0, 1), round(W, 1), round(H, 1)],
           "era": cfg["era"], "year": year, "L": L, "S": S, "src": src[0].upper() + src[1:]}
    f = OUT / f"{mid}.json"
    f.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(f"{mid}: {round(W)}×{round(H)} m, tol {tol:.2f} m, {f.stat().st_size // 1024} KB")
    if debug:
        fetch_raster(mid, "GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", cfg["bbox"], (x0, y0, W, H), SITE / "debug", 3000)


def fetch_raster(mid, layer, bbox, xywh, folder, px=2000):
    """Immagine WMS dell'IGN (EPSG:4326, ordine lat,lon) che copre esattamente la bbox della tavola."""
    w_, s_, e_, n_ = bbox
    W, H = xywh[2], xywh[3]
    h = round(px * H / W)
    url = ("https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:4326&STYLES="
           f"&FORMAT=image/jpeg&LAYERS={layer}&BBOX={s_},{w_},{n_},{e_}&WIDTH={px}&HEIGHT={h}")
    folder.mkdir(parents=True, exist_ok=True)
    f = folder / f"{mid}.jpg"
    if not f.exists():
        r = requests.get(url, headers=UA, timeout=180)
        r.raise_for_status()
        f.write_bytes(r.content)
    return f


def main(args):
    debug = "--debug" in args
    ids = [a for a in args if not a.startswith("--")]
    cfg = json.loads((ROOT / "geo" / "maps.json").read_text())["maps"]
    for mid in ids or cfg:
        build(mid, cfg[mid], debug)


if __name__ == "__main__":
    main(sys.argv[1:])
