"""Costruisce i fondi delle tavole: web/public/data/base/<id>.json

    pave build            # tutte le tavole di geo/maps.json
    pave build m1792      # solo alcune
    pave build --debug    # scarica anche il Plan IGN attuale per web/debug.html (in web/debug/)

Per ogni tavola: Senna e acque, ponti, isolati, parchi, mura, strade fuori città, etichette di vie,
tutto proiettato (metri, equirettangolare locale, vedi pave.geo.proj.Proj), ritagliato alla bbox
e semplificato in proporzione alla scala.

Epoche:
  1791   ALPAGE: isolati, vie e acque del 1791 (da Verniquet), Bastiglia
  1830   ALPAGE: catasto Vasserot (1810–1836)
  osm    OpenStreetMap: isolati ricavati togliendo le vie (larghezza per classe) e le acque;
         per l'anno della tavola si tolgono le vie aperte dopo (EXCL) e i parchi non ancora creati.
         Fuori dalla cinta di Thiers solo le strade principali.
  berlin, vienna, milano  OpenStreetMap delle altre città, con mura e acque ricostruite
  europa Natural Earth: mare, laghi e grandi fiumi, senza confini (cambiano troppo tra il 1789 e il 1968)
  mondo  lo stesso da Lisbona a Pechino, per la tavola dell'epilogo
Per tutte: muro dei Fermiers généraux (ALPAGE, fino al 1860), cinta di Thiers (dal 1844, ricavata
dai boulevards des Maréchaux, che corrono lungo l'antica via militare interna).
"""

from __future__ import annotations

import json
import pickle
import re
import sys
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Any, NotRequired, TypedDict, TypeVar

import requests
import shapely
from shapely.geometry import LineString, Polygon, shape
from shapely.ops import linemerge, nearest_points, polygonize, unary_union

from pave.geo.gpkg import read_gpkg
from pave.geo.proj import (
    BARCELLONA,
    BERLIN,
    CITIES,
    DUBLINO,
    EUROPA,
    MILANO,
    MONDO,
    NAPOLI,
    PARIS,
    PIETRO,
    VARSAVIA,
    VIENNA,
    Proj,
)
from pave.geo.svg import svg_path
from pave.geo.types import BBox, Feature, Geom, Named, Props
from pave.paths import ALPAGE, BASES, CACHE, DEBUG, GEO, OSM, RAW, UA

T = TypeVar("T")


class MapCfg(TypedDict):
    """Una voce di geo/maps.json."""

    era: str
    year: int
    bbox: list[float]
    plan: NotRequired[str]
    relief: NotRequired[str]
    sl: NotRequired[list[list[str]]]
    bastille: NotRequired[bool]
    city: NotRequired[str]


class Era(TypedDict, total=False):
    """Strati di un'epoca, già proiettati in metri."""

    blocks: list[Geom]
    water: Geom
    streets: list[Named]
    roads: Geom
    bridges: Geom | None
    green: Geom
    wallf: Geom
    wallt: Geom | None
    bastille: Geom
    b1791: Geom
    rivers: Geom


ATTR = {
    "1791": "isolati, vie e acque 1791: ALPAGE (P. Rouet, L. Hermenault), ODbL; mura: ALPAGE (A.-L. Bethe et al.)",
    "1830": "isolati e acque 1810–1836: ALPAGE, catasto Vasserot (P. Rouet; A.-L. Bethe), ODbL",
    "osm": "isolati ricavati da © OpenStreetMap contributors, ODbL, togliendo le vie aperte dopo la data",
    "region": "Parigi: isolati e acque 1791, ALPAGE (ODbL); Senna, boschi e Versailles: © OpenStreetMap contributors "
    "(ODbL), dati attuali semplificati",
    "berlin": "isolati ricavati dalla pianta di J. C. Selter (1846, pubblico dominio) georeferenziata; acque e nomi "
    "delle vie: © OpenStreetMap contributors (ODbL)",
    "vienna": "isolati ricavati da © OpenStreetMap contributors (ODbL); bastioni e rivellini: Stadt Wien, "
    "data.wien.gv.at (CC BY 4.0), con il fronte della Burg del 1817–24; spalti dalla pianta di Guldenstein (1832); "
    "Linienwall lungo il Gürtel: tracciato indicativo",
}
ATTR["milano"] = (
    "isolati ricavati da © OpenStreetMap contributors (ODbL) togliendo le vie aperte dopo il 1848; mura spagnole "
    "dai viali dei Bastioni e, a nord-ovest, dalla pianta della SDUK (1832), con la piazza d'armi; Naviglio interno "
    "dalle vie che lo ricalcano, controllato sulla stessa pianta"
)
ATTR["europa"] = "coste, laghi e fiumi: Natural Earth (pubblico dominio)"
ATTR["mondo"] = "coste, laghi e fiumi: Natural Earth (pubblico dominio)"
ATTR["pietrogrado"] = (
    "isolati ricavati da © OpenStreetMap contributors (ODbL) togliendo le vie e i ponti aperti dopo il 1917, "
    "controllati sulla pianta di Suvorin (1916–17, pubblico dominio)"
)
ATTR["napoli"] = (
    "edifici e mare ricavati dalla pianta del War Office (G.S.G.S. 4380, 1943, pubblico dominio) georeferenziata; "
    "parchi e nomi delle vie: © OpenStreetMap contributors (ODbL)"
)
ATTR["barcellona"] = (
    "isolati ricavati da © OpenStreetMap contributors (ODbL) togliendo le vie aperte dopo il 1936, dentro la città "
    "costruita della pianta dell'Army Map Service (1943, pubblico dominio); costa e porto controllati sulla "
    "stessa pianta"
)
ATTR["varsavia"] = (
    "isolati ricavati da © OpenStreetMap contributors (ODbL) togliendo le vie aperte dopo il 1944, dentro la città "
    "costruita della pianta dell'insurrezione (settembre 1944, CC0) e senza il ghetto raso al suolo nel 1943 "
    "(contorno indicativo); il disegno del centro, ricostruito dopo il 1945, è quello di oggi"
)
ATTR["berlin1919"] = (
    "isolati e acque ricavati dalla pianta di J. Straube (1910, 1:4000; Landesarchiv Berlin, dl-de/zero-2.0); "
    "fuori dalla pianta e nomi delle vie: © OpenStreetMap contributors (ODbL)"
)
ATTR["dublino"] = (
    "isolati ricavati da © OpenStreetMap contributors (ODbL) togliendo le vie e i ponti aperti dopo il 1916, dentro la "
    "città costruita della pianta dell'Ordnance Survey (rilievo del 1906–08, riveduta nel 1931, pubblico dominio)"
)
ATTR_THIERS = "cinta di Thiers ricostruita dai boulevards des Maréchaux (OSM)"

# fmt: off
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
CITY: BBox = (2.19, 48.79, 2.50, 48.93)  # area in cui si leggono i dati OSM di Parigi (lon/lat)
# larghezza in metri delle vie OSM per classe, per ricavare gli isolati
HW_W = {"trunk": 26, "primary": 24, "secondary": 18, "tertiary": 14, "unclassified": 10, "residential": 10,
        "living_street": 8, "pedestrian": 10, "road": 10, "trunk_link": 10, "primary_link": 10,
        "secondary_link": 10, "tertiary_link": 10}
