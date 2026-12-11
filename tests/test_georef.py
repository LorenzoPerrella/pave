"""Georeferenziazione e tasselli delle piante d'epoca."""

from __future__ import annotations

import json
import math
import tomllib

import numpy as np
import pytest

from pave.geo import georef as gr
from pave.geo.tiles import T, levels, res_key, tile_box, tiles_for
from pave.paths import GEO


def test_fit_poly_recovers_quadratic() -> None:
    rng = np.random.default_rng(1)
    xy = rng.uniform(-3000, 3000, (60, 2))
    u = 5000 + 1.2 * xy[:, 0] + 0.05 * xy[:, 1] + 2e-6 * xy[:, 0] ** 2
    v = 4000 - 0.04 * xy[:, 0] + 1.19 * xy[:, 1] + 1e-6 * xy[:, 0] * xy[:, 1]
    poly = gr.fit_poly(xy, np.c_[u, v], 2)
    pu, pv = poly(xy[:, 0], xy[:, 1])
    assert np.abs(pu - u).max() < 1e-6
    assert np.abs(pv - v).max() < 1e-6
    back = gr.Poly.from_json(json.loads(json.dumps(poly.to_json())))
    assert np.allclose(back(xy[:, 0], xy[:, 1])[0], pu)


def test_fit_poly_lowers_degree_with_few_points() -> None:
    xy = np.array([[0.0, 0.0], [100.0, 0.0], [0.0, 100.0], [100.0, 100.0]])
    poly = gr.fit_poly(xy, xy * 2, 3)
    assert poly.deg == 1
    with pytest.raises(ValueError):
        gr.fit_poly(xy[:2], xy[:2], 1)


def test_similarity_from_two_points() -> None:
    a = math.radians(3)
    s = 1.18
    xy = np.array([[-2000.0, 500.0], [3000.0, -800.0]])
    uv = np.c_[
        6000 + s * (math.cos(a) * xy[:, 0] - math.sin(a) * xy[:, 1]),
        4000 + s * (math.sin(a) * xy[:, 0] + math.cos(a) * xy[:, 1]),
    ]
    poly = gr.similarity(xy, uv)
    assert np.allclose(np.c_[poly(xy[:, 0], xy[:, 1])], uv, atol=1e-6)
    assert poly.scale(0, 0) == pytest.approx(s, rel=1e-6)


def test_robust_fit_drops_outliers() -> None:
    rng = np.random.default_rng(2)
    xy = rng.uniform(-2000, 2000, (80, 2))
    uv = xy * 1.1 + 100 + rng.normal(0, 1, (80, 2))
    uv[:5] += 300  # cinque corrispondenze sbagliate
    poly, keep = gr.robust_fit(xy, uv, 1)
    assert not keep[:5].any()
    assert keep[5:].mean() > 0.95
    assert gr.residuals_m(poly, xy[keep], uv[keep]).max() < 6


def test_phase_corr_sign() -> None:
    """a(p + d) ≈ b(p): lo spostamento restituito è quello di a rispetto a b."""
    rng = np.random.default_rng(3)
    b = gr.blur(rng.random((128, 128)).astype(np.float32), 1.5)
    a = np.roll(b, (7, -5), axis=(0, 1))  # a(p) = b(p - s) con s = (dy 7, dx -5)
    dx, dy, sharp = gr.phase_corr(a, b)
    assert (round(dx), round(dy)) == (-5, 7)
    assert sharp > 1.5


def test_model_picks_sheet_and_masks() -> None:
    ident = gr.fit_poly(np.array([[0.0, 0], [1, 0], [0, 1], [1, 1]]), np.array([[0.0, 0], [1, 0], [0, 1], [1, 1]]), 1)
    shifted = gr.Poly(ident.deg, ident.norm, ident.cu + np.array([40.0, 0, 0]), ident.cv)
    m = gr.Model([gr.Sheet((0, 0, 100, 200), ident), gr.Sheet((100, 0, 200, 200), shifted)], (200, 200))
    u, _, ok = m(np.array([10.0, 90.0, 150.0]), np.array([50.0, 50.0, 50.0]))
    assert np.allclose(u, [10.0, 130.0, 190.0])  # il secondo punto sta più dentro il foglio di destra
    assert ok.all()
    m.masks = [[(0, 0), (60, 0), (60, 100), (0, 100)]]
    m._mask = None
    assert not m(np.array([10.0]), np.array([10.0]))[2][0]


def test_sample_bilinear() -> None:
    img = np.arange(16, dtype=np.uint8).reshape(4, 4)
    assert gr.sample(img, np.array([0.5]), np.array([0.5]))[0] == 0
    assert gr.sample(img, np.array([1.0]), np.array([0.5]))[0] == pytest.approx(0.5)
    assert gr.sample(img, np.array([1.5]), np.array([1.5]))[0] == 5


def test_tile_grid() -> None:
    assert levels(1, 18000) == [1, 2, 4, 8, 16, 32]
    assert res_key(0.5) == "0.5" and res_key(2.0) == "2"
    assert tile_box(-1, 2, 2) == (-T * 2, 2 * T * 2, 0, 3 * T * 2)
    ts = set(tiles_for((-10, -10, 10, 10), 1))
    assert ts == {(-1, -1), (0, -1), (-1, 0), (0, 0)}


def test_plans_config_and_models() -> None:
    plans = tomllib.loads((GEO / "plans.toml").read_text())
    maps = json.loads((GEO / "maps.json").read_text())["maps"]
    used = {m["plan"] for m in maps.values() if "plan" in m}
    assert used <= set(plans), used - set(plans)
    limits = {"verniquet": 4, "goujon1830": 20, "logerot1871": 25}
    for pid, cfg in plans.items():
        assert cfg["title"] and cfg["credit"]
        if cfg.get("kind", "scan") == "scan":
            d = json.loads((GEO / "gcp" / f"{pid}.json").read_text())
            assert d["rms_m"] < limits[pid], (pid, d["rms_m"])
            assert d["n"] >= 150
            gr.model_from_json(json.dumps(d))
