"""Gallerie nel browser, sulla build aperta da file://: striscia, griglia, figura nel testo e zoom profondo.

Si saltano se manca dist/ (npm run build) o se Playwright non trova Chromium.
"""

import json
from collections.abc import Iterator
from typing import Any

import pytest

from pave.paths import DIST, WEB
from pave.qa.shots import launch

pw = pytest.importorskip("playwright.sync_api")

pytestmark = pytest.mark.skipif(not (DIST / "episodi" / "1789.html").exists(), reason="manca dist/: npm run build")

IMAGES: list[dict[str, Any]] = json.loads((WEB / "src" / "data" / "images.gen.json").read_text())


ERRORS: list[str] = []


@pytest.fixture(scope="module")
def page() -> Iterator[Any]:
    with pw.sync_playwright() as p:
        try:
            b = launch(p)
        except Exception as e:  # Chromium non installato
            pytest.skip(f"Chromium non disponibile: {e}")
        pg = b.new_page(viewport={"width": 1280, "height": 900})
        pg.on("pageerror", lambda e: ERRORS.append(str(e)))
        pg.on("console", lambda m: ERRORS.append(m.text) if m.type == "error" else None)
        pg.goto((DIST / "episodi" / "1789.html").as_uri(), wait_until="load")
        yield pg
        b.close()


def test_strip_and_grid(page: Any) -> None:
    n = sum(1 for i in IMAGES if i["sec"] == "e1789")
    gal = page.locator('[data-gal="e1789"]')
    assert gal.locator(".gimg").count() == n
    assert gal.locator(".dzb").count() == sum(1 for i in IMAGES if i["sec"] == "e1789" and i.get("dz"))
    btn = gal.locator(".gall")
    assert btn.inner_text() == f"Tutte ({n})"
    btn.click()
    assert "grid" in (gal.get_attribute("class") or "")
    assert btn.get_attribute("aria-pressed") == "true"
    btn.click()
    assert "grid" not in (gal.get_attribute("class") or "")


def test_inline_figure_opens_deep_zoom(page: Any) -> None:
    fig = page.locator('figure.inl[data-img="1789-cholat"]')
    fig.scroll_into_view_if_needed()
    page.wait_for_function(
        "document.querySelector('figure.inl img').complete && document.querySelector('figure.inl img').naturalWidth > 0"
    )
    assert "Cholat" in fig.locator("figcaption").inner_text()
    fig.locator(".gimg").click()
    page.wait_for_selector("dialog.lb[open].deep")
    page.wait_for_function("Number(document.querySelector('.lbdz').dataset.tiles) > 0", timeout=10000)
    shown = int(page.evaluate("Number(document.querySelector('.lbdz').dataset.tiles)"))
    for _ in range(4):
        page.click(".lbzi")
    page.wait_for_function(f"Number(document.querySelector('.lbdz').dataset.tiles) > {shown}", timeout=10000)
    # un'immagine senza zoom profondo nasconde il visore e mostra l'<img>
    page.click(".lbx")
    page.wait_for_function("!document.querySelector('dialog.lb').classList.contains('deep')")
    assert page.locator("dialog.lb img").get_attribute("src")
    page.keyboard.press("Escape")
    page.wait_for_function("!document.querySelector('dialog.lb').open")
    assert ERRORS == []
