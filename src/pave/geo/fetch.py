"""Scarica i dati grezzi della pipeline cartografica in geo/raw/ (ignorata da git).

    pave fetch-geo            # scarica ciò che manca ed estrae i geopackage
    pave fetch-geo --no-osm   # solo ALPAGE (gli estratti OSM pesano circa 530 MB)

  geo/raw/alpage/*.zip   archivi ALPAGE (alpage.huma-num.fr, licenza ODbL)
  geo/raw/alpage/x/      i geopackage usati da pave build, estratti senza cartelle
  geo/raw/osm/*.osm.pbf  estratti OpenStreetMap di BBBike per Parigi, Berlino e Vienna (ODbL)
  geo/raw/osm/Milano.osm centro di Milano da Overpass (BBBike non ha Milano), solo gli oggetti che servono;
  geo/raw/osm/Napoli.osm, Pietrogrado.osm, Barcellona.osm, Varsavia.osm, Dublino.osm lo stesso per Napoli,
                         Pietrogrado, Barcellona, Varsavia e Dublino
                         (per Barcellona anche la linea di costa, da cui pave build ricava il mare)
  geo/raw/ne/*.geojson   Natural Earth 1:10 milioni (pubblico dominio): terre, laghi e fiumi per la tavola d'Europa
  geo/raw/wien/stadtbefestigung.json  fortificazione di Vienna del XVI–XIX secolo (Stadt Wien, data.wien.gv.at,
                         CC BY 4.0): bastioni, cortine, rivellini e controscarpa per la tavola del 1848

Dopo: pave osm paris berlin vienna milano napoli pietrogrado barcellona varsavia dublino, poi pave build.
Gli indirizzi degli archivi ALPAGE sono quelli della pagina «Données SIG» del sito ALPAGE:
se cambiano, aggiornare ALPAGE_ZIPS.
"""

from __future__ import annotations

import argparse
import subprocess
import zipfile
from pathlib import Path

from pave.paths import RAW, ROOT, UA

ALPAGE_BASE = "https://alpage.huma-num.fr/wp-content/uploads/2026/09/"
ALPAGE_ZIPS = [
    "Donnees_SIG_ALPAGE.zip",
    "Vasserot_2_Arrond.zip",
    "Vasserot_2_Emprise_voirie.zip",
    "Vasserot_2_Hydro.zip",
    "Vasserot_2_Ilots_calibres.zip",
]
# geopackage letti da pave.geo.build, route e where
GPKG = [
    "Enceintes.gpkg",
    "Bastille.gpkg",
    "Ilots_1791.gpkg",
    "Hydro_1791.gpkg",
    "Rues_1791.gpkg",
    "Vasserot_1_Voies.gpkg",
    "Vasserot_2_Ilots_calibres.gpkg",
    "Vasserot_2_Hydro.gpkg",
]
OSM_PBF = {"Paris": "Paris.osm.pbf", "Berlin": "Berlin.osm.pbf", "Wien": "Wien.osm.pbf"}
OVERPASS = "https://overpass-api.de/api/interpreter"
# Natural Earth in GeoJSON (repository ufficiale su GitHub): la tavola d'Europa della home
NE_BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
NE_FILES = ["ne_10m_land.geojson", "ne_10m_lakes.geojson", "ne_10m_rivers_lake_centerlines.geojson"]
# Vienna: «Stadtbefestigung 16.-19. Jahrhundert» dal WFS dei dati aperti del Comune (CC BY 4.0), in WGS84
WIEN_WFS = (
    "https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0"
    "&typeName=ogdwien:STADTBEFESTIGOGD&srsName=EPSG:4326&outputFormat=json"
)
# Milano: vie, ferrovie, acque, verde e luoghi con nome nel riquadro del centro (sud, ovest, nord, est)
MILANO_QUERY = """[out:xml][timeout:300][bbox:45.430,9.130,45.505,9.250];
(
  way[highway]; way[railway];
  way[waterway]; relation[waterway];
  way[natural~"^(water|wood)$"]; relation[natural~"^(water|wood)$"];
  way[water]; relation[water];
  way[leisure~"^(park|garden)$"]; relation[leisure~"^(park|garden)$"];
  way[landuse~"^(cemetery|forest|grass|recreation_ground|village_green)$"];
  relation[landuse~"^(cemetery|forest|grass|recreation_ground|village_green)$"];
  node[name][~"^(building|amenity|tourism|historic|place|railway|leisure|public_transport|man_made|office|government|bridge)$"~"."];
  way[name][~"^(building|amenity|tourism|historic|leisure|man_made|office|government|bridge)$"~"."];
  relation[name][type=multipolygon];
);
(._;>;);
out body;"""
# Napoli: la stessa interrogazione sul riquadro della città del 1943, dal Vomero alla stazione
NAPOLI_QUERY = MILANO_QUERY.replace("[bbox:45.430,9.130,45.505,9.250]", "[bbox:40.815,14.195,40.885,14.300]")
# Pietrogrado: dalle stazioni del sud alle fabbriche del lato di Vyborg, dall'isola Vasil'evskij a Smol'nyj
PIETRO_QUERY = MILANO_QUERY.replace("[bbox:45.430,9.130,45.505,9.250]", "[bbox:59.895,30.255,59.990,30.420]")
# Barcellona: da Pedralbes a Sant Andreu, da Montjuïc al Besòs; il mare aperto in OSM è solo la linea di costa
BCN_QUERY = MILANO_QUERY.replace("[bbox:45.430,9.130,45.505,9.250]", "[bbox:41.350,2.095,41.450,2.225]").replace(
    "way[water]; relation[water];", "way[water]; relation[water]; way[natural=coastline];"
)
# Varsavia: da Żoliborz a Mokotów, da Wola a Praga oltre la Vistola
# (220 MB: con il limite di 300 s il server chiude la connessione)
WAW_QUERY = MILANO_QUERY.replace("[bbox:45.430,9.130,45.505,9.250]", "[bbox:52.170,20.900,52.300,21.100]").replace(
    "[timeout:300]", "[timeout:900][maxsize:1073741824]"
)
# Dublino: da Kilmainham e dal Phoenix Park a Ringsend, da Glasnevin a Rathmines
DUB_QUERY = MILANO_QUERY.replace("[bbox:45.430,9.130,45.505,9.250]", "[bbox:53.310,-6.340,53.380,-6.200]").replace(
    "way[water]; relation[water];", "way[water]; relation[water]; way[natural=coastline];"
)


