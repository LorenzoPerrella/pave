"""Screenshot delle pagine e controlli automatici, sulla build (dist/).

    npm run build && uv run pave shots       # tutte le pagine, 1280 e 390 px, chiaro e scuro, in HTTP
    pave shots --file                         # stesse pagine aperte da file:// (doppio clic)
    pave shots episodi/1792.html --w 1280 --themes light
    pave shots prova.html?m=m1792 --zoom 7    # una tavola, poi zoom sull'elemento 7
    pave shots prova.html?m=mwien --items --plan  # zoom su ogni numero, sopra la pianta; foglio items-…
    pave shots prova.html?m=d1792 --phases    # uno screenshot per fase dell'animazione
    pave shots prova.html?m=d1792 --video     # video del player in shots/video/
    pave shots --only m1792                   # solo le figure con quella tavola
    pave shots --gal e1789 e1848g             # gallerie d'epoca e vista grande
    pave shots --compare                      # confronto in pixel con shots/ref/

Nomi dei file in shots/: fig-<tavola>-<larghezza>-<tema>.png, gal-<sezione>-…, lightbox-…,
page-<pagina>-…-full.png. Stampa errori di console, richieste fallite, risorse esterne diverse da
Google Fonts, immagini non caricate e sovrapposizioni tra numeri ed etichette.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import sys
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from PIL import Image, ImageChops, ImageDraw
from playwright.sync_api import Browser, Page, sync_playwright

from pave.paths import DIST
from pave.paths import SHOTS as OUT

REF = OUT / "ref"
DIFF = OUT / "diff"
FONT_HOSTS = {"fonts.googleapis.com", "fonts.gstatic.com"}


class Handler(http.server.SimpleHTTPRequestHandler):
    """Server statico senza cache e senza log."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args: Any) -> None:
        pass


class Server(http.server.ThreadingHTTPServer):
    """Tace quando il browser chiude la connessione a metà (un video lasciato prima della fine)."""

    def handle_error(self, request: Any, client_address: Any) -> None:
        if not isinstance(sys.exc_info()[1], ConnectionError):
            super().handle_error(request, client_address)


