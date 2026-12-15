"""Percorsi del repository e costanti condivise dalla pipeline."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

GEO = ROOT / "geo"
RAW = GEO / "raw"
ALPAGE = RAW / "alpage" / "x"
OSM = RAW / "osm"
CACHE = RAW / "cache"
RAW_IMG = RAW / "img"

CONFIG = ROOT / "config"
LICENSES = ROOT / "LICENSES"
SHOTS = ROOT / "shots"

# sito (TypeScript + Vite): web/ è la sorgente, dist/ la build (npm run build)
WEB = ROOT / "web"
PUBLIC = WEB / "public"
BASES = PUBLIC / "data" / "base"  # fondi delle tavole (pave build)
IMG = PUBLIC / "img"  # immagini d'epoca e credits.json (pave images fetch)
MASCOT = PUBLIC / "mascotte"  # la guida Pavé: pietre, tratti delle pose, icona (pave mascotte)
VIDEO = PUBLIC / "video"  # trailer degli episodi, MP4 e locandina (pave video trailer)
DZ = PUBLIC / "dz"  # piramidi Deep Zoom delle immagini con dz (pave images fetch)
DATA = WEB / "src" / "data"  # routes.gen.json, images.gen.json: importati dal bundle
DEBUG = WEB / "debug"  # Plan IGN sotto le tavole, solo per web/debug.html (ignorata da git)
DIST = ROOT / "dist"

# User-Agent generico per le richieste a servizi esterni (Commons, IGN, ALPAGE, BBBike)
UA = "pave-atlas/1.0 (build script locale)"