# vie aperte dopo una certa data: (regex sul nome, anno di apertura, bbox lon/lat del tratto o None)
EXCL: list[tuple[str, int, BBox | None]] = [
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
MARECHAUX = re.compile(
    r"^(Boulevard (Masséna|Poniatowski|Soult|Davout|Mortier|Sérurier|Macdonald|Ney|Bessières|Berthier|"
    r"Gouvion[- ]Saint[- ]Cyr|de l'Amiral[- ]Bruix|Lannes|Suchet|Murat|du Général[- ]Martial[- ]Valin|"
    r"Victor|Lefebvre|Brune|Jourdan|Kellermann|d'Indochine|d'Algérie|du Général d'Armée Jean Simon)"
    r"|Pont National|Pont du Garigliano)$"
)
# fmt: on


def norm(s: object) -> str:
    """Nome di via ripulito: spazi singoli, senza i «None» dei campi vuoti."""
    return " ".join(str(s or "").replace("None", "").split())


def cached[T](name: str, fn: Callable[[], T]) -> T:
    """Risultato di fn() salvato in geo/raw/cache/<name>.pkl (cancellare il file per ricalcolarlo)."""
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{name}.pkl"
    if f.exists():
        value: T = pickle.loads(f.read_bytes())
        return value
    value = fn()
    f.write_bytes(pickle.dumps(value))
    return value


def geoms(g: Geom) -> list[Geom]:
    """Le parti di una geometria multipla, o la geometria stessa."""
    return list(getattr(g, "geoms", [g]))


def largest(g: Geom) -> Geom:
    return max(geoms(g), key=lambda x: x.area)


def parts(g: Geom, min_area: float = 150) -> list[Geom]:
    return [b for b in geoms(g) if b.area > min_area]


def outside(bounds: BBox, box: BBox) -> bool:
    """True se il rettangolo bounds (minx, miny, maxx, maxy) è tutto fuori da box."""
    return bounds[2] < box[0] or bounds[0] > box[2] or bounds[3] < box[1] or bounds[1] > box[3]


# ---------------------------------------------------------------- OSM
def osm_iter(layer: str, city: str = "paris", pre: Callable[[str], bool] | None = None) -> Iterator[Feature]:
    """Feature di geo/raw/osm/<city>_<layer>.geojsonl; pre filtra le righe prima del parsing (più veloce)."""
    with (OSM / f"{city}_{layer}.geojsonl").open() as fh:
        for line in fh:
            if pre and not pre(line):
                continue
            f = json.loads(line)
            yield f["properties"], shape(f["geometry"])


def thiers() -> Geom:
    """Poligono della cinta di Thiers: bordo a circa 60 m oltre l'asse dei boulevards des Maréchaux."""
    lines = [
        PARIS.geom(g)
        for p, g in osm_iter("highways", pre=lambda line: '"Boulevard ' in line or '"Pont ' in line)
        if MARECHAUX.match(p["name"]) and p["hw"] not in ("cycleway", "footway", "path", "service", "steps")
    ]
    u = unary_union(lines).buffer(260, quad_segs=4)
    poly = Polygon(largest(u).exterior).buffer(-200, quad_segs=4)
    assert poly.area > 70e6, f"cinta di Thiers non chiusa: {poly.area / 1e6:.1f} km²"
    return poly


def excluded(name: str, g: Geom, year: int, rules: list[tuple[re.Pattern[str], int, BBox | None]]) -> bool:
    """True se la via non esisteva ancora nell'anno della tavola (EXCL)."""
    for rx, opened, bbox in rules:
        if year < opened and name and rx.search(name) and (bbox is None or g.intersects(shapely.box(*bbox))):
            return True
    return False


def era_osm(year: int) -> Callable[[], Era]:
    def build() -> Era:
        inside = cached("thiers", thiers)
        if year >= 1925:  # cinta demolita (1919–29), la «zone» annessa e costruita: il limite si sposta verso l'esterno
            inside = inside.buffer(250, quad_segs=4)
        city_box = shapely.box(*CITY)
        seine = unary_union(
            [
                PARIS.geom(g).buffer(0)
                for p, g in osm_iter("water")
                if "Seine" in (p["name"] or "") and g.intersects(city_box)
            ]
        )
        streets: list[Geom] = []
        major: list[Geom] = []
        bridges: list[Geom] = []
        names: list[Named] = []
        rules = [(re.compile(r), y, b) for r, y, b in EXCL]
        for p, g in osm_iter("highways", pre=lambda line: '"tunnel": "yes"' not in line):
            hw, n = p["hw"], p["name"]
            if outside(g.bounds, CITY) or hw.startswith("motorway") or excluded(n, g, year, rules):
                continue
            gp = PARIS.geom(g)
            if p["bridge"] in ("yes", "viaduct") and gp.intersects(seine):
                # ponte sulla Senna: solo se esisteva nell'anno della tavola
                if BRIDGES.get(n, 9999) <= year and hw not in ("cycleway", "steps", "path"):
                    width = 5 if "Passerelle" in n or n == "Pont des Arts" else 9
                    bridges.append(gp.buffer(width, cap_style="flat"))
                    names.append((n, gp))
                continue
            if hw not in HW_W:
                continue
            if hw in ("trunk", "primary", "secondary") and not gp.within(inside):
                major.append(gp)
            streets.append(gp.buffer(HW_W[hw] / 2, quad_segs=2))
            if n:
                names.append((n, gp))
        water = unary_union(
            [
                PARIS.geom(g).buffer(0)
                for p, g in osm_iter("water")
                if p["water"] in ("river", "canal", "riverbank", "lake", "pond", "basin", "") and g.intersects(city_box)
            ]
        )
        parks = [(re.compile(r), y) for r, y in GREEN]
        green = [
            PARIS.geom(g).buffer(0)
            for p, g in osm_iter("green")
            if g.intersects(city_box)
            and (p["kind"] == "cemetery" or any(rx.search(p["name"] or "") and y <= year for rx, y in parks))
        ]
        blocks = inside.difference(unary_union(streets)).difference(water)
        return {
            "blocks": parts(blocks),
            "water": water,
            "streets": names,
            "roads": unary_union(major).difference(inside),
            "green": unary_union(green),
            "bridges": unary_union(bridges).intersection(water.buffer(30)),
            # la cinta di Thiers è demolita nel 1919–29: dopo non si disegna più
            "wallt": inside.exterior if year < 1920 else None,
        }

    return build


# ---------------------------------------------------------------- ALPAGE
def _alpage(fname: str, proj: Proj = PARIS) -> list[Feature]:
    feats, _ = read_gpkg(ALPAGE / fname)
    return [(p, proj.geom(g)) for p, g in feats]


def _streets_1791() -> list[Named]:
    return [
        (norm(" ".join(str(p.get(k) or "") for k in ("type_voie", "particule", "nom_voie"))), g)
        for p, g in _alpage("Rues_1791.gpkg")
    ]


def fg_wall() -> list[Geom]:
    return [g for p, g in _alpage("Enceintes.gpkg") if p.get("Libelle") == "Fermiers généraux"]


def bridges_1791(streets: list[Named]) -> list[Geom]:
    return [g.buffer(8, cap_style="flat") for n, g in streets if n.lower().startswith("pont ")]


def era_1791() -> Era:
    blocks = [g.buffer(0) for _, g in _alpage("Ilots_1791.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Hydro_1791.gpkg")])
    streets = _streets_1791()
    city = unary_union(blocks).buffer(60).buffer(-45)
    roads = unary_union([g for _, g in streets]).difference(city)
    bastille = unary_union([g for p, g in _alpage("Bastille.gpkg") if str(p.get("DD1")) == "1370"])
    return {
        "blocks": blocks,
        "water": water,
        "streets": streets,
        "roads": roads,
        "bridges": unary_union(bridges_1791(streets)).intersection(water.buffer(20)),
        "wallf": unary_union(fg_wall()),
        "bastille": bastille,
    }


def era_1830() -> Era:
    blocks = [g.buffer(0) for _, g in _alpage("Vasserot_2_Ilots_calibres.gpkg")]
    water = unary_union([g.buffer(0) for _, g in _alpage("Vasserot_2_Hydro.gpkg")])
    streets = [(norm(p.get("NOM_ENTIER") or p.get("NOM")), g) for p, g in _alpage("Vasserot_1_Voies.gpkg")]
    city = unary_union(blocks).buffer(60).buffer(-45)
    s1791 = _streets_1791()
    # fuori dal muro Vasserot non disegna: si usano le vie del 1791 (la rete esterna cambia poco)
    roads = unary_union([g for _, g in s1791]).difference(city)
    return {
        "blocks": blocks,
        "water": water,
        "streets": streets,
        "roads": roads,
        "b1791": unary_union(bridges_1791(s1791)),
        "wallf": unary_union(fg_wall()),
    }


def osm_bridges(year: int, after: int) -> Geom | None:
    """Ponti OSM aperti tra after (escluso) e year (incluso), per completare le epoche ALPAGE."""
    out = []
    for p, g in osm_iter("highways", pre=lambda line: '"bridge": "yes"' in line):
        opened = BRIDGES.get(p["name"])
        if opened and after < opened <= year:
            out.append(PARIS.geom(g).buffer(5 if p["name"] == "Pont des Arts" else 8, cap_style="flat"))
    return unary_union(out) if out else None


