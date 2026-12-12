"""Nessun file orfano negli asset pubblicati: ogni file in web/public deve corrispondere a una voce di configurazione.

Fondi (data/base) ↔ geo/maps.json; immagini (img) e piramidi (dz) ↔ config/images.json; tasselli (tiles) ↔
geo/plans.toml. Un orfano pesa sul repository e sulla build senza servire a nulla.
"""

from __future__ import annotations

import json
import tomllib

from pave.paths import BASES, CONFIG, DZ, GEO, IMG, PUBLIC


def _images() -> list[dict[str, object]]:
    images: list[dict[str, object]] = json.loads((CONFIG / "images.json").read_text())["images"]
    return images


def test_no_orphan_bases() -> None:
    maps = set(json.loads((GEO / "maps.json").read_text())["maps"])
    files = {p.stem for p in BASES.glob("*.json")}
    assert not files - maps, f"fondi senza tavola in geo/maps.json: {sorted(files - maps)}"


def test_no_orphan_images() -> None:
    ids = {str(m["id"]) for m in _images()}
    allowed = {f"{i}.jpg" for i in ids} | {f"{i}-t.jpg" for i in ids} | {"credits.json"}
    files = {p.name for p in IMG.iterdir() if p.name != ".DS_Store"}
    assert not files - allowed, f"file in web/public/img fuori da config/images.json: {sorted(files - allowed)}"
    assert not allowed - files, f"immagini da scaricare con pave images fetch: {sorted(allowed - files)}"


def test_no_orphan_deepzoom() -> None:
    ids = {str(m["id"]) for m in _images() if m.get("dz")}
    dirs = {p.name for p in DZ.iterdir() if p.is_dir()}
    assert dirs == ids, f"piramidi orfane: {sorted(dirs - ids)}; mancanti: {sorted(ids - dirs)}"


def test_no_orphan_tiles() -> None:
    plans = set(tomllib.loads((GEO / "plans.toml").read_text()))
    dirs = {p.name for p in (PUBLIC / "tiles").iterdir() if p.is_dir()}
    assert dirs <= plans, f"tasselli di piante non elencate in geo/plans.toml: {sorted(dirs - plans)}"
