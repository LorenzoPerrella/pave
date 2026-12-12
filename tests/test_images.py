"""Filtro delle licenze e pulizia dei metadati di Commons."""

from __future__ import annotations

from pathlib import Path

import pytest

from pave.images import fetch
from pave.images.commons import FREE, metadata, text
from pave.images.fetch import download_url, short_artist, short_date


@pytest.mark.parametrize(
    "lic",
    ["Public domain", "PD-old-100", "PD-US-expired", "CC0", "CC BY 4.0", "CC BY-SA 3.0", "CC-BY-SA-2.0", "cc by 2.5"],
)
def test_free_licenses_accepted(lic: str) -> None:
    assert FREE.match(lic)


@pytest.mark.parametrize(
    "lic", ["CC BY-NC 4.0", "CC BY-ND 3.0", "CC BY-NC-SA 2.0", "Fair use", "All rights reserved", "PDF", ""]
)
def test_non_free_licenses_rejected(lic: str) -> None:
    assert not FREE.match(lic)


def test_text_strips_html() -> None:
    # anche &nbsp; diventa uno spazio semplice
    assert text('<a href="x">Jean&nbsp;Prieur</a>\n <i>dessin</i>') == "Jean Prieur dessin"
    assert text(None) == ""


def test_metadata_flattens_values() -> None:
    ii = {"extmetadata": {"Artist": {"value": "<b>X</b>", "source": "commons"}, "Empty": {}}}
    assert metadata(ii) == {"Artist": "<b>X</b>", "Empty": ""}
    assert metadata({}) == {}


def test_short_artist_and_date() -> None:
    assert short_artist("<span>Jean Duplessis-Bertaux (1747–1819)</span>") == "Jean Duplessis-Bertaux"
    assert short_artist("Unknown author") == ""
    assert short_date("1793 date QS:P571,+1793-00-00T00:00:00Z/9") == "1793"


def test_download_url_prefers_thumbnails() -> None:
    base = "https://upload.wikimedia.org/wikipedia/commons/a/ab/X.jpg"
    thumb = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/1920px-X.jpg"
    assert download_url({"thumburl": thumb + "?utm_source=x", "url": base, "width": 4000}) == thumb
    # originale JPEG largo ma senza miniatura (più stretto di 1920): miniatura standard da 1280
    big = {"url": base, "width": 1800, "mime": "image/jpeg"}
    assert download_url(big) == "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/1280px-X.jpg"
    assert download_url({"url": base, "width": 900, "mime": "image/jpeg"}) == base
    assert download_url({"url": base, "width": 1800, "mime": "image/png"}) == base


def test_write_licenses(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(fetch, "LICENSES", tmp_path / "LICENSES")
    credits: list[fetch.Credit] = [
        {"id": "a", "sec": "e1789", "by": "X | Y", "date": "1789", "lic": "PD", "page": "https://c/a"},
        {"id": "b", "sec": "e1830", "by": None, "date": "1830\ncirca", "lic": "CC BY 4.0", "page": "https://c/b"},
    ]
    fetch.write_licenses(credits)
    md = (tmp_path / "LICENSES" / "IMMAGINI.md").read_text().splitlines()
    assert md[0] == "# Immagini d'epoca"
    assert "| `a.jpg` | e1789 | X \\| Y | 1789 | PD | [pagina](https://c/a) |" in md
    assert "| `b.jpg` | e1830 |  | 1830 circa | CC BY 4.0 | [pagina](https://c/b) |" in md


def test_deepzoom_levels_and_tiles(tmp_path: Path) -> None:
    from PIL import Image

    from pave.images import deepzoom

    assert deepzoom.max_level(1, 1) == 0
    assert deepzoom.max_level(1000, 300) == 10
    assert deepzoom.level_size(1000, 300, 9, 10) == (500, 150)
    assert deepzoom.level_size(1000, 300, 0, 10) == (1, 1)
    # bordo solo verso i vicini, tagliato al margine del livello
    assert deepzoom.tile_box(0, 0, 1000, 300, 510, 1) == (0, 0, 511, 300)
    assert deepzoom.tile_box(1, 0, 1000, 300, 510, 1) == (509, 0, 1000, 300)
    d = deepzoom.build(Image.new("RGB", (1000, 300), "white"), tmp_path / "x", ts=510, ov=1)
    assert d == {"w": 1000, "h": 300, "ts": 510, "ov": 1}
    top = tmp_path / "x" / "10"
    assert sorted(f.name for f in top.iterdir()) == ["0_0.jpg", "1_0.jpg"]
    with Image.open(top / "1_0.jpg") as t:
        assert t.size == (491, 300)
    assert [f.name for f in (tmp_path / "x" / "0").iterdir()] == ["0_0.jpg"]
    assert len(list((tmp_path / "x").iterdir())) == 11


def test_original_url_prefers_light_originals() -> None:
    jpg = {
        "url": "https://u/a.jpg",
        "thumburl": "https://u/thumb/a.jpg/3840px-a.jpg",
        "size": 9e6,
        "mime": "image/jpeg",
    }
    assert fetch.original_url(jpg) == "https://u/a.jpg"
    assert fetch.original_url({**jpg, "size": 2e8}) == "https://u/thumb/a.jpg/3840px-a.jpg"
    assert fetch.original_url({**jpg, "mime": "image/tiff"}) == "https://u/thumb/a.jpg/3840px-a.jpg"
