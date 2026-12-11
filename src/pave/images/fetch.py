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

import html
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import requests
from PIL import Image

from pave.paths import CONFIG, IMG, JS, LICENSES, RAW_IMG
from pave.paths import UA as UA_STR

RAW = RAW_IMG
OUT = IMG
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": UA_STR}
OK = re.compile(r"^(Public domain|PD\b|CC0|CC BY(-SA)? [\d.]+)", re.I)
BIG, TH_H, TH_WMAX = 1600, 520, 1300
Image.MAX_IMAGE_PIXELS = 200_000_000


def get(url: str, **kw) -> requests.Response:
    for attempt in range(10):
        r = requests.get(url, headers=UA, timeout=120, **kw)
        if r.status_code in (429, 503):  # troppe richieste: aspetta (al massimo un minuto) e riprova
            wait = min(60.0, float(r.headers.get("Retry-After") or 0) or 5 * 2**attempt)
            print(f"  {r.status_code}, attendo {wait:.0f} s", flush=True)
            time.sleep(wait)
            continue
        r.raise_for_status()
        return r
    r.raise_for_status()
    return r


def text(s: str) -> str:
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s).strip()


def short_artist(s: str) -> str:
    s = text(s)
    s = re.sub(r"\s*\([^)]*\)", "", s)  # date di vita tra parentesi
    s = re.sub(r"\b(Unknown author|Anonymous)\b\s*", "", s, flags=re.I).strip()
    return s[:160]


def short_date(s: str) -> str:
    s = text(s)
    return re.sub(r"date QS:.*$", "", s).strip()


def info(titles: list[str]) -> dict:
    """imageinfo per titoli (a blocchi di 40), con la miniatura da 1920 px."""
    out = {}
    for i in range(0, len(titles), 40):
        chunk = titles[i : i + 40]
        d = get(
            API,
            params={
                "action": "query",
                "format": "json",
                "titles": "|".join(chunk),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": 1920,
                "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ObjectName|Credit|AttributionRequired",
            },
        ).json()
        norm = {n["to"]: n["from"] for n in d["query"].get("normalized", [])}
        for p in d["query"]["pages"].values():
            out[norm.get(p["title"], p["title"])] = p
        time.sleep(1)
    return out


def save_jpeg(im: Image.Image, path: Path, q: int) -> None:
    im.save(path, "JPEG", quality=q, optimize=True, progressive=True)


def write_licenses(credits: list) -> None:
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
    cell = lambda v: str(v or "").replace("|", "\\|").replace("\n", " ")
    for c in credits:
        rows.append(
            f"| `{c['id']}.jpg` | {c['sec']} | {cell(c['by'])} | {cell(c['date'])} | {cell(c['lic'])} | [pagina]({c['page']}) |"
        )
    LICENSES.mkdir(exist_ok=True)
    (LICENSES / "IMMAGINI.md").write_text("\n".join(rows) + "\n")


def main(argv=None) -> None:
    force = "--force" in (sys.argv[1:] if argv is None else argv)
    man = json.loads((CONFIG / "images.json").read_text())["images"]
    RAW.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    meta = info([m["file"] for m in man])
    credits, bad = [], []
    for m in man:
        p = meta.get(m["file"])
        if not p or "imageinfo" not in p:
            bad.append(f"{m['id']}: file non trovato ({m['file']})")
            continue
        ii = p["imageinfo"][0]
        md = {k: v.get("value", "") for k, v in (ii.get("extmetadata") or {}).items()}
        lic = text(md.get("LicenseShortName", ""))
        if not OK.match(lic):
            bad.append(f"{m['id']}: licenza non ammessa ({lic})")
            continue
        url = (ii.get("thumburl") or ii["url"]).split("?")[0]  # senza i parametri utm_* aggiunti dall'API
        if "/thumb/" not in url and ii["width"] > 1280 and ii.get("mime") == "image/jpeg":
            # originale più stretto di 1920 px: gli originali hanno limiti più severi, si prende la miniatura standard da 1280
            name = url.rsplit("/", 1)[1]
            url = url.replace("/wikipedia/commons/", "/wikipedia/commons/thumb/") + f"/1280px-{name}"
        ext = Path(url.split("?")[0]).suffix.lower() or ".jpg"
        raw = RAW / f"{m['id']}{ext}"
        big, th = OUT / f"{m['id']}.jpg", OUT / f"{m['id']}-t.jpg"
        if force or not raw.exists():
            # curl e non requests: upload.wikimedia.org risponde 429 ai client HTTP/1.1 di Python
            tmp = raw.with_suffix(raw.suffix + ".part")
            r = subprocess.run(
                ["curl", "-sSfL", "--retry", "5", "--retry-delay", "10", "-A", UA["User-Agent"], "-o", str(tmp), url],
                capture_output=True,
                text=True,
            )
            if r.returncode:
                tmp.unlink(missing_ok=True)
                bad.append(f"{m['id']}: download non riuscito ({r.stderr.strip()})")
                continue
            tmp.rename(raw)
            time.sleep(3)
        if force or not big.exists() or not th.exists():
            with Image.open(raw) as im:
                im = im.convert("RGB")
                s = min(1, BIG / max(im.size))
                b = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im
                save_jpeg(b, big, 82)
                tw = min(round(im.width * TH_H / im.height), TH_WMAX)
                th_h = round(im.height * tw / im.width)
                save_jpeg(im.resize((tw, th_h), Image.LANCZOS), th, 78)
        with Image.open(big) as b, Image.open(th) as t:
            bw, bh, tw, thh = *b.size, *t.size
        credits.append(
            {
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
        )
        print(
            f"{m['id']:24} {lic:18} {bw}×{bh}  {big.stat().st_size // 1024} KB + {th.stat().st_size // 1024} KB",
            flush=True,
        )
    (OUT / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1) + "\n")
    js = (
        "/* generato da pave images fetch: immagini d'epoca da Wikimedia Commons, con crediti */\nself.IMAGES="
        + json.dumps(
            [
                {
                    k: c[k]
                    for k in (
                        "id",
                        "sec",
                        "cap",
                        "by",
                        "date",
                        "lic",
                        "licUrl",
                        "page",
                        "src",
                        "w",
                        "h",
                        "th",
                        "tw",
                        "thh",
                    )
                }
                for c in credits
            ],
            ensure_ascii=False,
            separators=(",", ":"),
        )
        + ";\n"
    )
    (JS / "images.js").write_text(js)
    write_licenses(credits)
    tot = sum(f.stat().st_size for f in OUT.glob("*.jpg"))
    print(f"\n{len(credits)} immagini, {tot / 1e6:.1f} MB in site/img")
    for b in bad:
        print("ERRORE", b)
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    main()
