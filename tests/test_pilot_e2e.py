"""I pilot della wave 4 nel browser, sulla build (dist/): Pavé, la guida.

Si saltano se manca dist/ (npm run build) o se Playwright non trova Chromium.
"""

from collections.abc import Iterator
from typing import Any

import pytest

from pave.paths import DIST
from pave.qa.shots import launch, serve

pw = pytest.importorskip("playwright.sync_api")

pytestmark = pytest.mark.skipif(not (DIST / "pilota.html").exists(), reason="manca dist/: npm run build")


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
    with serve(DIST, 8792) as url:
        yield url


def page(browser: Any, url: str, **kw: Any) -> tuple[Any, Any]:
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, **kw)
    pg = ctx.new_page()
    errors: list[str] = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url, wait_until="load")
    return pg, errors


def test_greets_once_on_the_map(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/index.html")
    assert pg.locator(".guide").count() == 0, "la guida aspetta che la carta d'Europa sia in vista"
    pg.locator('svg[data-map="meuropa"]').scroll_into_view_if_needed()
    pg.wait_for_selector(".guide.in .pv-saluta")
    assert "Tocca una città" in pg.locator(".guide .g-bub").inner_text()
    pg.reload(wait_until="load")
    pg.locator('svg[data-map="meuropa"]').scroll_into_view_if_needed()
    pg.wait_for_timeout(800)
    assert pg.locator(".guide").count() == 0, "lo stesso suggerimento non torna nella stessa pagina"
    assert not errors


def test_on_my_own_and_back(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/index.html")
    pg.locator('svg[data-map="meuropa"]').scroll_into_view_if_needed()
    pg.wait_for_selector(".guide.in")
    assert pg.locator("[data-guida]").is_hidden()
    pg.click(".guide .g-off")
    assert pg.evaluate("localStorage.getItem('pave-guida')") == "off"
    pg.wait_for_selector(".guide", state="detached", timeout=5000)
    link = pg.locator("[data-guida] a")
    assert link.is_visible(), "con la guida spenta, il piede la riaccende"
    link.click()
    pg.wait_for_selector(".guide.in .pv-saluta")
    assert pg.evaluate("localStorage.getItem('pave-guida')") is None


def test_play_tip_starts_the_player(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    pg.locator('svg[data-map="m1830"]').scroll_into_view_if_needed()
    pg.wait_for_selector('svg[data-map="m1830"].ready')
    pg.evaluate("document.querySelector('.player').scrollIntoView({block: 'center'})")
    pg.wait_for_selector(".guide.in .pv-indica")
    pg.click(".guide [data-go]")
    pg.wait_for_function("ATLAS.state(document.querySelector('svg[data-map=\"m1830\"]')).t < 1")
    assert pg.locator(".player [data-a=play]").get_attribute("aria-label") == "Pausa"
    assert not errors


def test_what_next_skips_the_pager(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/episodi/1830.html")
    pg.locator("nav.pager").scroll_into_view_if_needed()
    pg.wait_for_selector(".guide.in .g-act a")
    hrefs = pg.eval_on_selector_all(".guide .g-act a", "as => as.map(a => a.getAttribute('href'))")
    pager = pg.eval_on_selector_all("nav.pager a", "as => as.map(a => a.getAttribute('href'))")
    assert hrefs, "«E adesso?» propone gli episodi del Confronto"
    assert not set(hrefs) & set(pager), "non ripete il precedente e il successivo"


@pytest.mark.parametrize("ep", ["1870-71", "varsavia-1944"])
def test_silent_on_grave_pages(browser: Any, base: str, ep: str) -> None:
    pg, _ = page(browser, f"{base}/episodi/{ep}.html")
    pg.locator("nav.pager").scroll_into_view_if_needed()
    pg.wait_for_selector(".pv-still .pv-raccolto")
    pg.wait_for_timeout(500)
    assert pg.locator(".guide").count() == 0


def test_empty_search_suggests_a_word(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/index.html")
    pg.keyboard.press("/")
    pg.fill("dialog.srch input", "astronave")
    pg.wait_for_selector(".srch-pv .pv-pensa")
    pg.click(".srch-pv [data-try]")
    pg.wait_for_selector(".srch-res a")
    assert pg.input_value("dialog.srch input") == "barricata"


def test_reduced_motion_and_file(browser: Any) -> None:
    pg, errors = page(browser, (DIST / "pilota.html").as_uri(), reduced_motion="reduce")
    pg.wait_for_selector(".pv-row .pv-eye")
    assert pg.locator(".pv-row figure").count() == 6
    anim = pg.eval_on_selector(".pv-row .pv-eye", "e => getComputedStyle(e).animationName")
    assert anim == "none", "con il movimento ridotto Pavé non sbatte le palpebre"
    assert not errors


# P1. La carta come mondo

EU = "svg[data-map=meuropa]"


def europe(pg: Any) -> None:
    pg.evaluate(f"document.querySelector('{EU}').scrollIntoView({{block: 'center'}})")
    pg.wait_for_selector(f"{EU} g.world .go")


def test_opening_lights_the_days_and_can_be_skipped(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/index.html")
    europe(pg)
    pg.wait_for_function(f"document.querySelector('{EU}').dataset.opening === '1'")
    pg.wait_for_function("/^1[789]\\d\\d$/.test(document.querySelector('.tslide output').textContent)")
    pg.click(f"{EU}", position={"x": 300, "y": 120})
    pg.wait_for_function(f"!document.querySelector('{EU}').dataset.opening")
    assert pg.locator(".tslide output").inner_text() == "Tutti gli anni"
    pg.wait_for_selector(".guide.in .pv-saluta")  # finita l'apertura, Pavé invita a scegliere una città
    assert not errors


def test_city_card_and_flight(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/index.html", reduced_motion="reduce")
    europe(pg)
    assert pg.evaluate(f"document.querySelector('{EU}').dataset.opening") is None, "niente apertura"
    pg.hover(f"{EU} g.go[data-key=milano] .go-hit")
    pg.wait_for_selector(".pcard")
    assert "Cinque giornate" in pg.locator(".pcard").inner_text()
    pg.click(f"{EU} g.go[data-key=berlino] .go-hit")
    pg.wait_for_selector(".pcard.pinned")
    assert pg.locator(".pcard .pc-item").count() == 2, "Berlino: la scheda chiede quale episodio"
    pg.keyboard.press("Escape")
    pg.click(f"{EU} g.go[data-key=milano] .go-hit")
    pg.wait_for_url("**/episodi/milano-1848.html")
    mini = pg.locator("a.mini")
    assert mini.get_attribute("href") == "../index.html#citta"


def test_touch_first_tap_shows_second_opens(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/index.html", has_touch=True, reduced_motion="reduce")
    europe(pg)
    hit = pg.locator(f"{EU} g.go[data-key=napoli] .go-hit")
    hit.tap()
    pg.wait_for_selector(".pcard.pinned")
    assert pg.url.endswith("index.html")
    hit.tap()
    pg.wait_for_url("**/episodi/napoli-1943.html")


def test_time_slider_lights_cities(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/index.html", reduced_motion="reduce")
    europe(pg)
    pg.locator(".tslide input").fill("1917")
    pg.wait_for_selector(f"{EU} g.go[data-key=pietrogrado] .yr-halo")
    assert pg.locator(f"{EU} g.go[data-key=milano] .yr-halo").count() == 0
    pg.click(".tslide .ts-all")
    assert pg.locator(f"{EU} .yr-halo").count() == 0


def test_paris_levels(browser: Any, base: str) -> None:
    pg, _ = page(browser, f"{base}/parigi.html", reduced_motion="reduce")
    pg.evaluate("document.querySelector('svg[data-map=m0]').scrollIntoView({block: 'center'})")
    pg.wait_for_selector("svg[data-map=m0] g.world .go")
    assert pg.locator("svg[data-map=m0] g.world .go").count() == 14
    pg.locator("svg[data-map=m0] g.go[data-key=e1968]").focus()
    pg.wait_for_selector(".pcard")
    pg.keyboard.press("Enter")
    pg.wait_for_url("**/episodi/1968.html")
