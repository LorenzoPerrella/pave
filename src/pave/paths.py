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

SITE = ROOT / "site"
BASES = SITE / "data" / "base"
IMG = SITE / "img"
JS = SITE / "js"

# User-Agent generico per le richieste a servizi esterni (Commons, IGN, ALPAGE, BBBike)
UA = "pave-atlas/1.0 (build script locale)"
