"""Video dei trailer (pilot P4), sulla build (dist/), senza ffmpeg.

    npm run build && uv run pave video trailer e1944

Apre `trailer.html?ep=ID&rec=1` a 1280×720 e raccoglie i fotogrammi dallo screencast di Chromium (JPEG, con
l'ora di ciascuno). Poi, in una seconda pagina, li rimette su un canvas al loro tempo, a fotogrammi costanti,
e li codifica con MediaRecorder in H.264: una sola codifica, dai fotogrammi quasi senza perdita. MediaRecorder
scrive un MP4 frammentato senza durata: `mp4.defragment` lo riscrive normale (iPhone, QuickTime, WhatsApp).
Scrive `web/public/video/ID.mp4` e la locandina `ID.jpg` (la scena della domanda). La riproduzione è in tempo
reale: dura quanto il trailer.
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
from dataclasses import dataclass, field
from typing import Any

from playwright.async_api import Page, Request, Route, async_playwright

from pave.paths import DIST, VIDEO, WEB
from pave.qa.mp4 import defragment
from pave.qa.shots import chromium_path, serve

W, H = 1280, 720
MIME = "video/mp4;codecs=avc1.42E01F"  # H.264 Constrained Baseline 3.1: il più compatibile
POSTER_AT = 4.0  # secondi: la scena della domanda è già tutta in vista
TRAILERS = WEB / "src" / "data" / "trailers.json"


@dataclass
class Frames:
    """Fotogrammi dello screencast: ora (ms dall'epoca) e JPEG."""

    t: list[float] = field(default_factory=list)
    jpg: list[bytes] = field(default_factory=list)


async def capture(page: Page, url: str) -> tuple[Frames, float, float]:
    """Registra il trailer: fotogrammi, inizio e fine (ms dall'epoca, dall'orologio della pagina)."""
    await page.goto(url)
    await page.wait_for_selector("body[data-ready]", timeout=60_000)
    cdp = await page.context.new_cdp_session(page)
    fr = Frames()

    async def on_frame(ev: dict[str, Any]) -> None:
        fr.t.append(float(ev["metadata"]["timestamp"]) * 1000)
        fr.jpg.append(base64.b64decode(ev["data"]))
        await cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})

    cdp.on("Page.screencastFrame", on_frame)
    await cdp.send(
        "Page.startScreencast", {"format": "jpeg", "quality": 92, "maxWidth": W, "maxHeight": H, "everyNthFrame": 1}
    )
    await page.wait_for_timeout(500)
    await page.evaluate("window.PAVE_TRAILER()")
    await page.wait_for_selector("body[data-done]", timeout=180_000)
    await page.wait_for_timeout(300)
    await cdp.send("Page.stopScreencast")
    t0 = float(await page.evaluate("Number(document.body.dataset.t0)"))
    t1 = float(await page.evaluate("Number(document.body.dataset.t1)"))
    return fr, t0, t1


ENCODE_JS = """
async ([times, dur, fps, mime, kbps, w, h]) => {
  const cv = Object.assign(document.createElement('canvas'), {width: w, height: h});
  document.body.append(cv);
  const g = cv.getContext('2d');
  const st = cv.captureStream(0);
  const tr = st.getVideoTracks()[0];
  const rec = new MediaRecorder(st, {mimeType: mime, videoBitsPerSecond: kbps * 1000});
  const parts = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const stopped = new Promise((r) => (rec.onstop = r));
  const cache = new Map();
  const bitmap = (i) => {
    if (!cache.has(i)) cache.set(i, fetch(`/__frames/${i}.jpg`).then((r) => r.blob()).then(createImageBitmap));
    return cache.get(i);
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let i = 0;
  for (let k = 0; k < 24; k++) bitmap(k);
  let cur = await bitmap(0);
  g.drawImage(cur, 0, 0);
  rec.start(1000);
  const t0 = performance.now();
  for (let k = 0; ; k++) {
    const at = (k * 1000) / fps;
    if (at > dur) break;
    let j = i;
    while (j + 1 < times.length && times[j + 1] <= at) j++;
    if (j !== i) {
      cur = await bitmap(j);
      for (let q = i; q < j; q++) cache.delete(q);
      i = j;
      for (let q = i + 1; q < Math.min(times.length, i + 24); q++) bitmap(q);
    }
    g.drawImage(cur, 0, 0);
    tr.requestFrame();
    const wait = t0 + ((k + 1) * 1000) / fps - performance.now();
    if (wait > 0) await sleep(wait);
  }
  rec.stop();
  await stopped;
  const blob = new Blob(parts, {type: mime});
  await fetch('/__out', {method: 'POST', body: blob});
  return blob.size;
}
"""