# ---------------------------------------------------------------- altre città e regione
def osm_water(city: str, proj: Proj, box: BBox, keep: Callable[[Props], bool], min_area: float = 1500) -> Geom:
    bb = shapely.box(*box)
    out = [proj.geom(g).buffer(0) for p, g in osm_iter("water", city) if g.intersects(bb) and keep(p)]
    return unary_union([g for g in geoms(unary_union(out)) if g.area >= min_area])


def osm_streets(
    city: str,
    proj: Proj,
    box: BBox,
    excl: tuple[str, ...] | list[str] = (),
    bridge: tuple[str, ...] = ("yes", "viaduct"),
) -> tuple[Geom, list[Named], Geom]:
    """Vie (buffer per classe), nomi e ponti di una città, dentro una bbox lon/lat.
    bridge: valori del tag che fanno un ponte (a Pietrogrado anche i ponti mobili sulla Neva, movable)."""
    rules = [re.compile(r) for r in excl]
    streets: list[Geom] = []
    names: list[Named] = []
    bridges: list[Geom] = []
    for p, g in osm_iter("highways", city, pre=lambda line: '"tunnel": "yes"' not in line):
        hw, n = p["hw"], p["name"]
        if hw not in HW_W or outside(g.bounds, box) or (n and any(r.search(n) for r in rules)):
            continue
        gp = proj.geom(g)
        streets.append(gp.buffer(HW_W[hw] / 2, quad_segs=2))
        if p.get("bridge") in bridge:
            bridges.append(gp.buffer(max(6, HW_W[hw] / 2), cap_style="flat"))
        if n:
            names.append((n, gp))
    return unary_union(streets), names, unary_union(bridges)


def osm_green(city: str, proj: Proj, box: BBox, ok: Callable[[Props, Geom], Any]) -> Geom:
    bb = shapely.box(*box)
    return unary_union([proj.geom(g).buffer(0) for p, g in osm_iter("green", city) if g.intersects(bb) and ok(p, g)])


def era_region() -> Era:
    """5–6 ottobre 1789: Parigi del 1791 e la strada di Versailles."""
    e1791 = cached("era1791", era_1791)
    box = (2.08, 48.76, 2.39, 48.89)
    fg = Polygon(largest(unary_union(fg_wall()).buffer(80)).exterior)
    wout = osm_water(
        "paris",
        PARIS,
        box,
        lambda p: p["water"] in ("river", "canal", "riverbank", "lake", "pond", "basin", "reservoir", ""),
        2500,
    ).difference(fg)
    water = unary_union([e1791["water"], wout])
    green = osm_green(
        "paris",
        PARIS,
        box,
        lambda p, g: (
            (p["kind"] in ("forest", "wood") and PARIS.geom(g).area > 1.5e5)
            or (p["kind"] in ("park", "garden") and PARIS.geom(g).area > 3e5)
        ),
    ).difference(fg)
    vpoly = PARIS.geom(
        Polygon(
            [
                (2.1180, 48.8000),
                (2.1185, 48.8090),
                (2.1290, 48.8135),
                (2.1420, 48.8125),
                (2.1430, 48.8030),
                (2.1370, 48.7945),
                (2.1240, 48.7950),
            ]
        )
    )
    vst, _, _ = osm_streets("paris", PARIS, (2.11, 48.79, 2.15, 48.82))
    vblocks = vpoly.difference(vst).difference(water)
    return {
        "blocks": e1791["blocks"] + parts(vblocks),
        "water": water,
        "green": green,
        "streets": e1791["streets"],
        "bridges": e1791.get("bridges"),
    }


def berlin_water(p: Props) -> bool:
    """Acque di Berlino che c'erano nel 1848 (il Landwehrkanal si scava nel 1845–50, i porti dopo)."""
    return bool(
        p["water"] in ("river", "canal", "riverbank", "")
        and (p["name"] or "") not in ("Landwehrkanal", "Engelbecken", "Urbanhafen", "Humboldthafen")
    )


def hist_layers(city: str, proj: Proj) -> dict[str, Geom]:
    """Strati di geo/hist/<città>.geojson (pave hist), uniti per tipo e proiettati."""
    out: dict[str, list[Geom]] = {}
    for f in json.loads((GEO / "hist" / f"{city}.geojson").read_text())["features"]:
        out.setdefault(f["properties"]["kind"], []).append(proj.geom(shape(f["geometry"])).buffer(0))
    return {k: unary_union(v) for k, v in out.items()}


def era_berlin() -> Era:
    """Berlino 1848: isolati della pianta di Selter (1846) dove c'è (pave hist berlin), OSM fuori; acque e nomi OSM."""
    box = (13.355, 52.492, 13.445, 52.538)
    bb = BERLIN.box(box)
    hist = hist_layers("berlin", BERLIN)
    water = unary_union([osm_water("berlin", BERLIN, box, berlin_water, 3000), hist.get("acqua")])
    # vie aperte dopo il 1848 che tagliano isolati di allora (conta solo fuori dalla pianta)
    st, names, br = osm_streets("berlin", BERLIN, box, excl=[r"^Karl-Liebknecht-Straße$", r"^Grunerstraße$"])
    cover = hist["copertura"]
    blocks = unary_union([hist["isolati"].difference(water), bb.difference(st).difference(water).difference(cover)])
    green = osm_green(
        "berlin",
        BERLIN,
        box,
        lambda p, g: re.search(
            r"^(Großer Tiergarten|Tiergarten|Lustgarten|Monbijoupark|Volkspark Friedrichshain)$", p["name"] or ""
        ),
    )
    return {
        "blocks": parts(blocks),
        "water": water,
        "green": green,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
    }


B19_BOX = (13.320, 52.485, 13.452, 52.540)
"""Berlino 1919: dal Kurfürstendamm alla stazione di Slesia, da Wedding a Kreuzberg."""
# parchi e giardini che c'erano già nel 1919 (non quelli sui binari e sui vuoti del dopoguerra: Gleisdreieck, Mauerpark,
# Görlitzer Park, Spreebogen)
B19_GREEN = (
    r"^(Großer Tiergarten|Tiergarten|Lustgarten|Monbijoupark|Volkspark Friedrichshain|Volkspark Humboldthain|"
    r"Viktoriapark|Kleiner Tiergarten|Invalidenpark|Volkspark Hasenheide|Treptower Park|Zoologischer Garten Berlin|"
    r"Schillerpark|Märchenbrunnen)$"
)


def era_berlin1919() -> Era:
    """Berlino 1919: isolati e acque della pianta di Straube (1910) dove c'è (pave hist berlin1919), OSM fuori; nomi
    delle vie OSM (le tavole etichettano solo le vie con il nome di allora, in geo/maps.json)."""
    bb = BERLIN.box(B19_BOX)
    hist = hist_layers("berlin1919", BERLIN)
    cover = hist["copertura"]
    osm_w = osm_water("berlin", BERLIN, B19_BOX, lambda p: p["water"] in ("river", "canal", "riverbank", ""), 3000)
    water = unary_union([hist["acqua"], osm_w.difference(cover)])
    st, names, br = osm_streets("berlin", BERLIN, B19_BOX)
    green = osm_green("berlin", BERLIN, B19_BOX, lambda p, g: re.match(B19_GREEN, p["name"] or ""))
    outside = bb.difference(st).difference(water).difference(green).difference(cover)
    blocks = unary_union([hist["isolati"].difference(water), outside])
    return {
        "blocks": parts(blocks),
        "water": water,
        "green": green,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
    }


# Vienna 1848 ---------------------------------------------------------------
WIEN_OGD = RAW / "wien" / "stadtbefestigung.json"
"""Fortificazione del XVI–XIX secolo (Stadt Wien, data.wien.gv.at, CC BY 4.0): bastioni, cortine, rivellini."""
WIEN_HIST = GEO / "hist" / "vienna.geojson"
"""Spalti e Holzstätte ricavati dalla pianta di Guldenstein (1832) georeferenziata (pianta wien1832)."""
WIEN_BURGTOR = (16.36270, 48.20565)
"""Il Burgtor del 1824 (OSM): la cortina del fronte della Burg rifatto nel 1817–24 passa di qui."""
WIEN_GONE = ("Burgbastion",)
"""Bastioni del livello comunale che nel 1848 non c'erano più (quello della Burg salta con i francesi nel 1809)."""


