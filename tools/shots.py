# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright>=1.40"]
# ///
"""Screenshot delle tavole e controlli automatici.

    uv run tools/shots.py                       # index.html, tutte le .fig, 1280 e 390 px, chiaro e scuro
    uv run tools/shots.py prova-stili.html --w 1280 --themes light
    uv run tools/shots.py --only m1792          # solo le figure che contengono quella tavola

Serve site/ con un server locale che invia una CSP simile a quella di claude.ai, così risorse
esterne non ammesse falliscono come nell'artifact. Scrive le immagini in shots/ e stampa:
errori di console, richieste bloccate, sovrapposizioni tra numeri ed etichette.
"""
import argparse
import functools
import http.server
import json
import os
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
OUT = ROOT / "shots"
CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; "
       "img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'")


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
    svg.querySelectorAll(':scope > text.h').forEach(t => items.push({k: t.textContent, r: t.getBoundingClientRect()}));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i].r, b = items[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) out.push(`${svg.dataset.map}/${svg.dataset.style || 'a'}: «${items[i].k}» × «${items[j].k}» (${Math.round(ox)}×${Math.round(oy)} px)`);
    }
  }
  return out;
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("page", nargs="?", default="index.html")
    ap.add_argument("--w", type=int, nargs="*", default=[1280, 390])
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--only", default=None)
    ap.add_argument("--full", action="store_true", help="screenshot dell'intera pagina")
    ap.add_argument("--port", type=int, default=8765)
    a = ap.parse_args()
    OUT.mkdir(exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(H, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    issues = []
    with sync_playwright() as p:
        exe = chromium_path()
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for w in a.w:
            for th in a.themes:
                pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2 if w < 800 else 1,
                                color_scheme=th)
                logs = []
                pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
                pg.on("requestfailed", lambda r: logs.append(f"richiesta fallita: {r.url}"))
                pg.goto(f"http://127.0.0.1:{a.port}/{a.page}", wait_until="networkidle")
                pg.evaluate(f"document.documentElement.dataset.theme='{th}'")
                pg.evaluate("self.ATLAS && ATLAS.drawAll()")
                pg.wait_for_timeout(800)
                stem = Path(a.page).stem
                if a.full:
                    pg.screenshot(path=str(OUT / f"{stem}-{w}-{th}-full.png"), full_page=True)
                figs = pg.locator(".fig")
                for i in range(figs.count()):
                    f = figs.nth(i)
                    mid = f.locator("svg[data-map]").first.get_attribute("data-map") if f.locator("svg[data-map]").count() else f"fig{i}"
                    sty = f.locator("svg[data-map]").first.get_attribute("data-style") if f.locator("svg[data-map]").count() else None
                    if a.only and a.only != mid:
                        continue
                    name = f"{stem}-{mid}{'-' + sty if sty else ''}-{w}-{th}.png"
                    f.scroll_into_view_if_needed()
                    f.screenshot(path=str(OUT / name))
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