@contextmanager
def serve(root: Path, port: int) -> Iterator[str]:
    """Serve root su 127.0.0.1:port finché il blocco è aperto; restituisce l'URL di base."""
    srv = Server(("127.0.0.1", port), functools.partial(Handler, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        srv.shutdown()


def chromium_path() -> str | None:
    """Chromium headless già in cache di Playwright, se c'è (evita un download)."""
    base = Path.home() / "Library/Caches/ms-playwright"
    found = sorted(base.glob("chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell"), reverse=True)
    return str(found[0]) if found else None


def launch(p: Any) -> Browser:
    exe = chromium_path()
    browser: Browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
    return browser


OVERLAP_JS = r"""
() => {
  const out = [];
  for (const svg of document.querySelectorAll('svg.map[data-map]')) {
    const items = [];
    svg.querySelectorAll('g.bdg').forEach(g => items.push({k: 'n' + g.dataset.n, r: g.getBoundingClientRect()}));
    svg.querySelectorAll('g.ov > text.h').forEach(t => items.push({k: t.textContent, r: t.getBoundingClientRect()}));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i].r, b = items[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox <= 2 || oy <= 2) continue;
      const where = svg.dataset.map + (svg.classList.contains('zoomed') ? ' (zoom)' : '');
      out.push(`${where}: «${items[i].k}» × «${items[j].k}» (${Math.round(ox)}×${Math.round(oy)} px)`);
    }
  }
  return out;
}
"""

# Le tavole si disegnano quando si avvicinano alla vista: qui si forzano tutte e si aspetta che siano pronte.
READY_JS = """async () => {
  await window.ATLAS.drawAll();
  await document.fonts.ready;
  return [...document.querySelectorAll('svg[data-map]')]
    .filter(s => !s.classList.contains('ready')).map(s => s.dataset.map);
}"""


def collect_logs(pg: Page, base: str) -> list[str]:
    """Errori e avvisi di console, richieste fallite e risorse esterne, in una lista che si riempie."""
    logs: list[str] = []
    local = urlparse(base).netloc

    def on_request(url: str) -> None:
        u = urlparse(url)
        if u.scheme in ("http", "https") and u.netloc != local and u.netloc not in FONT_HOSTS:
            logs.append(f"risorsa esterna: {url}")

    pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("requestfailed", lambda r: logs.append(f"richiesta fallita: {r.url}"))
    pg.on("request", lambda r: on_request(r.url))
    return logs


FIG_SVG = "document.querySelectorAll('.fig')[{i}].querySelector('svg[data-map]')"


def shoot_galleries(pg: Page, tag: str, sections: list[str]) -> list[str]:
    """Screenshot delle gallerie (tutte o quelle indicate) e della vista grande; immagini non caricate."""
    issues: list[str] = []
    gals = pg.locator(".gal")
    shot = False
    for i in range(gals.count()):
        g = gals.nth(i)
        sec = g.get_attribute("data-gal")
        if sections and sec not in sections:
            continue
        g.scroll_into_view_if_needed()
        pg.wait_for_timeout(400)
        g.screenshot(path=str(OUT / f"gal-{sec}-{tag}.png"))
        bad = pg.evaluate(
            "g => [...g.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).map(i => i.src)",
            g.element_handle(),
        )
        issues += [f"[{tag}] immagine non caricata: {u}" for u in bad]
        if not shot and sec == "e1789":
            g.locator("button.gimg").first.click()
            pg.wait_for_timeout(700)
            pg.screenshot(path=str(OUT / f"lightbox-{tag}.png"))
            pg.keyboard.press("Escape")
            shot = True
    return issues


def shoot_figures(pg: Page, tag: str, a: argparse.Namespace, check: bool) -> list[str]:
    """Screenshot di ogni .fig, con zoom su un elemento (--zoom) o su una bbox (--view)."""
    issues: list[str] = []
    figs = pg.locator(".fig")
    for i in range(figs.count()):
        f = figs.nth(i)
        has_map = f.locator("svg[data-map]").count() > 0
        if has_map:
            mid = f.locator("svg[data-map]").first.get_attribute("data-map") or f"fig{i}"
        else:
            mid = "tact" if f.locator("svg[data-diagram]").count() else f"fig{i}"
        if a.only and a.only != mid:
            continue
        f.scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        f.screenshot(path=str(OUT / f"fig-{mid}-{tag}.png"))
        svg = FIG_SVG.format(i=i)
        if a.zoom is not None and has_map:
            pg.evaluate(f"ATLAS.focusItem({svg}, {a.zoom})")
            pg.wait_for_timeout(900)
            if a.plan:
                pg.wait_for_load_state("networkidle")
            f.screenshot(path=str(OUT / f"fig-{mid}-{tag}-z{a.zoom}.png"))
            if check:
                issues += pg.evaluate(OVERLAP_JS)
            pg.evaluate(f"ATLAS.zoom({svg}, [-1e9,-1e9,1e12,1e12])")
        if a.view and has_map:
            west, south, east, north = (float(x) for x in a.view.split(","))
            pg.evaluate(
                f"(() => {{const s={svg},A=ATLAS.state(s);const p=A.P([{west},{north}]),q=A.P([{east},{south}]);"
                "ATLAS.zoom(s,[p[0],p[1],q[0]-p[0],q[1]-p[1]])})()"
            )
            pg.wait_for_timeout(300)
            if a.plan:
                pg.wait_for_load_state("networkidle")
            f.screenshot(path=str(OUT / f"fig-{mid}-{tag}-view.png"))
        if a.items and has_map:
            items_sheet(pg, f, svg, mid, tag, a.plan)
        if a.phases and has_map:
            n = pg.evaluate(f"ATLAS.phases({svg}).length")
            for j in range(n if n > 1 else 0):
                # a metà della fase: le frecce si stanno disegnando; poi la camera finisce il suo passaggio
                pg.evaluate(f"ATLAS.anim({svg}, {j} + {a.phases_at})")
                pg.wait_for_timeout(1300)
                f.screenshot(path=str(OUT / f"fig-{mid}-{tag}-p{j}.png"))
            if n > 1:
                pg.evaluate(f"ATLAS.anim({svg}, {n})")
                pg.wait_for_timeout(1300)
        if a.video and has_map and pg.evaluate(f"ATLAS.phases({svg}).length") > 1:
            n = pg.evaluate(f"ATLAS.phases({svg}).length")
            f.scroll_into_view_if_needed()
            f.locator(".player button[data-a=play]").click()
            pg.wait_for_timeout(int(n * 2600 + 2500))
    if check:
        issues += pg.evaluate(OVERLAP_JS)
    return issues


def items_sheet(pg: Page, f: Any, svg: str, mid: str, tag: str, plan: bool) -> None:
    """Uno screenshot ingrandito per ogni numero della chiave (fig-…-iN.png) e un foglio che li mette insieme
    (items-<tavola>-<tag>.jpg): il controllo elemento per elemento, meglio se sopra la pianta d'epoca."""
    ns: list[int] = pg.evaluate(
        f"[...new Set(ATLAS.state({svg}).items.map(g => g.i.n).filter(n => n != null))].sort((x, y) => x - y)"
    )
    shots: list[tuple[int, Path]] = []
    for n in ns:
        pg.evaluate(f"ATLAS.focusItem({svg}, {n})")
        pg.wait_for_timeout(900)
        if plan:
            pg.wait_for_load_state("networkidle")
        path = OUT / f"fig-{mid}-{tag}-i{n}.png"
        f.locator("svg[data-map]").first.screenshot(path=str(path))
        shots.append((n, path))
    pg.evaluate(f"ATLAS.zoom({svg}, [-1e9,-1e9,1e12,1e12])")
    if not shots:
        return
    cw, cols = 560, 3
    cells = []
    for n, path in shots:
        with Image.open(path) as im0:
            im = im0.convert("RGB")
        im = im.resize((cw, round(im.height * cw / im.width)))
        ImageDraw.Draw(im).text((6, 4), str(n), fill=(0, 0, 0))
        cells.append(im)
    ch = max(c.height for c in cells)
    rows = (len(cells) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (cw + 6), rows * (ch + 6)), "white")
    for k, c in enumerate(cells):
        sheet.paste(c, ((k % cols) * (cw + 6), (k // cols) * (ch + 6)))
    sheet.save(OUT / f"items-{mid}-{tag}.jpg", quality=85)


TOP_PAGES = (
    "index.html",
    "parigi.html",
    "percorso.html",
    "idee.html",
    "numeri.html",
    "epilogo.html",
    "fonti.html",
    "metodo.html",
    "verifica.html",
)


def pages(arg: str | None) -> list[str]:
    """Le pagine da fotografare: quella indicata, o tutte le pagine generali e tutti gli episodi."""
    if arg:
        return [arg]
    top = [n for n in TOP_PAGES if (DIST / n).exists()]
    return [*top, *sorted(f"episodi/{p.name}" for p in (DIST / "episodi").glob("*.html"))]


def compare(names: list[str], tol: int = 24) -> list[str]:
    """Confronto in pixel con shots/ref/: quota di pixel che differiscono di più di tol su un canale."""
    DIFF.mkdir(exist_ok=True)
    rows: list[tuple[float, str]] = []
    for n in names:
        ref = REF / n
        if not ref.exists():
            continue
        with Image.open(OUT / n) as a0, Image.open(ref) as b0:
            a, b = a0.convert("RGB"), b0.convert("RGB")
            if a.size != b.size:
                rows.append((100.0, f"{n}: dimensioni diverse {b.size} → {a.size}"))
                continue
            d = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > tol else 0)
            hist = d.histogram()
            share = 100 * hist[255] / (a.width * a.height)
            if share > 0:
                d.save(DIFF / n)
            rows.append((share, f"{n}: {share:.3f}% di pixel diversi"))
    rows.sort(reverse=True)
    return [r for _, r in rows]


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave shots")
    ap.add_argument("page", nargs="?", default=None, help="pagina di dist/ (predefinito: pagine principali ed episodi)")
    ap.add_argument("--w", type=int, nargs="*", default=[1280, 390])
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--only", default=None, help="solo le figure che contengono questa tavola")
    ap.add_argument("--full", action="store_true", help="screenshot dell'intera pagina")
    ap.add_argument("--zoom", type=int, default=None, help="dopo la vista intera, zoom sull'elemento n di ogni tavola")
    ap.add_argument("--view", default=None, help="zoom su una bbox lon/lat: ovest,sud,est,nord")
    ap.add_argument("--gal", nargs="*", default=None, help="gallerie (tutte, o le sezioni indicate) e vista grande")
    ap.add_argument("--file", action="store_true", help="apre le pagine da file:// invece che in HTTP")
    ap.add_argument("--compare", action="store_true", help="confronto in pixel con shots/ref/")
    ap.add_argument("--plan", action="store_true", help="con la pianta d'epoca accesa (file con suffisso -plan)")
    ap.add_argument("--items", action="store_true", help="zoom su ogni numero della chiave (-iN) e foglio items-…")
    ap.add_argument("--phases", action="store_true", help="uno screenshot per fase (file -pN)")
    ap.add_argument("--phases-at", type=float, default=0.6, help="punto della fase per --phases (0–0,999)")
    ap.add_argument("--video", action="store_true", help="registra in shots/video/ il player di ogni tavola")
    ap.add_argument("--port", type=int, default=8765)
    a = ap.parse_args(argv)
    if not (DIST / "index.html").exists():
        raise SystemExit("manca dist/: prima npm run build")
    OUT.mkdir(exist_ok=True)
    before = {p.name: p.stat().st_mtime for p in OUT.glob("*.png")}
    issues: list[str] = []
    with serve(DIST, a.port) as http_base, sync_playwright() as p:
        base = DIST.as_uri() if a.file else http_base
        b = launch(p)
        for w in a.w:
            for th in a.themes:
                tag = f"{w}-{th}" + ("-plan" if a.plan else "")
                for page in pages(a.page):
                    pg = b.new_page(
                        viewport={"width": w, "height": 900},
                        device_scale_factor=2 if w < 800 else 1,
                        color_scheme=th,
                        record_video_dir=str(OUT / "video") if a.video else None,
                        record_video_size={"width": w, "height": 900} if a.video else None,
                    )
                    logs = collect_logs(pg, base)
                    pg.add_init_script(f"try{{localStorage.setItem('pave-plan','{int(a.plan)}')}}catch(e){{}}")
                    pg.add_init_script("window.PAVE_STATIC = true")
                    pg.goto(f"{base}/{page}", wait_until="load")
                    pg.evaluate(f"document.documentElement.dataset.theme='{th}'")
                    if not a.full:  # la barra fissa in alto coprirebbe la cima delle figure
                        pg.add_style_tag(
                            content=".top,.fig.scrolly>div:first-child{position:static!important}"
                            ".fig.scrolly .mapwrap{position:relative!important}"
                        )
                    missing = pg.evaluate(READY_JS)
                    issues += [f"[{w}/{th}] {page}: tavola non disegnata: {m}" for m in missing]
                    pg.wait_for_timeout(300)
                    if a.plan:  # i tasselli arrivano dopo il disegno
                        pg.wait_for_load_state("networkidle")
                    stem = Path(page.split("?")[0]).stem
                    if a.full:
                        pg.screenshot(path=str(OUT / f"page-{stem}-{tag}-full.png"), full_page=True)
                    if a.gal is not None:
                        issues += shoot_galleries(pg, tag, a.gal)
                    else:
                        issues += shoot_figures(pg, tag, a, check=w >= 800 and th == a.themes[0])
                    issues += [f"[{w}/{th}] {page}: {line}" for line in logs]
                    video = pg.video
                    pg.close()
                    if video:  # il file ha un nome casuale: lo si rinomina come gli screenshot
                        name = stem + (f"-{page.split('m=')[1].split('&')[0]}" if "m=" in page else "")
                        Path(video.path()).replace(OUT / "video" / f"{name}-{tag}.webm")
        b.close()
    print("\n".join(sorted(set(issues))) or "nessun problema rilevato")
    print("screenshot in", OUT)
    if a.compare:
        new = sorted(p.name for p in OUT.glob("*.png") if before.get(p.name) != p.stat().st_mtime)
        print("\n".join(compare(new)) or "nessun riferimento confrontabile")
        print("differenze in", DIFF)


if __name__ == "__main__":
    main()