def wien_cinta(box: BBox) -> tuple[Geom, list[Geom]]:
    """Cinta bastionata del 1848 e rivellini.

    Bastioni e cortine vengono dal livello comunale, che però è un insieme di epoche: davanti alla Burg disegna il
    bastione del Seicento, fatto saltare nel 1809. Nel 1817–24 al suo posto si costruisce un fronte più avanzato,
    con due opere che chiudono il Volksgarten e il Kaisergarten (oggi Burggarten) e la cortina del nuovo Burgtor:
    lo si ricava dai contorni OSM dei due giardini, che lo ricalcano, e dal Burgtor. Le cortine che fiancheggiavano il
    vecchio bastione restano dentro il nuovo fronte e si tolgono.
    """
    feats = [
        (f["properties"], VIENNA.geom(shape(f["geometry"])).buffer(0))
        for f in json.loads(WIEN_OGD.read_text())["features"]
    ]
    garden = osm_green("vienna", VIENNA, box, lambda p, g: p["name"] in ("Volksgarten", "Burggarten"))
    gardens = sorted(geoms(garden), key=lambda g: -g.area)[:2]  # i due giardini (il Volksgarten è il più grande)
    burg = unary_union([g for p, g in feats if p["OBJEKT"] in WIEN_GONE])
    front0 = unary_union([*gardens, burg])
    # cortina del Burgtor: dallo spigolo del Volksgarten a quello del Burggarten più vicini alla porta, verso la Burg
    tor = shapely.Point(VIENNA.fwd(*WIEN_BURGTOR))
    a, b = (nearest_points(largest(g).exterior, tor)[0] for g in gardens)
    dx, dy = b.x - a.x, b.y - a.y
    nx, ny = dy / (dx * dx + dy * dy) ** 0.5, -dx / (dx * dx + dy * dy) ** 0.5
    if (burg.centroid.x - a.x) * nx + (burg.centroid.y - a.y) * ny < 0:
        nx, ny = -nx, -ny
    strip = Polygon([(a.x, a.y), (b.x, b.y), (b.x + 60 * nx, b.y + 60 * ny), (a.x + 60 * nx, a.y + 60 * ny)])
    front = unary_union([front0, strip]).buffer(55, join_style="mitre").buffer(-55, join_style="mitre")
    near = front0.buffer(30)
    parts_ = [
        g
        for p, g in feats
        if (p["ANSPRACHE"] == "Bastion" and p["OBJEKT"] not in WIEN_GONE)
        or (
            p["ANSPRACHE"] == "Kurtine"
            and p["FLAECHENTYP"] == "Umrissfläche"
            and g.intersection(near).area < 0.5 * g.area
        )
    ]
    cinta = unary_union([g.buffer(1.5, join_style="mitre") for g in parts_] + [front]).buffer(-1.5, join_style="mitre")
    cinta = largest(cinta)
    ravelins = [
        g
        for p, g in feats
        if p["ANSPRACHE"] == "Ravelin" and p["FLAECHENTYP"] == "Umrissfläche" and not g.centroid.within(front)
    ]
    print(f"  Vienna: cinta {cinta.area / 1e4:.1f} ha, {len(ravelins)} rivellini")
    return cinta, ravelins


def wien_hist(kind: str) -> Geom:
    """Le aree di un tipo (glacis, aperto) di geo/hist/vienna.geojson, proiettate."""
    feats = json.loads(WIEN_HIST.read_text())["features"]
    return unary_union([VIENNA.geom(shape(f["geometry"])).buffer(0) for f in feats if f["properties"]["kind"] == kind])


def era_vienna() -> Era:
    box = (16.320, 48.178, 16.430, 48.238)
    bb = VIENNA.box(box)
    water = osm_water("vienna", VIENNA, box, lambda p: (p["name"] or "") in ("Wien", "Donaukanal"), 3000)
    st, names, br = osm_streets("vienna", VIENNA, box)
    cinta, ravelins = wien_cinta(box)
    town = Polygon(cinta.exterior)  # la città dentro l'escarpa, bastioni compresi
    inner = town.difference(cinta)  # la città senza bastioni e cortine
    # fossato, strada coperta e riva del Donaukanal: tutto ciò che sta entro 150 m dall'escarpa, dal lato della città
    band = [g for g in geoms(town.buffer(150).difference(town).difference(water)) if g.distance(town) < 1]
    glacis = wien_hist("glacis")
    opened = unary_union([*band, glacis, wien_hist("aperto")]).difference(water)
    blocks = bb.difference(st).difference(water)
    blocks = unary_union([blocks.intersection(inner), blocks.difference(town).difference(opened)])
    parks = osm_green(
        "vienna",
        VIENNA,
        box,
        lambda p, g: re.search(
            r"^(Volksgarten|Burggarten|Augarten|Belvederegarten|Schwarzenberggarten|Liechtensteinpark|.*Prater.*)$",
            p["name"] or "",
        ),
    )
    gurtel = unary_union([g for n, g in names if n.endswith(("gürtel", "Gürtel"))])
    wall = unary_union([cinta.exterior.buffer(3), *(largest(r).exterior.buffer(2) for r in ravelins)])
    return {
        "blocks": parts(blocks),
        "water": water,
        "green": unary_union([glacis.difference(water), parks]),
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
        "wallf": wall,
        "wallt": gurtel,
    }


# Milano 1848 ---------------------------------------------------------------
# viali sul tracciato delle mura spagnole, dal lato della città dove ce ne sono due
MI_WALLS = (
    r"^(Viale Luigi Majno|Viale Bianca Maria|Viale Regina Margherita|Viale Monte Nero|Viale Emilio Caldara|"
    r"Viale Angelo Filippetti|Viale Beatrice d'Este|Viale Gian Galeazzo|Viale Gabriele d'Annunzio|Viale Papiniano|"
    r"Viale di Porta Vercellina|Viale Elvezia|Viale Montello|Bastioni di Porta Volta|Viale Francesco Crispi|"
    r"Bastioni di Porta Nuova|Viale Monte Santo|Bastioni di Porta Venezia)$"
)
# da porta Tenaglia a porta Vercellina nessuna via ricalca le mura: il muro della piazza d'armi ricalcato sulla
# pianta della SDUK (1832) georeferenziata, con il dente vicino all'Arena, il varco dell'Arco della Pace e la rientranza
# del Portello; fuori restava una fascia di orti e canali, dentro la spianata
MI_NW = (
    (9.18039, 45.47781),
    (9.17809, 45.47732),
    (9.17681, 45.47682),
    (9.17572, 45.47758),
    (9.17303, 45.47570),
    (9.17232, 45.47534),
    (9.16963, 45.47336),
    (9.17207, 45.47143),
    (9.17425, 45.46869),
    (9.16951, 45.46797),
    (9.16880, 45.46775),
    (9.16874, 45.46748),
    (9.16643, 45.46698),
    (9.16547, 45.46689),
    (9.16547, 45.46618),
    (9.16586, 45.46604),
)
# Naviglio interno (coperto nel 1929–30) e Naviglio di San Gerolamo lungo via Carducci (coperto nel 1892)
MI_NAV = (
    r"^(Via San Marco|Via Fatebenefratelli|Via Senato|Via San Damiano|Via Visconti di Modrone|Via Francesco Sforza|"
    r"Via Santa Sofia|Via Molino delle Armi|Via Edmondo De Amicis|Via Giosuè Carducci|Via Conca del Naviglio)$"
)
# vie aperte dopo il 1848 nella città dentro le mura
MI_EXCL = [
    r"^Via Dante$",  # 1886–90
    r"^Galleria Vittorio Emanuele II$",  # 1865–67, con le vie intorno
    r"^Via Ugo Foscolo$",
    r"^Via Silvio Pellico$",
    r"^Via Mengoni$",
    r"^Piazza della Scala$",  # 1858
    r"^Via Cordusio$",  # 1889
    r"^Piazza Cordusio$",
    r"^Foro Buonaparte$",  # quartiere del Castello, anni 1880
    r"^Via Luca Beltrami$",
    r"^Largo Cairoli$",
    r"^Corso Giacomo Matteotti$",  # 1926–34
    r"^Corso Europa$",  # anni 1950
    r"^Piazza Armando Diaz$",  # anni 1930
    r"^Via Agostino Albricci$",
    r"^Via Paolo da Cannobio$",
]
# strade fuori dalle mura, verso le porte (i corsi di oggi ricalcano le strade postali)
MI_ROADS = (
    r"^(Corso Buenos Aires|Corso Sempione|Corso Vercelli|Corso San Gottardo|Corso Lodi|Corso Ventidue Marzo|Corso Como|"
    r"Via Melchiorre Gioia|Alzaia Naviglio Grande|Ripa di Porta Ticinese|Alzaia Naviglio Pavese|Viale Monza)$"
)
# il Castello Sforzesco (contorno OSM semplificato): nel parco Sempione, che si toglie come piazza d'armi
MI_CASTELLO = (
    (9.17778, 45.47035),
    (9.17938, 45.46918),
    (9.17935, 45.46909),
    (9.17947, 45.46903),
    (9.17958, 45.46908),
    (9.17956, 45.46918),
    (9.18111, 45.47019),
    (9.18125, 45.47017),
    (9.18134, 45.47025),
    (9.18126, 45.47034),
    (9.18112, 45.47033),
    (9.17980, 45.47134),
    (9.18002, 45.47148),
    (9.17993, 45.47155),
    (9.17973, 45.47143),
    (9.17960, 45.47153),
)
MI_GREEN = r"^(Giardini pubblici Indro Montanelli|Giardino della Guastalla)$"


