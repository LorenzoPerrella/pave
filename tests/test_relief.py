"""Rilievo ombreggiato (pave.geo.relief): lettura dei GeoTIFF, smussamento, verso della luce, tasselli."""

from __future__ import annotations

import io

import numpy as np
import pytest
from PIL import Image
from PIL.TiffImagePlugin import ImageFileDirectory_v2

from pave.geo import relief as rl
from pave.geo.proj import CITIES


def _tiff(z: np.ndarray, tags: dict[int, object]) -> bytes:
    ifd = ImageFileDirectory_v2()
    for k, v in tags.items():
        ifd[k] = v
    buf = io.BytesIO()
    Image.fromarray(z.astype(np.float32), "F").save(buf, "TIFF", tiffinfo=ifd)
    return buf.getvalue()


def test_geotiff_tiepoint_e_scala() -> None:
    z = np.arange(12, dtype=np.float64).reshape(3, 4)
    z[0, 0] = -9999
    data = _tiff(z, {33550: (5.0, 5.0, 0.0), 33922: (0.0, 0.0, 0.0, 1000.0, 2000.0, 0.0), 42113: "-9999"})
    r = rl.read_geotiff(data, 2180)
    assert (r.x0, r.y0, r.sx, r.sy) == (1000.0, 2000.0, 5.0, 5.0)
    assert np.isnan(r.z[0, 0])
    # il centro del pixel (2, 1) sta a mezzo pixel dall'angolo
    v = r.sample(np.array([1000 + 2.5 * 5]), np.array([2000 - 1.5 * 5]))
    assert v[0] == pytest.approx(6.0)


def test_geotiff_trasformazione() -> None:
    z = np.ones((2, 2))
    m = (10.0, 0.0, 0.0, 500.0, 0.0, -10.0, 0.0, 900.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0)
    r = rl.read_geotiff(_tiff(z, {34264: m}), 32632)
    assert (r.x0, r.y0, r.sx, r.sy) == (500.0, 900.0, 10.0, 10.0)


def test_luce_da_nord_ovest() -> None:
    # un piano che sale verso est: il versante guarda a ovest, verso la luce, ed è più chiaro del piano
    x = np.arange(50, dtype=np.float64)
    up_east = np.tile(x * 0.5, (50, 1))
    assert rl.shade(up_east, 5.0, 1.0)[25, 25] > 0
    # sale verso ovest: guarda a est, in ombra
    assert rl.shade(up_east[:, ::-1].copy(), 5.0, 1.0)[25, 25] < 0
    # sale verso nord (le righe vanno verso sud): guarda a sud, in ombra
    up_north = np.tile((x[::-1] * 0.5)[:, None], (1, 50))
    assert rl.shade(up_north, 5.0, 1.0)[25, 25] < 0
    # il piano non si vede
    assert rl.shade(np.full((10, 10), 80.0), 5.0, 2.0)[5, 5] == pytest.approx(0.0)


def test_smussamento_ignora_i_vuoti() -> None:
    z = np.full((20, 20), 100.0)
    z[:, :5] = np.nan
    s = rl.smooth(z, 3.0)
    assert np.isnan(s[:, :5]).all()
    assert np.allclose(s[:, 5:], 100.0)


def test_tasselli_trasparenti_in_piano() -> None:
    im = rl.rgba(np.array([[0.0, -0.3], [0.2, np.nan]]))
    a = np.asarray(im)
    assert a[0, 0, 3] == 0 and a[1, 1, 3] == 0
    assert a[0, 1, 0] == 0 and a[0, 1, 3] > 0  # ombra: nero
    assert a[1, 0, 0] == 255 and a[1, 0, 3] > 0  # luce: bianco


def test_griglia_nella_proiezione_della_citta() -> None:
    proj = CITIES["napoli"]
    g = rl.Grid(proj, (-1000.0, -500.0, 1000.0, 500.0), 10.0)
    lon, lat = g.lonlat(0, 1, 0, 1)
    x, y = proj.fwd(float(lon[0, 0]), float(lat[0, 0]))
    assert x == pytest.approx(g.x0 + 5.0) and y == pytest.approx(g.y0 + 5.0)
