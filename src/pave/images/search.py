"""Cerca immagini su Wikimedia Commons e stampa i candidati con licenza, autore, data e dimensioni.

    pave images search "Prise de la Bastille Houël" ["altra ricerca" ...]
    pave images search --file "File:Prise de la Bastille.jpg"
    pave images search --cat "Category:May 1968 events in France"

Serve a scegliere a mano le opere da mettere in config/images.json; il download lo fa `pave images fetch`.
I file con una licenza non ammessa sono segnati con «!!».
"""

from __future__ import annotations

import sys
import time
from typing import Any

from pave.images.commons import FREE, api, metadata, text

QUERY = {"action": "query", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata"}


def show(pages: dict[str, Any]) -> None:
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        ii = (p.get("imageinfo") or [{}])[0]
        if not ii or not ii.get("mime", "").startswith("image/"):
            continue
        md = {k: text(v) for k, v in metadata(ii).items()}
        lic = md.get("LicenseShortName", "?")
        flag = "  " if FREE.match(lic) else "!!"
        artist, date = md.get("Artist", "")[:70], md.get("DateTimeOriginal", "")[:40]
        print(f"{flag} {p['title']}")
        print(f"     {ii['width']}×{ii['height']}  {lic}  | {artist} | {date}")
        print(f"     {md.get('ImageDescription', '')[:160]}")


def pages(params: dict[str, Any]) -> dict[str, Any]:
    result: dict[str, Any] = api({**QUERY, **params}, attempts=6).get("query", {}).get("pages", {})
    return result


def main(argv: list[str] | None = None) -> None:
    argv = sys.argv[1:] if argv is None else argv
    if argv and argv[0] == "--cat":
        for c in argv[1:]:
            print(f"\n=== {c}")
            show(pages({"generator": "categorymembers", "gcmtitle": c, "gcmtype": "file", "gcmlimit": 40}))
            time.sleep(2)
        return
    if argv and argv[0] == "--file":
        show(pages({"titles": "|".join(argv[1:])}))
        return
    for q in argv:
        print(f"\n=== {q}")
        show(pages({"generator": "search", "gsrsearch": q, "gsrnamespace": 6, "gsrlimit": 12}))
        time.sleep(2)


if __name__ == "__main__":
    main()