def era_milano() -> Era:
    box = (9.140, 45.440, 9.235, 45.490)
    st, names, br = osm_streets("milano", MILANO, box, excl=MI_EXCL)
    rx = re.compile(MI_WALLS)
    nw = MILANO.geom(LineString(MI_NW))
    rl = unary_union([g for n, g in names if rx.match(n)] + [nw]).buffer(160, quad_segs=4)
    ring = Polygon(largest(rl).exterior).buffer(-160, quad_segs=4)
    # a nord-ovest il muro segue esattamente il ricalco: si toglie quello che sta fuori e si aggiunge quello dentro
    x0, y0 = nw.coords[0]
    x1, y1 = nw.coords[-1]
    out = Polygon([*nw.coords, (x1 - 400, y1), (x1 - 400, y0 - 400), (x0 - 50, y0 - 400)])
    into = Polygon([*nw.coords, (x1 + 200, y1 + 50), (x1 + 900, y1 - 100), (x0 + 50, y0 + 100)])
    inner = largest(ring.difference(out).union(into).buffer(0))
    print(f"  Milano: città dentro le mura {inner.area / 1e6:.2f} km²")
    nav = re.compile(MI_NAV)
    canals = [g.buffer(6) for n, g in names if nav.match(n)]
    for p, g in osm_iter("waterways", "milano"):
        name = p["name"] or ""
        if name in ("Naviglio Grande", "Naviglio Pavese", "Naviglio Martesana", "Darsena"):
            canals.append(MILANO.geom(g).buffer(9))
    water = unary_union(
        [
            osm_water("milano", MILANO, box, lambda p: (p["name"] or "") in ("Darsena", "Conca di Viarenna"), 500),
            *canals,
        ]
    )
    # il Castello e la piazza d'armi (oggi parco Sempione): nel 1848 spianata militare, senza isolati
    armi = osm_green("milano", MILANO, box, lambda p, g: p["name"] == "Parco Sempione")
    green = osm_green("milano", MILANO, box, lambda p, g: re.match(MI_GREEN, p["name"] or ""))
    castello = MILANO.geom(Polygon(MI_CASTELLO))
    # dalla pianta della SDUK (pave hist milano): spianata della piazza d'armi e Foro, isolati di piazza del Duomo
    hist = hist_layers("milano", MILANO)
    blocks = inner.difference(st).difference(water).difference(armi.buffer(10)).difference(green)
    blocks = blocks.difference(hist.get("aperto", Polygon())).union(hist.get("isolato", Polygon()))
    rr = re.compile(MI_ROADS)
    roads = unary_union([g.buffer(7) for n, g in names if rr.match(n)]).difference(inner.buffer(20))
    return {
        "blocks": [*parts(blocks), castello],
        "water": water,
        "green": green,
        "roads": roads,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
        "wallf": inner.exterior.buffer(6),
    }


NA_BOX = (14.200, 40.822, 14.295, 40.878)
"""Napoli: dal Vomero e da Mergellina alla stazione e al porto (un po' più largo delle tavole)."""


def era_napoli_oggi() -> Era:
    """Isolati di oggi (OSM: il riquadro meno le vie): riferimento per georeferenziare la pianta del 1943."""
    st, names, br = osm_streets("napoli", NAPOLI, NA_BOX)
    water = osm_water("napoli", NAPOLI, NA_BOX, lambda p: True, 500)
    blocks = NAPOLI.box(NA_BOX).difference(st).difference(water)
    return {"blocks": parts(blocks), "water": water, "streets": names, "bridges": br}


# parchi e giardini che c'erano già nel 1943 (OpenStreetMap)
NA_GREEN = (
    r"^(Villa Comunale|Parco Villa Floridiana|Real Bosco di Capodimonte|Orto Botanico di Napoli|"
    r"Giardini del Molosiglio|Parco dell'Osservatorio Astronomico di Capodimonte)$"
)


def era_napoli() -> Era:
    """Napoli 1943: edifici e mare dalla pianta del War Office (pave hist napoli); parchi e nomi delle vie da OSM."""
    hist = hist_layers("napoli", NAPOLI)
    _, names, _ = osm_streets("napoli", NAPOLI, NA_BOX)
    cover = hist["copertura"]
    green = osm_green("napoli", NAPOLI, NA_BOX, lambda p, g: re.match(NA_GREEN, p["name"] or ""))
    blocks = unary_union([hist["isolati"], hist.get("isolato", Polygon())])
    return {
        "blocks": parts(blocks, 40),
        "water": hist["acqua"],
        "green": unary_union([green.intersection(cover), hist.get("campo", Polygon())]),
        "streets": names,
    }


PI_BOX = (30.255, 59.895, 30.420, 59.990)
"""Pietrogrado: dalle stazioni del sud alle fabbriche del lato di Vyborg, dall'isola Vasil'evskij a Smol'nyj."""
# vie e ponti aperti dopo il 1917 (OpenStreetMap)
PI_EXCL = [
    r"^мост Александра Невского$",  # 1965
    r"^Кантемировский мост$",  # 1982
    r"^Ушаковский мост$",  # 1955
    r"^Володарский мост$",  # 1936
]
# parchi, giardini e cimiteri che c'erano nel 1917 (il Campo di Marte no: era una piazza d'armi, sistemata a giardino
# nel 1920–23)
PI_GREEN = (
    r"^(Таврический сад|Александровский парк|Парк-дендрарий Ботанического сада Петра Великого|Летний сад|"
    r"Михайловский сад|Александровский сад|Юсуповский сад|Лопухинский сад|Митрополичий сад|Сад Аничкова дворца|"
    r"Румянцевский сад|Михайловский сквер|Екатерининский сквер|Никольский сад|Сампсониевский сад)$"
)


# piazze che per OpenStreetMap sono aree pedonali, non vie: i sentieri che le attraversano le dividono in pezzi che
# sembrerebbero isolati. Si tolgono i pezzi con il punto interno dentro il contorno (largo, controllato sulla pianta
# di Suvorin)
PI_PIAZZE = {
    "Dvorcovaja ploščad'": (
        (30.3127, 59.9394),
        (30.3178, 59.9398),
        (30.3189, 59.9389),
        (30.3187, 59.9383),
        (30.3166, 59.9378),
        (30.3145, 59.9377),
        (30.3127, 59.9380),
    ),
}


