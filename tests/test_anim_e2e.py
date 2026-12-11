"""Animazioni nel browser, sulla build (dist/): player, movimento ridotto, file:// e scrollytelling.

Si saltano se manca dist/ (npm run build) o se Playwright non trova Chromium.
"""

from collections.abc import Iterator
from typing import Any

import pytest

from pave.paths import DIST
from pave.qa.shots import launch, serve

pw = pytest.importorskip("playwright.sync_api")

pytestmark = pytest.mark.skipif(not (DIST / "prova.html").exists(), reason="manca dist/: npm run build")

SVG = "document.querySelector('svg[data-map]')"


@pytest.fixture(scope="module")
def browser() -> Iterator[Any]:
    with pw.sync_playwright() as p:
        try:
            b = launch(p)
        except Exception as e:  # Chromium non installato
            pytest.skip(f"Chromium non disponibile: {e}")
        yield b
        b.close()


@pytest.fixture(scope="module")
def base() -> Iterator[str]:
    with serve(DIST, 8791) as url:
        yield url


def open_map(browser: Any, url: str, **kw: Any) -> Any:
    pg = browser.new_page(viewport={"width": 1280, "height": 900}, **kw)
    pg.goto(url, wait_until="load")
    pg.wait_for_function(f"{SVG} && {SVG}.classList.contains('ready')")
    return pg


def t_of(pg: Any) -> float:
    return float(pg.evaluate(f"ATLAS.state({SVG}).t"))


def test_player_advances_phases(browser: Any, base: str) -> None:
    pg = open_map(browser, f"{base}/prova.html?m=d1792")
    n = pg.evaluate(f"ATLAS.phases({SVG}).length")
    assert n == 6
    assert t_of(pg) == n  # al caricamento: stato finale
    assert pg.locator(".plab").inner_text() == "Tutte le fasi"
    pg.click(".player [data-a=next]")
    pg.wait_for_timeout(1900)
    assert t_of(pg) == pytest.approx(0.999)
    assert pg.locator(".plab").inner_text() == "10 agosto, 8:30"
    # gli elementi delle fasi future sono nascosti, la voce della fase corrente è in evidenza
    assert pg.locator("svg g.ov [data-pi='3'].off").count() > 0
    assert pg.locator("[data-key] li.now").first.get_attribute("data-pi") == "0"
    pg.click(".player [data-a=next]")
    pg.wait_for_timeout(1900)
    assert t_of(pg) == pytest.approx(1.999)
    pg.click(".player [data-a=all]")
    assert t_of(pg) == n
    assert not pg.evaluate(f"{SVG}.classList.contains('anim')")
    pg.close()


def test_play_runs_and_stops_at_the_end(browser: Any, base: str) -> None:
    pg = open_map(browser, f"{base}/prova.html?m=m1793s")
    pg.click(".player [data-a=speed]")  # 2×
    pg.click(".player [data-a=play]")
    pg.wait_for_timeout(600)
    assert 0 < t_of(pg) < 1
    pg.wait_for_timeout(2600)
    assert t_of(pg) == 2  # due fasi, poi lo stato finale
    pg.close()


def test_reduced_motion_snaps_phases(browser: Any, base: str) -> None:
    pg = open_map(browser, f"{base}/prova.html?m=d1792", reduced_motion="reduce")
    pg.click(".player [data-a=play]")
    pg.wait_for_timeout(400)
    t = t_of(pg)
    assert t % 1 == pytest.approx(0.999)  # la fase compare intera, senza disegnarsi
    assert pg.locator("svg g.units").count() == 0
    pg.close()


def test_file_protocol(browser: Any) -> None:
    pg = open_map(browser, (DIST / "prova.html").as_uri() + "?m=m1792")
    assert pg.evaluate(f"ATLAS.phases({SVG}).length") == 5
    assert pg.locator(".player").count() == 1
    pg.evaluate(f"ATLAS.anim({SVG}, 2.5)")
    assert pg.locator(".plab").inner_text() == "10 agosto, mattina"
    pg.close()


def test_scrolly_follows_the_key(browser: Any, base: str) -> None:
    pg = browser.new_page(viewport={"width": 1280, "height": 900})
    pg.goto(f"{base}/episodi/1792.html", wait_until="load")
    sel = "svg[data-map=m1792]"
    pg.locator(sel).scroll_into_view_if_needed()
    pg.wait_for_function(f"document.querySelector('{sel}').classList.contains('ready')")
    assert pg.locator(".fig.scrolly").count() == 1
    li = pg.locator(".fig.scrolly [data-key] li[data-pi]").nth(5)  # n. 6, il re al Manège: fase 8:30
    li.evaluate("el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.47)")
    pg.wait_for_timeout(2200)
    assert pg.evaluate(f"ATLAS.state(document.querySelector('{sel}')).t") == pytest.approx(3.999)
    pg.close()
