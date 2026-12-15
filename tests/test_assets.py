"""Nessun file orfano negli asset pubblicati: ogni file in web/public deve corrispondere a una voce di configurazione.

Fondi (data/base) ↔ geo/maps.json; immagini (img) e piramidi (dz) ↔ config/images.json; tasselli (tiles) ↔
geo/plans.toml e geo/relief.toml; video ↔ web/src/data/trailers.json. Un orfano pesa sul repository e sulla
build senza servire a nulla.
"""

from __future__ import annotations

import json
import tomllib

from pave.paths import BASES, CONFIG, DZ, GEO, IMG, MASCOT, PUBLIC, VIDEO, WEB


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
    reliefs = set(tomllib.loads((GEO / "relief.toml").read_text()))
    dirs = {p.name for p in (PUBLIC / "tiles").iterdir() if p.is_dir()}
    known = plans | reliefs
    assert dirs <= known, f"tasselli non elencati in geo/plans.toml o geo/relief.toml: {sorted(dirs - known)}"


def test_reliefs_used() -> None:
    """Ogni rilievo di geo/relief.toml ha i tasselli ed è usato da almeno una tavola della sua città."""
    reliefs = tomllib.loads((GEO / "relief.toml").read_text())
    maps = json.loads((GEO / "maps.json").read_text())["maps"]
    for rid, cfg in reliefs.items():
        assert (PUBLIC / "tiles" / rid).is_dir(), f"{rid}: mancano i tasselli (pave relief {rid})"
        users = [k for k, m in maps.items() if m.get("relief") == rid]
        assert users, f"{rid}: nessuna tavola lo usa"
        for k in users:
            assert maps[k].get("city", "paris") == cfg["city"], f"{k}: città diversa da quella del rilievo {rid}"


def test_mascot_files() -> None:
    """web/public/mascotte contiene i file di pave mascotte, e pose.js nomina solo immagini che ci sono."""
    files = {p.name for p in MASCOT.iterdir() if p.name != ".DS_Store"}
    assert files == {"testa.webp", "mano.webp", "pose.js", "icona.png"}, f"web/public/mascotte: {sorted(files)}"
    js = (MASCOT / "pose.js").read_text()
    data = json.loads(js[js.index("=") + 1 : js.rindex(";")])
    assert set(data["img"]) == {"testa", "mano"}
    assert {p["b"] for p in data["pose"].values()} <= set(data["img"])


def test_trailer_videos() -> None:
    """Ogni trailer di trailers.json ha il suo MP4 e la locandina (pave video trailer), e niente altro in video/."""
    trailers = json.loads((WEB / "src" / "data" / "trailers.json").read_text())
    images = {str(m["id"]) for m in _images()}
    allowed = {f"{ep}.{ext}" for ep in trailers for ext in ("mp4", "jpg")}
    files = {p.name for p in VIDEO.iterdir() if p.name != ".DS_Store"} if VIDEO.is_dir() else set()
    assert files == allowed, f"web/public/video: in più {sorted(files - allowed)}, mancano {sorted(allowed - files)}"
    for ep, t in trailers.items():
        assert t["phases"] >= 1, ep
        assert set(t["imgs"]) <= images, f"{ep}: immagini fuori da config/images.json"
        assert set(t.get("z", {})) <= set(t["imgs"]), f"{ep}: z per immagini che il trailer non usa"
        head = (VIDEO / f"{ep}.mp4").read_bytes()[:64]
        assert head[4:8] == b"ftyp" and b"moov" in head, f"{ep}.mp4: il moov va in testa (mp4.defragment)"
