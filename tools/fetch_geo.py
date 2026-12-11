# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Scarica i dati grezzi della pipeline cartografica in geo/raw/ (ignorata da git).

    uv run tools/fetch_geo.py            # scarica ciò che manca ed estrae i geopackage
    uv run tools/fetch_geo.py --no-osm   # solo ALPAGE (gli estratti OSM pesano circa 530 MB)

  geo/raw/alpage/*.zip   archivi ALPAGE (alpage.huma-num.fr, licenza ODbL)
  geo/raw/alpage/x/      i geopackage usati da build_geo.py, estratti senza cartelle
  geo/raw/osm/*.osm.pbf  estratti OpenStreetMap di BBBike per Parigi, Berlino e Vienna (ODbL)

Dopo: uv run tools/osm_extract.py paris|berlin|vienna, poi uv run tools/build_geo.py.
Gli indirizzi degli archivi ALPAGE sono quelli della pagina «Données SIG» del sito ALPAGE:
se cambiano, aggiornare ALPAGE_ZIPS.
"""
import argparse
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "geo" / "raw"
UA = "parigi-in-armi-atlas/1.0 (build script locale)"

ALPAGE_BASE = "https://alpage.huma-num.fr/wp-content/uploads/2026/09/"
ALPAGE_ZIPS = ["Donnees_SIG_ALPAGE.zip", "Vasserot_2_Arrond.zip", "Vasserot_2_Emprise_voirie.zip",
               "Vasserot_2_Hydro.zip", "Vasserot_2_Ilots_calibres.zip"]
# geopackage letti da build_geo.py, route.py e where.py
GPKG = ["Enceintes.gpkg", "Bastille.gpkg", "Ilots_1791.gpkg", "Hydro_1791.gpkg", "Rues_1791.gpkg",
        "Vasserot_1_Voies.gpkg", "Vasserot_2_Ilots_calibres.gpkg", "Vasserot_2_Hydro.gpkg"]
OSM_PBF = {"Paris": "Paris.osm.pbf", "Berlin": "Berlin.osm.pbf", "Wien": "Wien.osm.pbf"}


def get(url: str, dest: Path):
    if dest.exists() and dest.stat().st_size > 0:
        print("c'è già", dest.relative_to(ROOT))
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    print("scarico", url)
    subprocess.run(["curl", "-sSfL", "--retry", "5", "--retry-delay", "10", "-A", UA, "-o", str(tmp), url], check=True)
    tmp.rename(dest)


def extract():
    out = RAW / "alpage" / "x"
    out.mkdir(parents=True, exist_ok=True)
    want = set(GPKG + ["LICENCE_ODbL.pdf"])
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-osm", action="store_true")
    a = ap.parse_args()
    for z in ALPAGE_ZIPS:
        get(ALPAGE_BASE + z, RAW / "alpage" / z)
    extract()
    if not a.no_osm:
        for city, f in OSM_PBF.items():
            get(f"https://download.bbbike.org/osm/bbbike/{city}/{city}.osm.pbf", RAW / "osm" / f)


if __name__ == "__main__":
    main()
