"""I pilot della wave 4 nel browser, sulla build (dist/): Pavé, la carta come mondo, apertura e racconto,
navigazione da gioco, multimedia, il sito sul telefono.

Si saltano se manca dist/ (npm run build) o se Playwright non trova Chromium.
"""

import gzip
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
    ctx = browser.new_context(**{"viewport": {"width": 1280, "height": 900}, **kw})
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


# P2. Apertura e racconto

STORY = ".mapwrap.story"


def test_hero_asks_the_question(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    hero = pg.locator("header.hero.on")
    assert hero.locator("img").get_attribute("src", timeout=5000).endswith("img/1830-hdv.jpg")
    assert hero.locator(".ask").inner_text().endswith("?"), "l'apertura pone la domanda"
    assert hero.locator(".mini").count() == 1, "la mini-carta sta nell'apertura"
    assert "Wikimedia Commons" in hero.locator(".hero-cr").inner_text()
    hero.locator(".hero-ph").click(position={"x": 60, "y": 60})  # fuori dal testo
    pg.wait_for_selector("dialog.lb[open]")
    assert "Hôtel de Ville" in pg.locator(".lbcap").inner_text()
    assert not errors


def test_story_subtitles_follow_the_phases(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    pg.click(".hero-go")
    pg.wait_for_selector(f"{STORY}.big .st-txt .nb")
    assert pg.locator(f"{STORY} .player").is_hidden(), "nel racconto il player lascia il posto ai sottotitoli"
    assert pg.inner_text(".st-ph") == "27 luglio"
    assert pg.inner_text(".st-txt").startswith("1 ")
    pg.keyboard.press("ArrowRight")
    assert pg.inner_text(".st-ph") == "28 luglio"
    assert pg.inner_text(".st-txt").startswith("2 "), "i sottotitoli sono le voci della chiave, in ordine"
    pg.keyboard.press("Space")
    assert pg.locator(".mapwrap.st-paused").count() == 1
    for _ in range(12):
        if pg.locator(".st-end").count():
            break
        pg.keyboard.press("ArrowRight")
    assert "Ho intrapreso un soggetto moderno" in pg.locator(".st-txt").inner_text() or pg.locator(".st-end").count()
    pg.wait_for_selector(".st-end")
    pg.click(".st-acts [data-s=why]")
    pg.wait_for_timeout(900)
    assert pg.locator(STORY).count() == 0 and pg.locator(".mapwrap.big").count() == 0
    top = pg.evaluate(
        "[...document.querySelectorAll('main h3')].find(h => h.textContent === 'Perché finisce così')"
        ".getBoundingClientRect().top"
    )
    assert 0 <= top < 300, "«Perché finisce così» porta al testo"
    assert not errors


def test_story_quote_at_its_phase_and_escape(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/varsavia-1944.html")
    pg.click(".hero-go")
    pg.wait_for_selector(f"{STORY} .st-q")
    assert "Ragazzi di Varsavia" in pg.inner_text(".st-txt"), "la voce «inizio» apre il racconto"
    assert pg.inner_text(".st-ph") == "Prima"
    seen = []
    for _ in range(8):
        pg.keyboard.press("ArrowRight")
        seen.append((pg.inner_text(".st-ph"), pg.inner_text(".st-txt")))
        if "rasa al suolo" in seen[-1][1]:
            break
    assert seen[-1][0] == "1–4 agosto", "l'ordine tedesco compare alla sua fase, dopo le voci della chiave"
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(300)
    assert pg.locator(STORY).count() == 0 and pg.locator(".mapwrap.big").count() == 0
    assert pg.evaluate("document.activeElement.className") == "hero-go"
    t = pg.evaluate("ATLAS.state(document.querySelector('svg[data-map=mvarsavia]')).t")
    assert t == 5, "chiuso il racconto, la tavola torna allo stato finale"
    assert not errors


def test_story_button_under_the_map_and_phone(browser: Any, base: str) -> None:
    pg, errors = page(
        browser,
        f"{base}/episodi/varsavia-1944.html",
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
    )
    # senza animazione: la tavola che precede, disegnandosi, allunga la pagina
    go = "document.querySelector('svg[data-map=dvarsavia]').scrollIntoView({block: 'center', behavior: 'instant'})"
    pg.evaluate(go)
    pg.wait_for_selector("svg[data-map=mvarsavia].ready")
    pg.evaluate(go)
    b = pg.locator(".fig:has(svg[data-map=dvarsavia]) .pstory")
    b.click()
    pg.wait_for_selector(f"{STORY} .st-txt")
    box = pg.locator(f"{STORY}").bounding_box()
    assert box["y"] == 0 and box["height"] == 844, "a schermo intero anche con lo scrollytelling su telefono"
    assert pg.inner_text(".st-ph") == "13–29 agosto"
    pg.click(".st-x")
    assert pg.locator(STORY).count() == 0
    pg2, _ = page(browser, f"{base}/episodi/1789.html")
    assert pg2.locator(".hero-go, .pstory").count() == 0, "il pilot è solo nelle pagine con l'apertura"
    assert not errors


# P3. Navigazione da gioco

CONFRONTO = "main h3:text-is('Confronto') + p a[href='1832-39.html']"


def test_link_preview_with_the_mouse(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    a = pg.locator(CONFRONTO)
    a.scroll_into_view_if_needed()
    a.hover()
    pg.wait_for_selector(".pcard")
    assert "Le insurrezioni dei repubblicani" in pg.inner_text(".pcard")
    pg.mouse.move(5, 600)
    pg.wait_for_timeout(500)
    assert pg.locator(".pcard").count() == 0, "la scheda si chiude quando il mouse va via"
    pg.hover(".pager a")
    pg.wait_for_timeout(600)
    assert pg.locator(".pcard").count() == 0, "precedente e successivo dicono già data e titolo"
    assert not errors


def test_no_link_preview_on_touch(browser: Any, base: str) -> None:
    pg, _ = page(
        browser,
        f"{base}/episodi/1830.html",
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
    )
    a = pg.locator(CONFRONTO)
    a.scroll_into_view_if_needed()
    a.tap()
    pg.wait_for_url("**/1832-39.html")
    assert pg.locator(".pcard").count() == 0


def test_hud_progress_and_sections(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html", viewport={"width": 1440, "height": 900})
    dots = pg.locator(".hud-toc a")
    assert dots.count() == pg.locator("main section.ep > .wrap > h3").count()
    assert pg.eval_on_selector(".hud-bar i", "e => getComputedStyle(e).transform") in (
        "none",
        "matrix(0, 0, 0, 1, 0, 0)",
    )
    pg.locator(".hud-toc a:has(span:text-is('Perché finisce così'))").click()
    pg.wait_for_timeout(1500)
    assert pg.inner_text(".hud-toc a.on span") == "Perché finisce così"
    top = pg.evaluate(
        "[...document.querySelectorAll('main h3')]"
        ".find(h => h.textContent === 'Perché finisce così').getBoundingClientRect().top"
    )
    assert 40 < top < 120, "il titolo arriva sotto la barra in alto"
    assert pg.eval_on_selector(".hud-bar i", "e => new DOMMatrix(getComputedStyle(e).transform).a") > 0.05
    pg2, _ = page(browser, f"{base}/episodi/1830.html")
    assert pg2.locator(".hud-toc").is_hidden(), "l'indice a pallini solo su schermo largo"
    assert not errors


def test_crumbs_and_page_transitions(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    trail = " ".join(pg.text_content(".crumb-trail").replace("›", " › ").split())
    assert trail == "Europa › Parigi › 1830"
    assert pg.eval_on_selector(".top", "e => getComputedStyle(e).viewTransitionName") == "pave-top"
    pg.click(".crumb-map")
    pg.wait_for_url("**/parigi.html#m0")
    pg.wait_for_selector("svg[data-map=m0] g.world .go")
    pg.goto(f"{base}/episodi/napoli-1943.html")
    trail = " ".join(pg.text_content(".crumbs-band .crumb-trail").replace("›", " › ").split())
    assert trail == "Europa › Napoli 1943"
    assert pg.get_attribute(".crumb-map", "href") == "../index.html#citta"
    assert not errors


# P4. Multimedia al posto giusto


def test_pictures_on_the_map_open_the_image(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html", reduced_motion="reduce")
    pg.evaluate("document.querySelector('svg[data-map=m1830]').scrollIntoView({block: 'center'})")
    pg.wait_for_selector("svg[data-map=m1830] g.pin")
    assert pg.locator("svg[data-map=m1830] g.pin").count() == 5
    pin = pg.locator('svg[data-map=m1830] g.pin[data-img="1830-hdv"]')
    assert "Hôtel de Ville" in (pin.get_attribute("aria-label") or "")
    pin.click()
    pg.wait_for_selector("dialog.lb[open]")
    assert "Hôtel de Ville" in pg.inner_text("dialog.lb .lbcap")
    pg.keyboard.press("Escape")
    assert pg.locator("dialog.lb[open]").count() == 0
    assert not errors


def test_story_thumbnails_pause_and_resume(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    pg.click(".hero-go")
    pg.wait_for_selector(f"{STORY}.big .st-txt .nb")
    pg.keyboard.press("ArrowRight")
    assert pg.inner_text(".st-ph") == "28 luglio"
    thumbs = pg.locator(".st-imgs button[data-img]")
    assert thumbs.count() == 3, "le immagini della fase accanto ai sottotitoli"
    thumbs.first.click()
    pg.wait_for_selector("dialog.lb[open]")
    assert pg.locator(".mapwrap.st-paused").count() == 1, "l'immagine ferma il racconto"
    pg.keyboard.press("Escape")
    assert pg.locator("dialog.lb[open]").count() == 0
    assert pg.locator(f"{STORY}.big").count() == 1, "Esc chiude l'immagine, non il racconto"
    assert not errors


def test_trailer_page_runs_without_the_answer(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/trailer.html?ep=e1944&speed=8", viewport={"width": 1280, "height": 720})
    pg.wait_for_selector(".tr-q.on")
    assert "Come può farcela?" in pg.inner_text(".tr-q")
    pg.wait_for_selector(".tr-map.on")
    seen = set()
    while not pg.evaluate("document.body.dataset.done"):
        seen.add(pg.text_content(".tr-cap b") or "")
        pg.wait_for_timeout(100)
    assert seen <= {"", "19 agosto", "20 agosto", "22–24 agosto"}, "le fasi si fermano prima dell'arrivo della 2ª DB"
    assert pg.locator(".tr-end.on .pv-legge").count() == 1
    assert pg.get_attribute(".tr-acts a", "href") == "./episodi/1944.html"
    assert not errors


def test_trailer_in_the_preview_card(browser: Any, base: str) -> None:
    pg, errors = page(browser, f"{base}/index.html", reduced_motion="reduce")
    europe(pg)
    pg.hover(f"{EU} g.go[data-key=parigi] .go-hit")
    pg.wait_for_selector(".pcard .pc-tr")
    assert "1944" in pg.inner_text(".pcard .pc-tr"), "il volume di Parigi offre il trailer del 1944"
    pg.click(".pcard .pc-tr")
    pg.wait_for_selector("dialog.trdlg[open] video")
    assert pg.locator(".pcard").count() == 0
    video = pg.locator("dialog.trdlg video")
    assert (pg.get_attribute("dialog.trdlg source", "src") or "").endswith("video/e1944.mp4")
    assert (video.get_attribute("poster") or "").endswith("video/e1944.jpg")
    assert video.get_attribute("autoplay") is None, "con la riduzione del movimento non parte da solo"
    pg.keyboard.press("Escape")
    pg.wait_for_function("!document.querySelector('dialog.trdlg')")
    assert not errors


# P7. Il sito sul telefono


def test_light_bundle_and_hero_from_the_html(browser: Any, base: str) -> None:
    js = (DIST / "assets" / "pave.js").read_bytes()
    assert b"versionStr" not in js, "OpenSeadragon si carica a richiesta, non sta nel bundle"
    assert (DIST / "assets" / "openseadragon.js").exists()
    assert len(gzip.compress(js)) < 220_000, "il bundle compresso resta sotto i 220 KB"
    html = (DIST / "episodi" / "1830.html").read_text()
    assert 'class="hero-ph"' in html and "../img/1830-hdv-t.jpg" in html, "la miniatura parte con la pagina"
    pg, errors = page(browser, f"{base}/episodi/1830.html")
    pg.wait_for_function("document.querySelector('.hero-ph img').src.endsWith('/img/1830-hdv.jpg')")
    order = pg.evaluate("[...document.querySelector('header.hero').children].map(e => e.className)")
    assert order[:2] == ["hero-ph", "mini"], "la mini-carta sta sopra l'immagine"
    assert not errors
