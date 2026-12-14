"""Coerenza dei file di configurazione scritti a mano: geo/maps.json, geo/routes.json, config/images.json."""

from __future__ import annotations

import json
import re
from typing import Any

import pytest

from pave.geo.mapsfmt import format_maps
from pave.paths import BASES, CONFIG, GEO

ERAS = {
    "1791",
    "1830",
    "osm",
    "region",
    "berlin",
    "vienna",
    "milano",
    "napoli",
    "pietrogrado",
    "barcellona",
    "varsavia",
    "dublino",
    "berlin1919",
    "europa",
    "mondo",
}
CITIES = {
    "paris",
    "berlin",
    "vienna",
    "milano",
    "napoli",
    "pietrogrado",
    "barcellona",
    "varsavia",
    "dublino",
    "europa",
    "mondo",
}
ROUTE_ERA = re.compile(r"^(1791|1830|osm\d{4})$")
SECTIONS = re.compile(r"^(e\d{4}[a-z]?|sintesi|fonti)$")


def _load(path: str) -> Any:
    return json.loads((GEO.parent / path).read_text())


@pytest.fixture(scope="module")
def maps() -> dict[str, Any]:
    d: dict[str, Any] = _load("geo/maps.json")["maps"]
    return d


def test_maps_fields(maps: dict[str, Any]) -> None:
    assert maps
    for mid, m in maps.items():
        assert m["era"] in ERAS, mid
        mondo = m["era"] == "mondo"  # l'epilogo: dall'Atlantico alla Cina, fino al 2014
        assert 1780 <= m["year"] <= (2014 if mondo else 1970), mid
        assert m.get("city", "paris") in CITIES, mid
        w, s, e, n = m["bbox"]
        assert w < e and s < n, mid
        assert (-16 < w < 130 and 14 < s < 64) if mondo else (-12 < w < 35 and 35 < s < 62), mid  # Europa
        for rx, label in m.get("sl", []):  # etichette delle vie: [regex sul nome nei dati, testo]
            re.compile(rx)
            assert label.strip(), mid


def test_maps_have_bases(maps: dict[str, Any]) -> None:
    missing = [mid for mid in maps if not (BASES / f"{mid}.json").exists()]
    assert not missing, f"fondi da generare con pave build: {missing}"


def test_maps_json_is_formatted() -> None:
    path = GEO / "maps.json"
    text = path.read_text()
    assert format_maps(json.loads(text)) == text, "lancia: uv run pave fmt-maps"


def test_routes(maps: dict[str, Any]) -> None:
    routes = {k: v for k, v in _load("geo/routes.json").items() if k != "_doc"}
    assert routes
    for key, r in routes.items():
        assert ROUTE_ERA.match(r["era"]), key
        assert len(r["via"]) >= 2, key
        for p in r["via"]:
            assert len(p) in (2, 3), key
            assert 2.0 < p[0] < 2.6 and 48.7 < p[1] < 48.95, (key, p)  # i percorsi sono tutti a Parigi
            assert len(p) == 2 or p[2] == 0, key
        assert r.get("tol", 12) > 0, key
        if "prefer" in r:
            re.compile(r["prefer"])
        assert key.split(".")[0] in maps, key


def test_images_config() -> None:
    images = json.loads((CONFIG / "images.json").read_text())["images"]
    ids = [m["id"] for m in images]
    assert len(ids) == len(set(ids)), "id duplicati"
    files = [m["file"] for m in images]
    assert len(files) == len(set(files)), "file duplicati"
    for m in images:
        assert re.fullmatch(r"[a-z0-9-]+", m["id"]), m["id"]
        assert m["file"].startswith("File:"), m["id"]
        assert SECTIONS.match(m["sec"]), m["id"]
        assert m["cap"].strip(), m["id"]