def era_pietrogrado() -> Era:
    """Pietrogrado 1917: isolati OSM senza le vie e i ponti posteriori; la piazza del Palazzo e il Campo di Marte
    (piazza d'armi) aperti."""
    st, names, br = osm_streets("pietrogrado", PIETRO, PI_BOX, excl=PI_EXCL, bridge=("yes", "viaduct", "movable"))
    water = osm_water("pietrogrado", PIETRO, PI_BOX, lambda p: True, 400)
    green = osm_green(
        "pietrogrado",
        PIETRO,
        PI_BOX,
        lambda p, g: p["kind"] == "cemetery" or re.match(PI_GREEN, p["name"] or ""),
    )
    marte = osm_green("pietrogrado", PIETRO, PI_BOX, lambda p, g: p["name"] == "Марсово поле")
    piazze = unary_union([PIETRO.geom(Polygon(pg)) for pg in PI_PIAZZE.values()])
    blocks = PIETRO.box(PI_BOX).difference(st).difference(water).difference(green).difference(marte.buffer(2))
    return {
        "blocks": [b for b in parts(blocks) if not piazze.contains(b.representative_point())],
        "water": water,
        "green": green,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
    }


BC_BOX = (2.100, 41.355, 2.220, 41.448)
"""Barcellona: da Pedralbes a Sant Andreu, da Montjuïc al Poblenou (un po' più largo delle tavole)."""


def osm_sea(city: str, proj: Proj, box: BBox) -> Geom:
    """Il mare dentro box, dalla linea di costa di OpenStreetMap (terra a sinistra, mare a destra del verso)."""
    bb = shapely.box(*box)
    lines = [g.intersection(bb) for p, g in osm_iter("waterways", city) if p["ww"] == "coastline" and g.intersects(bb)]
    cuts = unary_union([bb.boundary, *lines])
    right, left = [], []
    for ln in lines:
        for seg in geoms(ln):
            if not isinstance(seg, LineString):
                continue
            for (x0, y0), (x1, y1) in zip(seg.coords[:-1], seg.coords[1:], strict=True):
                dx, dy = x1 - x0, y1 - y0
                d = (dx * dx + dy * dy) ** 0.5 / 3e-5  # sonde a circa 3 m dal lato, a destra (mare) e a sinistra
                if d > 0:
                    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
                    right.append(shapely.Point(mx + dy / d, my - dx / d))
                    left.append(shapely.Point(mx - dy / d, my + dx / d))
    rt, lt = shapely.STRtree(right), shapely.STRtree(left)
    sea = [pg for pg in polygonize(cuts) if len(rt.query(pg, "contains")) > len(lt.query(pg, "contains"))]
    return proj.geom(unary_union(sea))


def era_barcellona_oggi() -> Era:
    """Isolati di oggi (OSM: il riquadro meno le vie e il mare): riferimento per georeferenziare la pianta del 1943."""
    st, names, br = osm_streets("barcellona", BARCELLONA, BC_BOX)
    water = unary_union(
        [osm_sea("barcellona", BARCELLONA, BC_BOX), osm_water("barcellona", BARCELLONA, BC_BOX, lambda p: True, 500)]
    )
    blocks = BARCELLONA.box(BC_BOX).difference(st).difference(water)
    return {"blocks": parts(blocks), "water": water, "streets": names, "bridges": br}


# vie aperte dopo il 1936 (OpenStreetMap; controllate sulla pianta dell'Army Map Service del 1943)
BC_EXCL = [
    r"^Rambla del Raval$",  # 2000
    r"^Avinguda de la Catedral$",  # anni Cinquanta, sulle case bombardate nel 1938
    r"^Avinguda de Francesc Cambó$",  # anni Cinquanta
    r"^Avinguda de les Drassanes$",  # anni Sessanta
    r"^Ronda del Litoral$",  # 1992
    r"^Ronda de Dalt$",  # 1992
    r"^Ronda del General Mitre$",  # anni Sessanta
    r"^Avinguda Meridiana$",  # anni Cinquanta e Sessanta
    r"^Gran Via de Carles III$",  # anni Sessanta
    r"^Avinguda de Josep Tarradellas$",  # anni Sessanta
    r"^Passeig Marítim",  # 1959–92
    r"^Plaça dels Països Catalans$",  # 1983
]
BC_RAMBLA = r"^Rambla (de Canaletes|dels Estudis|de Sant Josep|dels Caputxins|de Santa Mònica)$"
# parchi, giardini e cimiteri che c'erano già nel 1936
BC_GREEN = (
    r"^(Parc de la Ciutadella|Parc de Montjuïc|Jardins de Laribal|Jardins del Teatre Grec|Jardins de Miramar|"
    r"Parc Güell|Parc del Laberint d'Horta|Laberint d'Horta|Jardins del Palau de Pedralbes|Turó Parc|"
    r"Jardí Botànic Històric|Cementiri .*)$"
)
# strade fuori dalla città costruita, già tracciate nel 1936
BC_ROADS = (
    r"^(Avinguda Diagonal|Gran Via de les Corts Catalanes|Carretera de Sants|Carrer de Sants|"
    r"Carrer Gran de Sant Andreu|Avinguda de Pedralbes|Passeig de la Bonanova|Travessera de Dalt|Carrer del Clot|"
    r"Carrer de Pere IV|"
    r"Carretera de Ribes|Passeig de Fabra i Puig|Passeig de Sant Joan|Carrer Major de Sarrià|Carretera de Collblanc|"
    r"Travessera de les Corts|Carrer de Badal|Passeig de Maragall|Carrer de la Riera de Horta|Carrer d'Horta)$"
)


def era_barcellona() -> Era:
    """Barcellona 1936: isolati OSM senza le vie posteriori, dentro la città costruita della pianta dell'Army Map
    Service (1943, pave hist barcellona); mare e porto dalla stessa pianta, fuori dalla pianta dalla costa OSM."""
    hist = hist_layers("barcellona", BARCELLONA)
    st, names, br = osm_streets("barcellona", BARCELLONA, BC_BOX, excl=BC_EXCL)
    # la Rambla per OpenStreetMap è un passeggio pedonale (footway) con le corsie laterali senza nome: larga 30 m
    rambla = [
        (n, BARCELLONA.geom(g))
        for p, g in osm_iter("highways", "barcellona")
        if re.match(BC_RAMBLA, n := p["name"] or "")
    ]
    st = unary_union([st, *(g.buffer(15, quad_segs=2) for _, g in rambla)])
    names = [*names, *rambla]
    cover = hist["copertura"]
    sea = unary_union([hist["acqua"], osm_sea("barcellona", BARCELLONA, BC_BOX).difference(cover)])
    green = osm_green("barcellona", BARCELLONA, BC_BOX, lambda p, g: re.match(BC_GREEN, p["name"] or ""))
    built = hist["costruito"]
    blocks = BARCELLONA.box(BC_BOX).difference(st).difference(sea).difference(green)
    keep = [b for b in parts(blocks) if b.intersection(built).area > 0.5 * b.area]
    rr = re.compile(BC_ROADS)
    roads = unary_union([g.buffer(7) for n, g in names if rr.match(n)]).difference(built).difference(sea)
    print(f"  Barcellona: {len(keep)} isolati")
    return {
        "blocks": keep,
        "water": sea,
        "green": green,
        "roads": roads,
        "streets": names,
        "bridges": br.intersection(sea.buffer(15)),
    }


VA_BOX = (20.905, 52.170, 21.098, 52.298)
"""Varsavia: da Bielany a Wilanów, da Wola a Praga e Grochów (un po' più largo delle tavole)."""


def era_varsavia_oggi() -> Era:
    """Isolati di oggi (OSM: il riquadro meno le vie e la Vistola): riferimento per georeferenziare la pianta del
    1944."""
    st, names, br = osm_streets("varsavia", VARSAVIA, VA_BOX)
    water = osm_water("varsavia", VARSAVIA, VA_BOX, lambda p: True, 500)
    blocks = VARSAVIA.box(VA_BOX).difference(st).difference(water)
    return {"blocks": parts(blocks), "water": water, "streets": names, "bridges": br}


