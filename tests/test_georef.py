"""Georeferenziazione e tasselli delle piante d'epoca."""

from __future__ import annotations

import json
import math
import tomllib
from pathlib import Path

import numpy as np
import pytest

from pave.geo import georef as gr
from pave.geo.proj import BERLIN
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


def test_robust_fit_keeps_fixed_points() -> None:
    rng = np.random.default_rng(3)
    xy = rng.uniform(-2000, 2000, (60, 2))
    uv = xy * 1.1 + 100 + rng.normal(0, 1, (60, 2))
    # un punto fisso lontano dagli altri di 30 m: resta, e con il peso tira il polinomio verso di sé
    xy = np.vstack([xy, [[0.0, 0.0]]])
    uv = np.vstack([uv, [[130.0, 100.0]]])
    fixed = np.zeros(61, bool)
    fixed[-1] = True
    _, keep = gr.robust_fit(xy, uv, 1, 6.0, None, None)
    assert not keep[-1]
    w = np.where(fixed, 20.0, 1.0)
    poly, keep = gr.robust_fit(xy, uv, 1, 6.0, w, fixed)
    assert keep[-1]
    u, _ = poly(np.array([0.0]), np.array([0.0]))
    assert 100 < u[0] < 130


def test_load_anchors(tmp_path: Path) -> None:
    f = tmp_path / "p.toml"
    f.write_text('points = []\nanchors = [["arena", 5.0, 6.0, 13.4050, 52.5200]]\n')
    ((name, x, y, u, v),) = gr.load_anchors(f, BERLIN)
    assert name == "arena" and (u, v) == (5.0, 6.0)
    assert abs(x) < 0.01 and abs(y) < 0.01
    assert gr.load_anchors(GEO / "gcp" / "verniquet.toml") == []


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
    for mid, m in maps.items():  # i tasselli sono nella proiezione della città: pianta e tavola nella stessa
        if "plan" in m:
            assert plans[m["plan"]].get("city", "paris") == m.get("city", "paris"), mid
    # errore medio massimo (m) e punti minimi; berlin1846 senza raffinamento: errore lasciando fuori un punto
    limits = {
        "verniquet": (4, 150),
        "goujon1830": (20, 150),
        "logerot1871": (25, 150),
        "wien1832": (16, 100),
        "milano1832": (14, 50),
        "berlin1846": (25, 10),
        "napoli1943": (16, 50),
        "pietro1917": (22, 100),
        "bcn1943": (16, 100),
        "waw1944": (22, 150),
        "dublin1931": (18, 150),
    }
    for pid, cfg in plans.items():
        assert cfg["title"] and cfg["credit"]
        if cfg.get("kind", "scan") == "scan":
            d = json.loads((GEO / "gcp" / f"{pid}.json").read_text())
            rms, n = limits[pid]
            assert d["rms_m"] < rms, (pid, d["rms_m"])
            assert d["n"] >= n, (pid, d["n"])
            assert d.get("refine", True) == cfg.get("refine", True), pid
            gr.model_from_json(json.dumps(d))


def test_gcp_in_city_projection(tmp_path: Path) -> None:
    f = tmp_path / "p.toml"
    f.write_text('points = [["centro", 10.0, 20.0, 13.4050, 52.5200], ["est", 30.0, 20.0, 13.4197, 52.5200]]\n')
    xy, uv, names, _, _ = gr.load_gcp(f, BERLIN)
    assert names == ["centro", "est"]
    assert abs(xy[0][0]) < 0.01 and abs(xy[0][1]) < 0.01
    assert 990 < xy[1][0] < 1010  # 0,0147° di longitudine a 52,52° N: circa un chilometro
    assert uv[1].tolist() == [30.0, 20.0]
