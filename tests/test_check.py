from typing import Any

from pave.qa.check import check_map, years_in

CFG: dict[str, Any] = {"bbox": [2.33, 48.85, 2.36, 48.87], "year": 1830}
PLACES: dict[str, Any] = {
    "hv": [2.3522, 48.8566, "Hôtel de Ville", "n"],
    "far": [2.40, 48.90, "Lontano", "e"],
    "new": [2.34, 48.86, "Nuovo", "e"],
}


def codes(m: dict[str, Any], span: dict[str, Any] | None = None) -> list[str]:
    rep = check_map("t", m, CFG, PLACES, span or {}, {}, None)
    return sorted(c for c, _ in rep.issues)


def test_clean_map() -> None:
    m = {"lm": ["hv"], "it": [{"t": "x", "p": [2.35, 48.86], "n": 1, "x": "scontro"}]}
    assert codes(m) == []


def test_numbers_and_key() -> None:
    m = {
        "it": [
            {"t": "x", "p": [2.35, 48.86], "n": 1, "x": "a"},
            {"t": "x", "p": [2.35, 48.86], "n": 3, "x": "b"},
            {"t": "x", "p": [2.35, 48.86], "n": 3, "x": "c"},
            {"t": "x", "p": [2.35, 48.86], "x": "senza numero"},
        ]
    }
    assert codes(m) == ["chiave", "chiave", "numeri"]


def test_phases_bbox_and_unknown_place() -> None:
    m = {
        "lm": ["far", "nope"],
        "phases": ["28 luglio"],
        "it": [{"t": "a", "p": [[2.35, 48.86], [2.50, 48.86]], "ph": "29 luglio"}],
    }
    assert codes(m) == ["bbox", "bbox", "fasi", "luoghi"]


def test_anachronism_and_phase_year() -> None:
    span = {"new": [1850, 2100]}
    assert codes({"lm": ["new"], "it": []}, span) == ["anacronismo"]
    # l'anno nella fase giustifica il luogo
    m = {"phases": ["giugno 1851"], "it": [{"t": "p", "p": [2.34, 48.86], "at": "new", "ph": "giugno 1851"}]}
    assert codes(m, span) == []
    # anche un'etichetta propria della tavola
    assert codes({"lm": ["new"], "lab": {"new": "Futuro"}, "it": []}, span) == []


def test_phases_must_be_declared() -> None:
    m = {"it": [{"t": "x", "p": [2.35, 48.86], "n": 1, "x": "a", "ph": "28 luglio"}]}
    assert codes(m) == ["fasi"]
    m = {"phases": [{"id": "28 luglio", "v": [2.40, 48.80, 2.50, 48.90]}], "it": m["it"]}
    assert codes(m) == ["fasi"]  # inquadratura fuori dalla tavola


def test_years_in() -> None:
    assert years_in("10 agosto 1792, poi 1793") == [1792, 1793]
    assert years_in(None) == []