def get(url: str, dest: Path) -> None:
    """Scarica url in dest con curl, se non c'è già (prima in un file .part)."""
    if dest.exists() and dest.stat().st_size > 0:
        print("c'è già", dest.relative_to(ROOT))
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print("scarico", url)
    subprocess.run(["curl", "-sSfL", "--retry", "5", "--retry-delay", "10", "-A", UA, "-o", str(tmp), url], check=True)
    tmp.rename(dest)


def overpass(query: str, dest: Path) -> None:
    """Scarica da Overpass il risultato di query in dest (OSM XML), se non c'è già."""
    if dest.exists() and dest.stat().st_size > 0:
        print("c'è già", dest.relative_to(ROOT))
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print("scarico da Overpass", dest.name)
    cmd = ["curl", "-sSf", "--retry", "3", "--retry-delay", "30", "-A", UA, "--data-urlencode", "data@-"]
    subprocess.run([*cmd, "-o", str(tmp), OVERPASS], input=query, text=True, check=True)
    tmp.rename(dest)


def extract() -> None:
    """Estrae dagli archivi ALPAGE i geopackage usati, senza cartelle, in geo/raw/alpage/x."""
    out = RAW / "alpage" / "x"
    out.mkdir(parents=True, exist_ok=True)
    want = {*GPKG, "LICENCE_ODbL.pdf"}
    for z in ALPAGE_ZIPS:
        with zipfile.ZipFile(RAW / "alpage" / z) as zf:
            for info in zf.infolist():
                name = Path(info.filename).name
                if name == "0-Donnees_Alpage_Licence_ODbL.pdf":
                    name = "LICENCE_ODbL.pdf"
                if name in want and not (out / name).exists():
                    (out / name).write_bytes(zf.read(info))
                    print("estratto", name)
    missing = [g for g in GPKG if not (out / g).exists()]
    if missing:
        print("ATTENZIONE, mancano:", ", ".join(missing))


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave fetch-geo")
    ap.add_argument("--no-osm", action="store_true")
    a = ap.parse_args(argv)
    for z in ALPAGE_ZIPS:
        get(ALPAGE_BASE + z, RAW / "alpage" / z)
    extract()
    for f in NE_FILES:
        get(NE_BASE + f, RAW / "ne" / f)
    get(WIEN_WFS, RAW / "wien" / "stadtbefestigung.json")
    if not a.no_osm:
        for city, f in OSM_PBF.items():
            get(f"https://download.bbbike.org/osm/bbbike/{city}/{city}.osm.pbf", RAW / "osm" / f)
        overpass(MILANO_QUERY, RAW / "osm" / "Milano.osm")
        overpass(NAPOLI_QUERY, RAW / "osm" / "Napoli.osm")
        overpass(PIETRO_QUERY, RAW / "osm" / "Pietrogrado.osm")
        overpass(BCN_QUERY, RAW / "osm" / "Barcellona.osm")
        overpass(WAW_QUERY, RAW / "osm" / "Varsavia.osm")
        overpass(DUB_QUERY, RAW / "osm" / "Dublino.osm")


if __name__ == "__main__":
    main()
