# /// script
# requires-python = ">=3.11"
# dependencies = ["requests"]
# ///
"""Cerca immagini su Wikimedia Commons e stampa i candidati con licenza, autore, data e dimensioni.

    uv run tools/commons_search.py "Prise de la Bastille Houël" ["altra ricerca" ...]
    uv run tools/commons_search.py --file "File:Prise de la Bastille.jpg"
    uv run tools/commons_search.py --cat "Category:May 1968 events in France"

Serve a scegliere a mano le opere da mettere in tools/images.json; il download lo fa fetch_images.py.
"""
import re
import sys
import time

import requests

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "parigi-in-armi-atlas/1.0 (build script locale)"}
OK = re.compile(r"^(Public domain|PD|CC0|CC BY(-SA)? [\d.]+|CC-BY(-SA)?-[\d.]+)", re.I)


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def query(params: dict) -> dict:
    base = {"action": "query", "format": "json", "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata", "iiextmetadatafilter":
            "LicenseShortName|Artist|DateTimeOriginal|ObjectName|Credit|ImageDescription"}
    for attempt in range(6):
        r = requests.get(API, params={**base, **params}, headers=UA, timeout=60)
        if r.status_code in (429, 503):  # troppe richieste: aspetta e riprova
            time.sleep(float(r.headers.get("Retry-After") or 0) or 5 * 2 ** attempt)
            continue
        r.raise_for_status()
        return r.json()
    r.raise_for_status()
    return {}


def show(pages: dict) -> None:
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii or not ii.get("mime", "").startswith("image/"):
            continue
        md = {k: clean(v.get("value", "")) for k, v in (ii.get("extmetadata") or {}).items()}
        lic = md.get("LicenseShortName", "?")
        flag = "  " if OK.match(lic) else "!!"
        print(f"{flag} {p['title']}\n     {ii['width']}×{ii['height']}  {lic}  | {md.get('Artist', '')[:70]} | {md.get('DateTimeOriginal', '')[:40]}\n     {md.get('ImageDescription', '')[:160]}")


def main(argv: list[str]) -> None:
    if argv and argv[0] == "--cat":  # file di una categoria: --cat "Category:..."
        for c in argv[1:]:
            print(f"\n=== {c}")
            d = query({"generator": "categorymembers", "gcmtitle": c, "gcmtype": "file", "gcmlimit": 40})
            show(d.get("query", {}).get("pages", {}))
            time.sleep(2)
        return
    if argv and argv[0] == "--file":
        show(query({"titles": "|".join(argv[1:])}).get("query", {}).get("pages", {}))
        return
    for q in argv:
        print(f"\n=== {q}")
        d = query({"generator": "search", "gsrsearch": q, "gsrnamespace": 6, "gsrlimit": 12})
        show(d.get("query", {}).get("pages", {}))
        time.sleep(2)


if __name__ == "__main__":
    main(sys.argv[1:])