async def encode(page: Page, base: str, fr: Frames, times: list[float], dur: float, fps: int, kbps: int) -> bytes:
    """Rimette i fotogrammi al loro tempo su un canvas e li codifica: restituisce l'MP4."""
    out: list[bytes] = []

    async def frames(route: Route, req: Request) -> None:
        i = int(req.url.rsplit("/", 1)[1].split(".")[0])
        await route.fulfill(status=200, body=fr.jpg[i], content_type="image/jpeg")

    async def blank(route: Route, req: Request) -> None:
        await route.fulfill(status=200, body="<!DOCTYPE html><body style='margin:0'>", content_type="text/html")

    async def sink(route: Route, req: Request) -> None:
        out.append(req.post_data_buffer or b"")
        await route.fulfill(status=204, body="")

    await page.route(f"{base}/__frames/*", frames)
    await page.route(f"{base}/__enc.html", blank)
    await page.route(f"{base}/__out", sink)
    await page.goto(f"{base}/__enc.html")
    if not await page.evaluate(f"MediaRecorder.isTypeSupported({json.dumps(MIME)})"):
        raise SystemExit(f"questo Chromium non registra {MIME}")
    await page.evaluate(ENCODE_JS, [times, dur, fps, MIME, kbps, W, H])
    if not out or not out[0]:
        raise SystemExit("nessun video dalla codifica")
    return out[0]


async def trailer(ep: str, port: int, fps: int, kbps: int) -> None:
    if not (DIST / "trailer.html").exists():
        raise SystemExit("manca dist/trailer.html: prima npm run build")
    VIDEO.mkdir(parents=True, exist_ok=True)
    with serve(DIST, port) as base:
        async with async_playwright() as p:
            exe = chromium_path()
            browser = await (p.chromium.launch(executable_path=exe) if exe else p.chromium.launch())
            ctx = await browser.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
            fr, t0, t1 = await capture(await ctx.new_page(), f"{base}/trailer.html?ep={ep}&rec=1")
            # il fotogramma in vista all'inizio è l'ultimo arrivato prima di t0; i tempi partono da lì
            first = max([k for k, t in enumerate(fr.t) if t <= t0] or [0])
            keep = range(first, len(fr.t))
            sub = Frames([max(0.0, fr.t[k] - t0) for k in keep], [fr.jpg[k] for k in keep])
            sub.t[0] = 0.0
            dur = t1 - t0
            print(f"{ep}: {len(sub.t)} fotogrammi in {dur / 1000:.1f} s; codifica in tempo reale…")
            mp4 = await encode(await ctx.new_page(), base, sub, sub.t, dur, fps, kbps)
            await browser.close()
    poster = max([k for k, t in enumerate(sub.t) if t <= POSTER_AT * 1000] or [0])
    mp4 = defragment(mp4)  # MediaRecorder scrive frammenti senza durata
    (VIDEO / f"{ep}.mp4").write_bytes(mp4)
    (VIDEO / f"{ep}.jpg").write_bytes(sub.jpg[poster])
    print(f"web/public/video/{ep}.mp4 ({len(mp4) / 1e6:.1f} MB), {ep}.jpg")


def main(argv: list[str] | None = None) -> None:
    ap = argparse.ArgumentParser(prog="pave video", description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("kind", choices=["trailer"])
    ap.add_argument("ids", nargs="*", help="episodi (predefiniti: tutti quelli di trailers.json)")
    ap.add_argument("--port", type=int, default=8772)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--kbps", type=int, default=8000, help="bitrate massimo (il codificatore ne usa meno)")
    a = ap.parse_args(argv)
    known = list(json.loads(TRAILERS.read_text()))
    for ep in a.ids or known:
        if ep not in known:
            raise SystemExit(f"{ep}: non c'è in {TRAILERS.relative_to(WEB.parent)}")
        asyncio.run(trailer(ep, a.port, a.fps, a.kbps))
