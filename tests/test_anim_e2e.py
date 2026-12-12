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


def test_deep_link_opens_phase_and_view(browser: Any, base: str) -> None:
    """Un link #ID/FASE/O,S,E,N apre l'episodio sulla tavola, alla fase e alla vista indicate (anche da
    file://), e il pulsante «Link» rimette nella barra lo stesso stato."""
    for url in (f"{base}/episodi/vienna-1848.html", (DIST / "episodi" / "vienna-1848.html").as_uri()):
        pg = browser.new_page(viewport={"width": 1280, "height": 900})
        pg.goto(f"{url}#dwien/5/16.36400,48.20800,16.37000,48.21400", wait_until="load")
        svg = "document.querySelector('svg[data-map=dwien]')"
        pg.wait_for_function(f"{svg} && {svg}.classList.contains('ready')")
        pg.wait_for_timeout(400)
        # fase 5 (indice 4), finita
        assert float(pg.evaluate(f"ATLAS.state({svg}).t")) == pytest.approx(4.999)
        top = pg.evaluate(f"{svg}.getBoundingClientRect().top")
        assert -50 < top < 400  # la tavola è sullo schermo
        pg.evaluate(f"{svg}.closest('.fig').querySelector('[data-link]').click()")
        pg.wait_for_timeout(200)
        h = pg.evaluate("location.hash")
        assert h.startswith("#dwien/5/")
        w, s, e, n = (float(x) for x in h.split("/")[2].split(","))
        # la vista è quella chiesta, allargata quanto serve a rispettare le proporzioni della tavola
        assert w <= 16.364 + 1e-4 and e >= 16.370 - 1e-4 and s <= 48.208 + 1e-4 and n >= 48.214 - 1e-4
        assert e - w < 0.02
        pg.close()


def test_notes_open_with_sources(browser: Any, base: str) -> None:
    """Le note del testo e il ✓ della chiave aprono la scheda con fonti, esito e rimando al registro
    (anche da file://); Esc la chiude."""
    for url in (f"{base}/episodi/1789.html", (DIST / "episodi" / "1789.html").as_uri()):
        pg = browser.new_page(viewport={"width": 1280, "height": 900})
        pg.goto(url, wait_until="load")
        pg.locator("sup.sn a").first.click()
        pop = pg.locator(".snpop")
        assert pop.is_visible()
        text = pop.inner_text()
        assert "Fonti" in text and "Verifica" in text
        assert pop.locator("a.snr").get_attribute("href") == "../verifica.html#v-e1789-1"
        assert pop.locator("a[href^='../fonti.html#f-']").count() >= 1
        pg.keyboard.press("Escape")
        assert not pop.is_visible()
        pg.locator(".fig").first.scroll_into_view_if_needed()
        pg.wait_for_selector(".snk")
        vb = "document.querySelector('svg.map').getAttribute('viewBox')"
        v0 = pg.evaluate(vb)
        pg.locator(".snk").first.click()
        assert pop.is_visible() and "Registro" in pop.inner_text()
        # il ✓ non porta la tavola sulla voce: la vista resta quella
        pg.wait_for_timeout(700)
        assert pg.evaluate(vb) == v0
        pg.close()