# vie e ponti aperti dopo il 1944 (OpenStreetMap; controllati sulla pianta dell'insurrezione)
VA_EXCL = [
    r"^Aleja Jana Pawła II$",  # anni Sessanta
    r"^Aleja Prymasa Tysiąclecia$",  # anni Settanta
    r"^Generała Władysława Andersa$",  # anni Sessanta, sul ghetto distrutto
    r"^Zygmunta Słomińskiego$",  # anni Settanta
    r"^Wybrzeże (Gdyńskie|Szczecińskie|Helskie|Puckie)$",  # la Wisłostrada, anni Settanta
    r"^Most (Gdański|Łazienkowski|Siekierkowski|Świętokrzyski|Generała Stefana Grota-Roweckiego)$",  # 1959–2002
    r"^Aleja Armii Krajowej$",  # anni Settanta
]
# parchi, giardini e cimiteri che c'erano già nel 1944 (il Pole Mokotowskie no: era un campo d'aviazione)
VA_GREEN = (
    r"^(Łazienki Królewskie|Ogród Saski|Ogród Krasińskich|Park Ujazdowski|Park Agrykola|Park Skaryszewski|"
    r"Park Praski|Park Traugutta|Park Żeromskiego|Park Józefa Sowińskiego|Park Morskie Oko|Park Kazimierzowski|"
    r"Ogród Botaniczny Uniwersytetu Warszawskiego)$"
)


def era_varsavia() -> Era:
    """Varsavia 1944: isolati OSM senza le vie posteriori, dentro la città costruita della pianta dell'insurrezione
    (pave hist varsavia); tolte le rovine del ghetto, rase al suolo nel 1943."""
    hist = hist_layers("varsavia", VARSAVIA)
    st, names, br = osm_streets("varsavia", VARSAVIA, VA_BOX, excl=VA_EXCL)
    water = osm_water("varsavia", VARSAVIA, VA_BOX, lambda p: True, 500)
    green = osm_green(
        "varsavia",
        VARSAVIA,
        VA_BOX,
        lambda p, g: p["kind"] == "cemetery" or re.match(VA_GREEN, p["name"] or ""),
    )
    built = hist["costruito"].difference(hist.get("rovine", Polygon()))
    blocks = VARSAVIA.box(VA_BOX).difference(st).difference(water).difference(green)
    keep = [b for b in parts(blocks) if b.intersection(built).area > 0.5 * b.area]
    print(f"  Varsavia: {len(keep)} isolati")
    return {
        "blocks": keep,
        "water": water,
        "green": green,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
    }


DU_BOX = (-6.335, 53.312, -6.205, 53.378)
"""Dublino: da Kilmainham e dal Phoenix Park a Ringsend, da Glasnevin a Rathmines (un po' più largo delle tavole)."""


def dublino_water(box: BBox) -> Geom:
    """Liffey, canali, darsene e mare: le acque di OSM più il mare dalla linea di costa."""
    return unary_union([osm_sea("dublino", DUBLINO, box), osm_water("dublino", DUBLINO, box, lambda p: True, 500)])


def era_dublino_oggi() -> Era:
    """Isolati di oggi (OSM: il riquadro meno le vie e le acque): riferimento per georeferenziare la pianta
    dell'Ordnance Survey."""
    st, names, br = osm_streets("dublino", DUBLINO, DU_BOX)
    water = dublino_water(DU_BOX)
    blocks = DUBLINO.box(DU_BOX).difference(st).difference(water)
    return {"blocks": parts(blocks), "water": water, "streets": names, "bridges": br}


# vie e ponti aperti dopo il 1916 (OpenStreetMap; controllati sulla pianta dell'Ordnance Survey)
DU_EXCL = [
    r"^(Matt Talbot Memorial|Samuel Beckett|Seán O'Casey|James Joyce|Rosie Hackett|Frank Sherwin|Millennium|Tom Clarke)"
    r" Bridge$",  # 1978–2014
    r"^(Mayor Street (Lower|Upper)|Clarion Quay|Excise Walk|Custom House Square)$",  # i Docklands, anni Novanta
]
# parchi, giardini e cimiteri che c'erano già nel 1916 (il Garden of Remembrance, del 1966, no: erano i giardini
# della Rotonda)
DU_GREEN = (
    r"^(Phoenix Park|The Phoenix Park|St Stephen's Green|Merrion Square Park|Mountjoy Square Park|Iveagh Gardens|"
    r"St Patrick's Park|Herbert Park|Blessington Street Basin|Palmerston Park|Fitzwilliam Square|College Park)$"
)


def era_dublino() -> Era:
    """Dublino 1916: isolati OSM senza le vie e i ponti posteriori, dentro la città costruita della pianta
    dell'Ordnance Survey (rilievo del 1906–08, pave hist dublino)."""
    hist = hist_layers("dublino", DUBLINO)
    st, names, br = osm_streets("dublino", DUBLINO, DU_BOX, excl=DU_EXCL)
    water = dublino_water(DU_BOX)
    green = osm_green(
        "dublino", DUBLINO, DU_BOX, lambda p, g: p["kind"] == "cemetery" or re.match(DU_GREEN, p["name"] or "")
    )
    built = hist["costruito"]
    blocks = DUBLINO.box(DU_BOX).difference(st).difference(water).difference(green)
    keep = [b for b in parts(blocks) if b.intersection(built).area > 0.5 * b.area]
    print(f"  Dublino: {len(keep)} isolati")
    return {
        "blocks": keep,
        "water": water,
        "green": green,
        "streets": names,
        "bridges": br.intersection(water.buffer(15)),
    }


EU_BOX = (-12.0, 35.0, 36.0, 63.0)
"""Riquadro lon/lat da cui si ritaglia l'Europa (un po' più largo della tavola)."""


def _ne(name: str) -> list[dict[str, Any]]:
    feats: list[dict[str, Any]] = json.loads((RAW / "ne" / f"ne_10m_{name}.geojson").read_text())["features"]
    return feats


def _era_ne(bbox: tuple[float, float, float, float], proj: Proj, lakes_rank: int, rivers_rank: int) -> Era:
    """Mare, laghi e grandi fiumi da Natural Earth (1:10 milioni) nel riquadro lon/lat bbox, senza confini politici."""
    box = shapely.box(*bbox)
    land = unary_union([g for f in _ne("land") if (g := shape(f["geometry"])).intersects(box)]).intersection(box)
    lakes = unary_union(
        [
            g
            for f in _ne("lakes")
            if f["properties"]["scalerank"] <= lakes_rank and (g := shape(f["geometry"])).intersects(box)
        ]
    )
    rivers = unary_union(
        [
            g
            for f in _ne("rivers_lake_centerlines")
            if f["properties"]["scalerank"] <= rivers_rank and (g := shape(f["geometry"])).intersects(box)
        ]
    ).intersection(land)
    sea = proj.geom(box.difference(land))
    return {
        "blocks": [],
        "water": unary_union([sea, proj.geom(lakes.intersection(box))]),
        "rivers": proj.geom(rivers),
        "streets": [],
    }


def era_europa() -> Era:
    """Mare, laghi e grandi fiumi d'Europa (Natural Earth 1:10 milioni), senza confini politici."""
    return _era_ne(EU_BOX, EUROPA, 6, 8)


MONDO_BOX = (-16.0, 12.0, 150.0, 66.0)
"""Riquadro lon/lat della tavola dell'epilogo, da Lisbona a Pechino (un po' più largo della tavola)."""


def era_mondo() -> Era:
    """Da Lisbona a Pechino (epilogo): coste, grandi laghi e grandi fiumi di Natural Earth, senza confini."""
    return _era_ne(MONDO_BOX, MONDO, 3, 4)


def era(e: str, year: int) -> Era:
    """Strati dell'epoca e (1791, 1830, osm, region, berlin, vienna, milano, europa, napoli, napoli_oggi,
    pietrogrado, barcellona, barcellona_oggi, varsavia_oggi, varsavia, dublino_oggi, dublino, berlin1919) per l'anno
    dato, dalla cache."""
    if e == "1791":
        return cached("era1791", era_1791)
    if e == "1830":
        d = Era(**cached("era1830", era_1830))
        extra = cached(f"bridges1791-{year}", lambda: osm_bridges(year, 1791))
        b = unary_union([x for x in (d["b1791"], extra) if x is not None])
        d["bridges"] = b.intersection(d["water"].buffer(20))
        return d
    if e == "osm":
        return cached(f"osm{year}", era_osm(year))
    if e == "region":
        return cached("region1789", era_region)
    if e == "berlin":
        return cached("berlin1848", era_berlin)
    if e == "vienna":
        return cached("vienna1848", era_vienna)
    if e == "milano":
        return cached("milano1848", era_milano)
    if e == "europa":
        return cached("europa", era_europa)
    if e == "mondo":
        return cached("mondo", era_mondo)
    if e == "napoli_oggi":
        return cached("napoli_oggi", era_napoli_oggi)
    if e == "napoli":
        return cached("napoli1943", era_napoli)
    if e == "pietrogrado":
        return cached("pietrogrado1917", era_pietrogrado)
    if e == "barcellona_oggi":
        return cached("barcellona_oggi", era_barcellona_oggi)
    if e == "barcellona":
        return cached("barcellona1936", era_barcellona)
    if e == "varsavia_oggi":
        return cached("varsavia_oggi", era_varsavia_oggi)
    if e == "varsavia":
        return cached("varsavia1944", era_varsavia)
    if e == "dublino_oggi":
        return cached("dublino_oggi", era_dublino_oggi)
    if e == "dublino":
        return cached("dublino1916", era_dublino)
    if e == "berlin1919":
        return cached("berlin1919", era_berlin1919)
    raise ValueError(e)


