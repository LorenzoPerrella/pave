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

import argparse
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

from pave.paths import SHOTS as OUT
from pave.paths import SITE

CSP = (
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; "
    "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'"
)


class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


def chromium_path():
    base = Path.home() / "Library/Caches/ms-playwright"
    for p in sorted(base.glob("chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell"), reverse=True):
        return str(p)
    return None


OVERLAP_JS = r"""
() => {
  const out = [];
  for (const svg of document.querySelectorAll('svg.map[data-map]')) {
    const items = [];
    svg.querySelectorAll('g.bdg').forEach(g => items.push({k: 'n' + g.dataset.n, r: g.getBoundingClientRect()}));
    svg.querySelectorAll('g.ov > text.h').forEach(t => items.push({k: t.textContent, r: t.getBoundingClientRect()}));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i].r, b = items[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) out.push(`${svg.dataset.map}${svg.classList.contains('zoomed') ? ' (zoom)' : ''}: «${items[i].k}» × «${items[j].k}» (${Math.round(ox)}×${Math.round(oy)} px)`);
    }
  }
  return out;
}
"""


def main(argv=None):
    ap = argparse.ArgumentParser(prog="pave shots")
    ap.add_argument("page", nargs="?", default="index.html")
    ap.add_argument("--w", type=int, nargs="*", default=[1280, 390])
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--only", default=None)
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
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(H, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    issues = []
    with sync_playwright() as p:
        exe = chromium_path()
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for w in a.w:
            for th in a.themes:
                pg = b.new_page(
                    viewport={"width": w, "height": 900}, device_scale_factor=2 if w < 800 else 1, color_scheme=th
                )
                logs = []
                pg.on(
                    "console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None
                )
                pg.on("requestfailed", lambda r: logs.append(f"richiesta fallita: {r.url}"))
                pg.goto(f"http://127.0.0.1:{a.port}/{a.page}", wait_until="networkidle")
                pg.evaluate(f"document.documentElement.dataset.theme='{th}'")
                pg.evaluate("self.ATLAS && ATLAS.drawAll()")
                pg.wait_for_timeout(800)
                stem = Path(a.page).stem
                if a.full:
                    pg.screenshot(path=str(OUT / f"{stem}-{w}-{th}-full.png"), full_page=True)
                if a.gal is not None:
                    gals = pg.locator(".gal")
                    for i in range(gals.count()):
                        g = gals.nth(i)
                        sec = g.get_attribute("data-gal")
                        if a.gal and sec not in a.gal:
                            continue
                        g.scroll_into_view_if_needed()
                        pg.wait_for_timeout(400)
                        g.screenshot(path=str(OUT / f"{stem}-gal-{sec}-{w}-{th}.png"))
                        bad = pg.evaluate(
                            "g => [...g.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).map(i => i.src)",
                            g.element_handle(),
                        )
                        issues += [f"[{w}/{th}] immagine non caricata: {u}" for u in bad]
                    if gals.count():
                        gals.first.locator("button.gimg").first.click()
                        pg.wait_for_timeout(700)
                        pg.screenshot(path=str(OUT / f"{stem}-lightbox-{w}-{th}.png"))
                        pg.keyboard.press("Escape")
                    for l in logs:
                        issues.append(f"[{w}/{th}] {l}")
                    pg.close()
                    continue
                figs = pg.locator(".fig")
                for i in range(figs.count()):
                    f = figs.nth(i)
                    mid = (
                        f.locator("svg[data-map]").first.get_attribute("data-map")
                        if f.locator("svg[data-map]").count()
                        else f"fig{i}"
                    )
                    if a.only and a.only != mid:
                        continue
                    f.scroll_into_view_if_needed()
                    f.screenshot(path=str(OUT / f"{stem}-{mid}-{w}-{th}.png"))
                    if a.zoom is not None and f.locator("svg[data-map]").count():
                        pg.evaluate(
                            f"ATLAS.focusItem(document.querySelectorAll('.fig')[{i}].querySelector('svg[data-map]'), {a.zoom})"
                        )
                        pg.wait_for_timeout(900)
                        f.screenshot(path=str(OUT / f"{stem}-{mid}-{w}-{th}-z{a.zoom}.png"))
                        if w >= 800 and th == a.themes[0]:
                            issues += pg.evaluate(OVERLAP_JS)
                        pg.evaluate(
                            f"ATLAS.zoom(document.querySelectorAll('.fig')[{i}].querySelector('svg[data-map]'), [-1e9,-1e9,1e12,1e12])"
                        )
                    if a.view and f.locator("svg[data-map]").count():
                        w_, s_, e_, n_ = [float(x) for x in a.view.split(",")]
                        pg.evaluate(f"""(() => {{const s=document.querySelectorAll('.fig')[{i}].querySelector('svg[data-map]'),A=s._A;
                          const p=A.P([{w_},{n_}]),q=A.P([{e_},{s_}]);ATLAS.zoom(s,[p[0],p[1],q[0]-p[0],q[1]-p[1]])}})()""")
                        pg.wait_for_timeout(300)
                        f.screenshot(path=str(OUT / f"{stem}-{mid}-{w}-{th}-view.png"))
                if w >= 800 and th == a.themes[0]:
                    issues += pg.evaluate(OVERLAP_JS)
                for l in logs:
                    issues.append(f"[{w}/{th}] {l}")
                pg.close()
        b.close()
    srv.shutdown()
    print("\n".join(sorted(set(issues))) or "nessun problema rilevato")
    print("screenshot in", OUT)


if __name__ == "__main__":
    main()
