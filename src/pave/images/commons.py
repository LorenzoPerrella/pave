"""Accesso all'API di Wikimedia Commons, condiviso da `pave images search` e `pave images fetch`."""

from __future__ import annotations

import html
import re
import time
from typing import Any

import requests

from pave.paths import UA

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": UA}
# licenze ammesse: pubblico dominio, CC0, CC BY, CC BY-SA (in tutte le grafie usate da Commons)
FREE = re.compile(r"^(Public domain|PD\b|CC0|CC[ -]BY(-SA)?[ -][\d.]+)", re.I)
METADATA = "LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ObjectName|Credit|ImageDescription|AttributionRequired"


def api(params: dict[str, Any], attempts: int = 10) -> dict[str, Any]:
    """GET sull'API di Commons; su 429/503 aspetta (al massimo un minuto) e riprova."""
    r = None
    for attempt in range(attempts):
        r = requests.get(API, params={"format": "json", **params}, headers=HEADERS, timeout=120)
        if r.status_code in (429, 503):
            wait = min(60.0, float(r.headers.get("Retry-After") or 0) or 5 * 2**attempt)
            print(f"  {r.status_code}, attendo {wait:.0f} s", flush=True)
            time.sleep(wait)
            continue
        r.raise_for_status()
        data: dict[str, Any] = r.json()
        return data
    assert r is not None
    r.raise_for_status()
    return {}


def text(s: str | None) -> str:
    """HTML dei metadati di Commons -> testo semplice."""
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s).strip()


def metadata(ii: dict[str, Any]) -> dict[str, str]:
    """extmetadata di un imageinfo, come dizionario di stringhe (HTML grezzo)."""
    return {k: str(v.get("value", "")) for k, v in (ii.get("extmetadata") or {}).items()}


def imageinfo(titles: list[str], width: int = 1920) -> dict[str, dict[str, Any]]:
    """Pagine dei file (con imageinfo e miniatura larga width), a blocchi di 40, per titolo richiesto."""
    out: dict[str, dict[str, Any]] = {}
    for i in range(0, len(titles), 40):
        chunk = titles[i : i + 40]
        d = api(
            {
                "action": "query",
                "titles": "|".join(chunk),
                "prop": "imageinfo",
                "iiprop": "url|size|mime|extmetadata",
                "iiurlwidth": width,
                "iiextmetadatafilter": METADATA,
            }
        )
        normalized = {n["to"]: n["from"] for n in d["query"].get("normalized", [])}
        for p in d["query"]["pages"].values():
            out[normalized.get(p["title"], p["title"])] = p
        time.sleep(1)
    return out