# ---------------------------------------------------------------- uscita
def tol_for(width: float) -> float:
    """Tolleranza di semplificazione (m) in proporzione alla larghezza della tavola."""
    return max(0.25, width / 2600)


def path_of(geom: Geom | None, box: BBox, tol: float, nd: int) -> str:
    if geom is None or geom.is_empty:
        return ""
    g = shapely.clip_by_rect(geom, *box)
    if g.is_empty:
        return ""
    return svg_path(g.simplify(tol, preserve_topology=True), nd)


def street_label_path(streets: list[Named], rx: str, box: BBox) -> Geom | None:
    """Linea più lunga della via (in metri, ovest -> est) dentro la bbox, per un textPath."""
    r = re.compile(rx, re.I)
    gs = [g for n, g in streets if r.search(n)]
    if not gs:
        print("  ! via non trovata:", rx)
        return None
    u = unary_union(gs)
    m = linemerge(u) if u.geom_type == "MultiLineString" else u
    lines = [p for p in geoms(shapely.clip_by_rect(m, *box)) if p.geom_type == "LineString"]
    if not lines:
        return None
    c = list(max(lines, key=lambda p: p.length).coords)
    if c[0][0] > c[-1][0]:
        c.reverse()
    return shapely.LineString(c)


def raster_index(plan: str, box: BBox, city: str = "paris", conf: str = "plans.toml") -> dict[str, Any] | None:
    """Pianta d'epoca (o, con conf = relief.toml, rilievo) della tavola: titolo, attribuzione e, per livello,
    i tasselli che toccano la tavola. I tasselli sono nella proiezione della città, che deve essere quella
    della tavola."""
    import tomllib

    from pave.geo.tiles import existing, tiles_for

    what = "rilievo" if conf == "relief.toml" else "pianta"
    cfg = tomllib.loads((GEO / conf).read_text()).get(plan)
    if not cfg:
        print(f"  ! {what} sconosciuto: {plan}")
        return None
    if cfg.get("city", "paris") != city:
        print(f"  ! {what} {plan} è di {cfg.get('city', 'paris')}, la tavola di {city}")
        return None
    have = existing(plan)
    levels = []
    for res in sorted(have):
        want = sorted(set(tiles_for(box, res)) & have[res], key=lambda t: (t[1], t[0]))
        if want:
            levels.append({"r": int(res) if res.is_integer() else res, "t": " ".join(f"{i}_{j}" for i, j in want)})
    if not levels:
        cmd = "pave relief" if what == "rilievo" else "pave plans tiles"
        print(f"  ! nessun tassello per {what} {plan} ({cmd} {plan})")
        return None
    return {"id": plan, "t": cfg["title"], "a": cfg["credit"], "z": levels}


def build(mid: str, cfg: MapCfg, debug: bool = False) -> None:
    """Scrive web/public/data/base/<mid>.json."""
    proj = CITIES[cfg.get("city", "paris")]
    west, south, east, north = cfg["bbox"]
    x0, y0 = proj.fwd(west, north)
    x1, y1 = proj.fwd(east, south)
    box = (x0, y0, x1, y1)
    width, height = x1 - x0, y1 - y0
    tol = tol_for(width)
    nd = 0 if tol >= 1 else 1
    layers_src = era(cfg["era"], cfg["year"])
    year = cfg["year"]
    in_box = shapely.box(*box)
    layers = {
        "water": path_of(layers_src["water"], box, tol, nd),
        "bridges": path_of(layers_src.get("bridges"), box, tol * 0.5, nd),
        "blocks": path_of(unary_union([b for b in layers_src["blocks"] if b.intersects(in_box)]), box, tol, nd),
        "green": path_of(layers_src.get("green"), box, tol, nd),
        "roads": path_of(layers_src.get("roads"), box, tol, nd),
        "rivers": path_of(layers_src.get("rivers"), box, tol, nd),
    }
    paris = proj is PARIS
    if layers_src.get("wallf") is not None:
        layers["wallf"] = path_of(layers_src["wallf"], box, tol * 0.5, nd)
    elif paris and year < 1861:
        layers["wallf"] = path_of(unary_union(fg_wall()), box, tol * 0.5, nd)
    if layers_src.get("wallt") is not None:
        layers["wallt"] = path_of(layers_src["wallt"], box, tol, nd)
    elif paris and 1844 <= year < 1920:  # cinta di Thiers: costruita 1841–44, demolita 1919–29
        layers["wallt"] = path_of(cached("thiers", thiers).exterior, box, tol, nd)
    if cfg.get("bastille") and layers_src.get("bastille") is not None:
        layers["bastille"] = path_of(layers_src["bastille"], box, 0.3, 1)
    layers = {k: v for k, v in layers.items() if v}
    labels = []
    for rx, text in cfg.get("sl", []):
        ln = street_label_path(layers_src["streets"], rx, box)
        if ln is not None and ln.length > 120:
            labels.append({"n": text, "d": svg_path(ln.simplify(tol * 3), nd)})
    src = ATTR[cfg["era"]] + ("; " + ATTR_THIERS if "wallt" in layers and paris else "")
    out: dict[str, Any] = {
        "id": mid,
        "c": [proj.lon0, proj.lat0],
        "v": [round(x0, 1), round(y0, 1), round(width, 1), round(height, 1)],
        "era": cfg["era"],
        "year": year,
        "L": layers,
        "S": labels,
        "src": src[0].upper() + src[1:],
    }
    if "plan" in cfg and (r := raster_index(cfg["plan"], box, cfg.get("city", "paris"))):
        out["R"] = r
    if "relief" in cfg and (h := raster_index(cfg["relief"], box, cfg.get("city", "paris"), "relief.toml")):
        out["H"] = h
    BASES.mkdir(parents=True, exist_ok=True)
    f = BASES / f"{mid}.json"
    f.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(f"{mid}: {round(width)}×{round(height)} m, tol {tol:.2f} m, {f.stat().st_size // 1024} KB")
    if debug and paris:
        fetch_raster(mid, "GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", cfg["bbox"], (width, height), DEBUG, 3000)


def fetch_raster(
    mid: str, layer: str, bbox: list[float], size_m: tuple[float, float], folder: Path, px: int = 2000
) -> Path:
    """Immagine WMS dell'IGN (EPSG:4326, ordine lat,lon) che copre esattamente la bbox della tavola."""
    west, south, east, north = bbox
    h = round(px * size_m[1] / size_m[0])
    url = (
        "https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:4326&STYLES="
        f"&FORMAT=image/jpeg&LAYERS={layer}&BBOX={south},{west},{north},{east}&WIDTH={px}&HEIGHT={h}"
    )
    folder.mkdir(parents=True, exist_ok=True)
    f = folder / f"{mid}.jpg"
    if not f.exists():
        r = requests.get(url, headers={"User-Agent": UA}, timeout=180)
        r.raise_for_status()
        f.write_bytes(r.content)
    return f


def load_maps() -> dict[str, MapCfg]:
    maps: dict[str, MapCfg] = json.loads((GEO / "maps.json").read_text())["maps"]
    return maps


def main(argv: list[str] | None = None) -> None:
    args = sys.argv[1:] if argv is None else argv
    debug = "--debug" in args
    ids = [a for a in args if not a.startswith("--")]
    cfg = load_maps()
    for mid in ids or cfg:
        build(mid, cfg[mid], debug)


if __name__ == "__main__":
    main()
