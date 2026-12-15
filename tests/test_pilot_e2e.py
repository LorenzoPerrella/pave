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
