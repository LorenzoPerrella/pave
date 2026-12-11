"""Scarica da Wikimedia Commons le immagini d'epoca elencate in config/images.json.

    pave images fetch            # scarica quelle mancanti e riscrive i crediti
    pave images fetch --force    # riscarica tutto

Per ogni immagine:
  - geo/raw/img/<id>.<ext>   copia scaricata (miniatura Commons da 1920 px, ignorata da git)
  - site/img/<id>.jpg        vista grande, lato lungo 1600 px
  - site/img/<id>-t.jpg      per la galleria, alta 520 px
Poi scrive site/img/credits.json (autore, data, collezione, licenza, pagina Commons),
site/js/images.js (self.IMAGES, letto dalla pagina) e LICENSES/IMMAGINI.md.

Si accettano solo pubblico dominio, CC0, CC BY e CC BY-SA.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, NotRequired, TypedDict

from PIL import Image

from pave.images.commons import FREE, imageinfo, metadata, text
from pave.paths import CONFIG, IMG, JS, LICENSES, RAW_IMG, UA

BIG, TH_H, TH_WMAX = 1600, 520, 1300  # vista grande (lato lungo), miniatura (altezza, larghezza massima)
Q_BIG, Q_TH = 82, 78
Image.MAX_IMAGE_PIXELS = 200_000_000
PUBLIC_KEYS = ("id", "sec", "cap", "by", "date", "lic", "licUrl", "page", "src", "w", "h", "th", "tw", "thh")


class Entry(TypedDict):
    """Una voce di config/images.json."""

    id: str
    sec: str
    file: str
    cap: str
    by: NotRequired[str]
    date: NotRequired[str]
    coll: NotRequired[str]


Credit = dict[str, Any]


def short_artist(s: str) -> str:
    s = text(s)
    s = re.sub(r"\s*\([^)]*\)", "", s)  # date di vita tra parentesi
    s = re.sub(r"\b(Unknown author|Anonymous)\b\s*", "", s, flags=re.I).strip()
    return s[:160]


def short_date(s: str) -> str:
    return re.sub(r"date QS:.*$", "", text(s)).strip()


def save_jpeg(im: Image.Image, path: Path, quality: int) -> None:
    im.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def download_url(ii: dict[str, Any]) -> str:
    """URL da scaricare: la miniatura da 1920 px o, per originali più stretti, quella standard da 1280."""
    url = str(ii.get("thumburl") or ii["url"]).split("?")[0]  # senza i parametri utm_* aggiunti dall'API
    if "/thumb/" not in url and ii["width"] > 1280 and ii.get("mime") == "image/jpeg":
        # gli originali hanno limiti di frequenza più severi delle miniature
        name = url.rsplit("/", 1)[1]
        url = url.replace("/wikipedia/commons/", "/wikipedia/commons/thumb/") + f"/1280px-{name}"
    return url


def curl(url: str, dest: Path) -> str | None:
    """Scarica con curl (upload.wikimedia.org risponde 429 ai client HTTP/1.1 di Python). Errore o None."""
    tmp = dest.with_suffix(dest.suffix + ".part")
    cmd = ["curl", "-sSfL", "--retry", "5", "--retry-delay", "10", "-A", UA, "-o", str(tmp), url]
    r = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if r.returncode:
        tmp.unlink(missing_ok=True)
        return r.stderr.strip()
    tmp.rename(dest)
    return None


def derive(raw: Path, big: Path, th: Path) -> None:
    """Vista grande (lato lungo BIG) e miniatura (altezza TH_H) in JPEG progressivo."""
    with Image.open(raw) as src:
        im = src.convert("RGB")
    s = min(1, BIG / max(im.size))
    b = im.resize((round(im.width * s), round(im.height * s)), Image.Resampling.LANCZOS) if s < 1 else im
    save_jpeg(b, big, Q_BIG)
    tw = min(round(im.width * TH_H / im.height), TH_WMAX)
    save_jpeg(im.resize((tw, round(im.height * tw / im.width)), Image.Resampling.LANCZOS), th, Q_TH)


def write_licenses(credits: list[Credit]) -> None:
    """LICENSES/IMMAGINI.md: un elenco leggibile dei crediti, generato da credits.json."""
    rows = [
        "# Immagini d'epoca",
        "",
        "Generato da `pave images fetch` a partire da `site/img/credits.json`: non modificarlo a mano.",
        "In `site/img/` ci sono copie ridotte dei file di Wikimedia Commons; la pagina di ciascun file",
        "riporta la descrizione completa, la collezione e lo stato dei diritti.",
        "",
        "| File | Sezione | Autore | Data | Licenza | Commons |",
        "|---|---|---|---|---|---|",
    ]

    def cell(v: object) -> str:
        return str(v or "").replace("|", "\\|").replace("\n", " ")

    for c in credits:
        rows.append(
            f"| `{c['id']}.jpg` | {c['sec']} | {cell(c['by'])} | {cell(c['date'])} | {cell(c['lic'])} "
            f"| [pagina]({c['page']}) |"
        )
    LICENSES.mkdir(exist_ok=True)
    (LICENSES / "IMMAGINI.md").write_text("\n".join(rows) + "\n")


def write_outputs(credits: list[Credit]) -> None:
    (IMG / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1) + "\n")
    public = [{k: c[k] for k in PUBLIC_KEYS} for c in credits]
    js = (
        "/* generato da pave images fetch: immagini d'epoca da Wikimedia Commons, con crediti */\nself.IMAGES="
        + json.dumps(public, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    (JS / "images.js").write_text(js)
    write_licenses(credits)


def process(m: Entry, page: dict[str, Any] | None, force: bool) -> Credit | str:
    """Scarica e deriva un'immagine; restituisce il credito oppure il messaggio d'errore."""
    if not page or "imageinfo" not in page:
        return f"{m['id']}: file non trovato ({m['file']})"
    ii = page["imageinfo"][0]
    md = metadata(ii)
    lic = text(md.get("LicenseShortName", ""))
    if not FREE.match(lic):
        return f"{m['id']}: licenza non ammessa ({lic})"
    url = download_url(ii)
    raw = RAW_IMG / f"{m['id']}{Path(url).suffix.lower() or '.jpg'}"
    big, th = IMG / f"{m['id']}.jpg", IMG / f"{m['id']}-t.jpg"
    if force or not raw.exists():
        err = curl(url, raw)
        if err:
            return f"{m['id']}: download non riuscito ({err})"
        time.sleep(3)
    if force or not big.exists() or not th.exists():
        derive(raw, big, th)
    with Image.open(big) as b, Image.open(th) as t:
        (bw, bh), (tw, thh) = b.size, t.size
    print(
        f"{m['id']:24} {lic:18} {bw}×{bh}  {big.stat().st_size // 1024} KB + {th.stat().st_size // 1024} KB", flush=True
    )
    return {
        "id": m["id"],
        "sec": m["sec"],
        "cap": m["cap"],
        "by": m.get("by") or short_artist(md.get("Artist", "")),
        "date": m.get("date") or short_date(md.get("DateTimeOriginal", "")),
        "coll": m.get("coll") or text(md.get("Credit", ""))[:200],
        "lic": lic,
        "licUrl": text(md.get("LicenseUrl", "")),
        "page": ii.get("descriptionurl", ""),
        "file": m["file"],
        "src": f"img/{m['id']}.jpg",
        "w": bw,
        "h": bh,
        "th": f"img/{m['id']}-t.jpg",
        "tw": tw,
        "thh": thh,
    }


def main(argv: list[str] | None = None) -> None:
    force = "--force" in (sys.argv[1:] if argv is None else argv)
    entries: list[Entry] = json.loads((CONFIG / "images.json").read_text())["images"]
    RAW_IMG.mkdir(parents=True, exist_ok=True)
    IMG.mkdir(parents=True, exist_ok=True)
    pages = imageinfo([m["file"] for m in entries])
    credits: list[Credit] = []
    bad: list[str] = []
    for m in entries:
        r = process(m, pages.get(m["file"]), force)
        if isinstance(r, str):
            bad.append(r)
        else:
            credits.append(r)
    write_outputs(credits)
    total = sum(f.stat().st_size for f in IMG.glob("*.jpg"))
    print(f"\n{len(credits)} immagini, {total / 1e6:.1f} MB in site/img")
    for b in bad:
        print("ERRORE", b)
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
