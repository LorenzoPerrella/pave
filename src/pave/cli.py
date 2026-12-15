"""CLI unica della pipeline: `pave <comando> [argomenti]`.

    pave fetch-geo          scarica ALPAGE e gli estratti OSM in geo/raw/
    pave osm paris          estrae gli strati OSM (paris, berlin, vienna)
    pave hist berlin        fondi d'epoca ricavati dalle piante georeferenziate (geo/hist/)
    pave build [ID ...]     fondi delle tavole in web/public/data/base/
    pave route ...          percorsi lungo le vie dell'epoca (--all: web/src/data/routes.gen.json)
    pave where ...          coordinate di luoghi, vie, incroci
    pave fmt-maps           riformatta geo/maps.json
    pave images search ...  candidati su Wikimedia Commons
    pave images fetch       scarica le immagini di config/images.json e scrive i crediti
    pave shots ...          screenshot di controllo e report delle sovrapposizioni
    pave analysis widths    larghezza delle vie del centro nel 1830 e oggi
    pave relief [ID ...]    rilievo ombreggiato dai modelli del terreno (geo/relief.toml)
    pave mascotte [fetch]   la guida Pavé: rendering, tratti delle pose, icona (web/public/mascotte/)
    pave video trailer [ID] trailer degli episodi in MP4 (web/public/video/), dalla build

`pave <comando> -h` mostra le opzioni di ciascuno.
"""

from __future__ import annotations

import importlib
import sys

COMMANDS: dict[str, tuple[str, str]] = {
    "fetch-geo": ("pave.geo.fetch", "scarica i dati grezzi (ALPAGE, OSM)"),
    "osm": ("pave.geo.osm", "estrae gli strati OSM per città"),
    "build": ("pave.geo.build", "costruisce i fondi delle tavole"),
    "route": ("pave.geo.route", "percorsi lungo le vie dell'epoca"),
    "where": ("pave.geo.where", "trova coordinate nei dati"),
    "images search": ("pave.images.search", "cerca immagini su Commons"),
    "images fetch": ("pave.images.fetch", "scarica le immagini e scrive i crediti"),
    "plans": ("pave.geo.plans", "piante d'epoca: scarica, georeferenzia, tasselli, controllo"),
    "hist": ("pave.geo.hist", "fondi d'epoca ricavati dalle piante (geo/hist/<città>.geojson)"),
    "fmt-maps": ("pave.geo.mapsfmt", "riformatta geo/maps.json nel formato compatto"),
    "shots": ("pave.qa.shots", "screenshot e controlli delle tavole"),
    "video": ("pave.qa.video", "trailer degli episodi in MP4 (web/public/video/), dalla build"),
    "check": ("pave.qa.check", "controlli automatici sui dati delle tavole (docs/verifica/auto.md)"),
    "analysis": ("pave.geo.analysis", "analisi per numeri.html (larghezza delle vie)"),
    "relief": ("pave.geo.relief", "rilievo ombreggiato: quote, ombreggiatura, tasselli (geo/relief.toml)"),
    "mascotte": ("pave.mascot.cli", "la guida Pavé: rendering 3D, tratti delle pose, icona (web/public/mascotte/)"),
}


def usage() -> str:
    w = max(len(k) for k in COMMANDS)
    return "uso: pave <comando> [argomenti]\n\n" + "\n".join(f"  {k:<{w}}  {d}" for k, (_, d) in COMMANDS.items())


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    for n in (2, 1):
        key = " ".join(args[:n])
        if len(args) >= n and key in COMMANDS:
            module = importlib.import_module(COMMANDS[key][0])
            result = module.main(args[n:])
            return int(result or 0)
    print(usage(), file=sys.stderr)
    return 0 if args[:1] in (["-h"], ["--help"]) else 2


if __name__ == "__main__":
    sys.exit(main())
