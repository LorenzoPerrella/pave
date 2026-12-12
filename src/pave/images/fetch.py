"""Scarica da Wikimedia Commons le immagini d'epoca elencate in config/images.json.

    pave images fetch            # scarica quelle mancanti e riscrive i crediti
    pave images fetch --force    # riscarica tutto

Per ogni immagine:
  - geo/raw/img/<id>.<ext>   copia scaricata (miniatura Commons da 1920 px, ignorata da git)
  - web/public/img/<id>.jpg        vista grande, lato lungo 1600 px
  - web/public/img/<id>-t.jpg      per la galleria, alta 520 px
Con "dz": true si scarica anche l'originale (o la miniatura da 3840 px se l'originale supera 120 MB)
in geo/raw/img/<id>-o.<ext> e se ne fa la piramide Deep Zoom in web/public/dz/<id>/, lato lungo
al massimo 5000 px (oppure "dz": N px, per le piante), per lo zoom profondo nella vista grande.
Le copie in web/public/img e web/public/dz di immagini tolte dall'elenco si cancellano.
Poi scrive web/public/img/credits.json (autore, data, collezione, licenza, pagina Commons),
web/src/data/images.gen.json (importato dal bundle) e LICENSES/IMMAGINI.md.

Si accettano solo pubblico dominio, CC0, CC BY e CC BY-SA.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, NotRequired, TypedDict

from PIL import Image

from pave.images import deepzoom
from pave.images.commons import FREE, imageinfo, metadata, text
from pave.paths import CONFIG, DATA, DZ, IMG, LICENSES, RAW_IMG, UA

BIG, TH_H, TH_WMAX = 1600, 520, 1300  # vista grande (lato lungo), miniatura (altezza, larghezza massima)
Q_BIG, Q_TH = 82, 78
Image.MAX_IMAGE_PIXELS = 1_000_000_000  # piante d'epoca: si riducono già alla lettura (draft)
PUBLIC_KEYS = ("id", "sec", "cap", "by", "date", "lic", "licUrl", "page", "src", "w", "h", "th", "tw", "thh", "dz")
DZ_MAX = 5000  # lato lungo massimo della piramide Deep Zoom
DZ_ORIG_MAX = 120_000_000  # oltre questi byte si scarica la miniatura da 3840 px invece dell'originale


class Entry(TypedDict):
    """Una voce di config/images.json."""

    id: str
    sec: str
    file: str
    cap: str
    by: NotRequired[str]
    date: NotRequired[str]
    coll: NotRequired[str]
    dz: NotRequired[bool | int]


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


def original_url(ii: dict[str, Any]) -> str:
    """URL per lo zoom profondo (ii chiesto con la miniatura da 3840 px): l'originale, oppure la miniatura
    se l'originale pesa più di DZ_ORIG_MAX o non è un JPEG o un PNG (per esempio un TIFF)."""
    if ii.get("size", 0) <= DZ_ORIG_MAX and ii.get("mime") in ("image/jpeg", "image/png"):
        return str(ii["url"]).split("?")[0]
    return str(ii.get("thumburl") or ii["url"]).split("?")[0]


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
        "Generato da `pave images fetch` a partire da `web/public/img/credits.json`: non modificarlo a mano.",
        "In `web/public/img/` ci sono copie ridotte dei file di Wikimedia Commons; la pagina di ciascun file",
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
    public = [{k: c[k] for k in PUBLIC_KEYS if k in c} for c in credits]
    rows = ",\n".join(json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in public)
    (DATA / "images.gen.json").write_text("[\n" + rows + "\n]\n")
    write_licenses(credits)


def process(m: Entry, page: dict[str, Any] | None, force: bool, hi: dict[str, Any] | None = None) -> Credit | str:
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
    dz: deepzoom.Dzi | None = None
    if m.get("dz"):
        cap = DZ_MAX if m["dz"] is True else int(m["dz"])
        r = deep(m["id"], (hi or page)["imageinfo"][0], force, cap)
        if isinstance(r, str):
            return r
        dz = r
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
    } | ({"dz": dz} if dz else {})


def deep(id_: str, ii: dict[str, Any], force: bool, cap: int = DZ_MAX) -> deepzoom.Dzi | str:
    """Scarica l'originale e ne fa la piramide Deep Zoom (se manca); restituisce la descrizione o l'errore."""
    url = original_url(ii)
    raw = RAW_IMG / f"{id_}-o{Path(url).suffix.lower() or '.jpg'}"
    if force or not raw.exists():
        err = curl(url, raw)
        if err:
            return f"{id_}: download dell'originale non riuscito ({err})"
        time.sleep(5)
    with Image.open(raw) as src:
        s = min(1, cap / max(src.size))
        size = (round(src.width * s), round(src.height * s))
        out = DZ / id_
        if force or not (out / "0" / "0_0.jpg").exists():
            src.draft("RGB", size)  # i JPEG enormi si decodificano già ridotti di 2, 4 o 8 volte
            im = src.convert("RGB")
            if im.size != size:
                im = im.resize(size, Image.Resampling.LANCZOS)
            dz = deepzoom.build(im, out)
            n = sum(1 for _ in out.rglob("*.jpg"))
            print(f"{'':24} zoom profondo {size[0]}×{size[1]}, {n} tasselli", flush=True)
            return dz
    return {"w": size[0], "h": size[1], "ts": deepzoom.TILE, "ov": deepzoom.OVERLAP}


def prune(keep: set[str]) -> None:
    """Toglie da web/public/img e web/public/dz le copie di immagini non più in elenco."""
    for f in IMG.glob("*.jpg"):
        if f.stem.removesuffix("-t") not in keep:
            f.unlink()
            print("tolta", f.name)
    if DZ.exists():
        for d in DZ.iterdir():
            if d.is_dir() and d.name not in keep:
                shutil.rmtree(d)
                print("tolta", f"dz/{d.name}")


def main(argv: list[str] | None = None) -> None:
    force = "--force" in (sys.argv[1:] if argv is None else argv)
    entries: list[Entry] = json.loads((CONFIG / "images.json").read_text())["images"]
    RAW_IMG.mkdir(parents=True, exist_ok=True)
    IMG.mkdir(parents=True, exist_ok=True)
    pages = imageinfo([m["file"] for m in entries])
    bigs = imageinfo([m["file"] for m in entries if m.get("dz")], width=3840)
    credits: list[Credit] = []
    bad: list[str] = []
    for m in entries:
        r = process(m, pages.get(m["file"]), force, bigs.get(m["file"]))
        if isinstance(r, str):
            bad.append(r)
        else:
            credits.append(r)
    write_outputs(credits)
    if not bad:
        prune({m["id"] for m in entries})
    total = sum(f.stat().st_size for f in IMG.glob("*.jpg"))
    dzt = sum(f.stat().st_size for f in DZ.rglob("*.jpg")) if DZ.exists() else 0
    print(f"\n{len(credits)} immagini, {total / 1e6:.1f} MB in web/public/img, {dzt / 1e6:.1f} MB in web/public/dz")
    for b in bad:
        print("ERRORE", b)
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
