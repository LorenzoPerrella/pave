"""Screenshot delle tavole e controlli automatici.

    pave shots                       # index.html, tutte le .fig, 1280 e 390 px, chiaro e scuro
    pave shots prova.html --w 1280 --themes light --zoom 7
    pave shots debug.html --w 1400 --themes light   # fondo sopra il Plan IGN attuale
    pave shots --only m1792          # solo le figure che contengono quella tavola
    pave shots --gal e1789 e1848g     # gallerie d'epoca e vista grande

Serve site/ con un server locale che invia una CSP simile a quella di claude.ai, così risorse
esterne non ammesse falliscono come nell'artifact. Scrive le immagini in shots/ e stampa:
errori di console, richieste bloccate, sovrapposizioni tra numeri ed etichette.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

from playwright.sync_api import Browser, Page, sync_playwright

from pave.paths import SHOTS as OUT
from pave.paths import SITE

CSP = (
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; "
    "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'"
)


class Handler(http.server.SimpleHTTPRequestHandler):
    """Server statico con la CSP dell'artifact e senza cache."""

    def end_headers(self) -> None:
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args: Any) -> None:
        pass


@contextmanager
def serve(root: Path, port: int) -> Iterator[str]:
    """Serve root su 127.0.0.1:port finché il blocco è aperto; restituisce l'URL di base."""
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Handler, directory=str(root)))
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


def collect_logs(pg: Page) -> list[str]:
    """Errori e avvisi di console e richieste fallite della pagina, raccolti in una lista che si riempie."""
    logs: list[str] = []
    pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("requestfailed", lambda r: logs.append(f"richiesta fallita: {r.url}"))
    return logs


FIG_SVG = "document.querySelectorAll('.fig')[{i}].querySelector('svg[data-map]')"


def shoot_galleries(pg: Page, stem: str, tag: str, sections: list[str]) -> list[str]:
    """Screenshot delle gallerie (tutte o quelle indicate) e della vista grande; immagini non caricate."""
    issues: list[str] = []
    gals = pg.locator(".gal")
    for i in range(gals.count()):
        g = gals.nth(i)
        sec = g.get_attribute("data-gal")
        if sections and sec not in sections:
            continue
        g.scroll_into_view_if_needed()
        pg.wait_for_timeout(400)
        g.screenshot(path=str(OUT / f"{stem}-gal-{sec}-{tag}.png"))
        bad = pg.evaluate(
            "g => [...g.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).map(i => i.src)",
            g.element_handle(),
        )
        issues += [f"[{tag}] immagine non caricata: {u}" for u in bad]
    if gals.count():
        gals.first.locator("button.gimg").first.click()
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / f"{stem}-lightbox-{tag}.png"))
        pg.keyboard.press("Escape")
    return issues


def shoot_figures(pg: Page, stem: str, tag: str, a: argparse.Namespace, check: bool) -> list[str]:
    """Screenshot di ogni .fig, con zoom su un elemento (--zoom) o su una bbox (--view)."""
    issues: list[str] = []
    figs = pg.locator(".fig")
    for i in range(figs.count()):
        f = figs.nth(i)
        has_map = f.locator("svg[data-map]").count() > 0
        mid = f.locator("svg[data-map]").first.get_attribute("data-map") if has_map else f"fig{i}"
        if a.only and a.only != mid:
            continue
        f.scroll_into_view_if_needed()
        f.screenshot(path=str(OUT / f"{stem}-{mid}-{tag}.png"))
        svg = FIG_SVG.format(i=i)
        if a.zoom is not None and has_map:
            pg.evaluate(f"ATLAS.focusItem({svg}, {a.zoom})")
            pg.wait_for_timeout(900)
            f.screenshot(path=str(OUT / f"{stem}-{mid}-{tag}-z{a.zoom}.png"))
            if check:
                issues += pg.evaluate(OVERLAP_JS)
            pg.evaluate(f"ATLAS.zoom({svg}, [-1e9,-1e9,1e12,1e12])")
        if a.view and has_map:
            west, south, east, north = (float(x) for x in a.view.split(","))
            pg.evaluate(
                f"(() => {{const s={svg},A=s._A;const p=A.P([{west},{north}]),q=A.P([{east},{south}]);"
                "ATLAS.zoom(s,[p[0],p[1],q[0]-p[0],q[1]-p[1]])})()"
            )
            pg.wait_for_timeout(300)
            f.screenshot(path=str(OUT / f"{stem}-{mid}-{tag}-view.png"))
    if check:
        issues += pg.evaluate(OVERLAP_JS)
    return issues


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave shots")
    ap.add_argument("page", nargs="?", default="index.html")
    ap.add_argument("--w", type=int, nargs="*", default=[1280, 390])
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--only", default=None, help="solo le figure che contengono questa tavola")
    ap.add_argument("--full", action="store_true", help="screenshot dell'intera pagina")
    ap.add_argument("--zoom", type=int, default=None, help="dopo la vista intera, zoom sull'elemento n di ogni tavola")
    ap.add_argument("--view", default=None, help="zoom su una bbox lon/lat: ovest,sud,est,nord")
    ap.add_argument(
        "--gal",
        nargs="*",
        default=None,
        help="screenshot delle gallerie (tutte, o le sezioni indicate) e della vista grande",
    )
    ap.add_argument("--port", type=int, default=8765)
    a = ap.parse_args(argv)
    OUT.mkdir(exist_ok=True)
    stem = Path(a.page).stem
    issues: list[str] = []
    with serve(SITE, a.port) as base, sync_playwright() as p:
        b = launch(p)
        for w in a.w:
            for th in a.themes:
                tag = f"{w}-{th}"
                pg = b.new_page(
                    viewport={"width": w, "height": 900}, device_scale_factor=2 if w < 800 else 1, color_scheme=th
                )
                logs = collect_logs(pg)
                pg.goto(f"{base}/{a.page}", wait_until="networkidle")
                pg.evaluate(f"document.documentElement.dataset.theme='{th}'")
                pg.evaluate("self.ATLAS && ATLAS.drawAll()")
                pg.wait_for_timeout(800)
                if a.full:
                    pg.screenshot(path=str(OUT / f"{stem}-{tag}-full.png"), full_page=True)
                if a.gal is not None:
                    issues += shoot_galleries(pg, stem, tag, a.gal)
                else:
                    issues += shoot_figures(pg, stem, tag, a, check=w >= 800 and th == a.themes[0])
                issues += [f"[{w}/{th}] {line}" for line in logs]
                pg.close()
        b.close()
    print("\n".join(sorted(set(issues))) or "nessun problema rilevato")
    print("screenshot in", OUT)


if __name__ == "__main__":
    main()
