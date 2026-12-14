"""Fondi d'epoca ricavati dalle piante (geo/hist/<città>.geojson, pave hist)."""

from __future__ import annotations

import json
import tomllib

import pytest
from shapely.geometry import shape

from pave.geo import hist
from pave.paths import GEO

KINDS = {
    "glacis",
    "aperto",
    "acqua",
    "isolati",
    "isolato",
    "copertura",
    "campo",
    "scritta",
    "costruito",
    "citta",
    "rovine",
}
# gli strati che pave build legge, città per città
NEEDED = {
    "vienna": {"glacis"},
    "berlin": {"isolati", "copertura"},
    "milano": {"aperto", "isolato"},
    "napoli": {"isolati", "acqua", "copertura"},
    "barcellona": {"costruito", "acqua", "copertura"},
    "varsavia": {"costruito", "copertura", "citta", "rovine"},
    "dublino": {"costruito", "copertura"},
    "berlin1919": {"isolati", "acqua", "copertura"},
}


@pytest.mark.parametrize("city", sorted(hist.CITIES))
def test_hist_geojson(city: str) -> None:
    feats = json.loads((GEO / "hist" / f"{city}.geojson").read_text())["features"]
    kinds = {f["properties"]["kind"] for f in feats}
    assert kinds <= KINDS, kinds - KINDS
    assert NEEDED[city] <= kinds, NEEDED[city] - kinds
    for f in feats:
        g = shape(f["geometry"])
        assert g.geom_type in ("Polygon", "MultiPolygon") and not g.is_empty
        lon, lat = g.representative_point().coords[0]
        assert -10 < lon < 40 and 35 < lat < 60
    # ogni area tracciata a mano passa nella GeoJSON con il suo nome
    toml = GEO / "hist" / f"{city}.toml"
    names = {f["properties"].get("nome") for f in feats}
    for a in tomllib.loads(toml.read_text()).get("area", []) if toml.exists() else []:
        assert a["nome"] in names, a["nome"]
        assert a["kind"] in KINDS and a.get("nota"), a["nome"]


def test_hist_milano_is_deterministic() -> None:
    """Milano ha solo aree a mano: rigenerarla non cambia niente."""
    f = GEO / "hist" / "milano.geojson"
    before = f.read_text()
    hist.write("milano")
    assert f.read_text() == before
