"""Scrive geo/maps.json nel formato compatto scritto a mano (json.dump lo allargherebbe troppo).

    pave fmt-maps         # riformatta geo/maps.json sul posto

Formato: per ogni tavola i campi semplici su una riga, la bbox con 4 decimali, un'etichetta di via per riga.
"""

from __future__ import annotations

import json
from typing import Any

from pave.paths import GEO


def _j(x: Any) -> str:
    return json.dumps(x, ensure_ascii=False)


def format_maps(d: dict[str, Any]) -> str:
    """Testo di maps.json per il dizionario d ({"_doc": ..., "maps": {...}})."""
    out = ["{", f'  "_doc": {_j(d["_doc"])},', '  "maps": {']
    maps = list(d["maps"].items())
    for n, (k, m) in enumerate(maps):
        scalars = ", ".join(f"{_j(a)}: {_j(b)}" for a, b in m.items() if a not in ("bbox", "sl"))
        bbox = '      "bbox": [' + ", ".join(f"{x:.4f}" for x in m["bbox"]) + "]" + ("," if "sl" in m else "")
        lines = [f"    {_j(k)}: {{", f"      {scalars},", bbox]
        if "sl" in m:
            if not m["sl"]:
                lines.append('      "sl": []')
            else:
                lines.append('      "sl": [')
                last = len(m["sl"]) - 1
                lines += ["        " + _j(s) + ("," if i < last else "") for i, s in enumerate(m["sl"])]
                lines.append("      ]")
        lines.append("    }" + ("," if n < len(maps) - 1 else ""))
        out += lines
    out += ["  }", "}"]
    return "\n".join(out) + "\n"


def main(argv: list[str] | None = None) -> None:
    path = GEO / "maps.json"
    text = format_maps(json.loads(path.read_text()))
    json.loads(text)  # deve restare JSON valido
    path.write_text(text)
    print("riformattato", path)


if __name__ == "__main__":
    main()
