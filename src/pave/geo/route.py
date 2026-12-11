"""Percorso lungo le vie di un'epoca, per le frecce delle tavole.

    pave route 1791 2.3860,48.8497 2.3523,48.8562 2.3342,48.8616
    pave route osm1944 2.3567,48.8186 2.3522,48.8564 --tol 20 --prefer "Avenue d'Italie|quai"
    pave route --all          # tutti i percorsi di geo/routes.json -> web/src/data/routes.gen.json

In geo/routes.json ogni percorso ha: era, via (punti [lon, lat] nell'ordine; [lon, lat, 0] = arrivo in
linea retta dal punto precedente, dove i dati non collegano due vie), tol (metri, facoltativo),
prefer (regex: le vie con quel nome costano un terzo, per restare sugli assi principali).

Calcola il cammino più breve sulla rete delle vie dell'epoca (1791: ALPAGE da Verniquet;
1830: catasto Vasserot; osmANNO: OpenStreetMap con le esclusioni per quell'anno) passando
per i punti dati, nell'ordine. Semplifica il tracciato (Douglas-Peucker, --tol metri) e stampa
la lista [lon, lat] da incollare in una tavola (web/src/data/maps), più i nomi delle vie percorse.
"""

from __future__ import annotations

import argparse
import heapq
import itertools
import json
import math
import re
import sys
from collections.abc import Callable, Sequence

import shapely
from shapely.ops import unary_union

from pave.geo.build import cached, era, geoms
from pave.geo.proj import PARIS
from pave.geo.types import XY, Geom
from pave.paths import DATA, GEO

type Node = tuple[float, float]
type Adjacency = dict[Node, list[tuple[Node, float]]]
type EdgeNames = dict[tuple[Node, Node], str]
type Cost = Callable[[Node, Node, float], float]

EXTEND_M = 8.0  # allungamento delle estremità delle vie (nei dati storici spesso non si toccano)
SNAP_M = 12.0  # vicoli ciechi collegati a un nodo vicino entro questa distanza
WARN_M = 40.0  # avviso se un punto dato è più lontano di così dalla via più vicina


class NoRouteError(Exception):
    """Nessun percorso tra due nodi della rete."""


def _node(c: Sequence[float]) -> Node:
    return (round(c[0], 1), round(c[1], 1))


def _dist(a: Sequence[float], b: Sequence[float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def _extend(g: Geom, e: float = EXTEND_M) -> list[Geom]:
    """Allunga di e metri le estremità di ogni linea."""
    out = []
    for ln in geoms(g):
        c = list(ln.coords)
        if len(c) < 2:
            continue

        def push(a: XY, b: XY) -> XY:
            d = _dist(a, b) or 1
            return (a[0] + (a[0] - b[0]) / d * e, a[1] + (a[1] - b[1]) / d * e)

        out.append(shapely.LineString([push(c[0], c[1]), *c, push(c[-1], c[-2])]))
    return out


def era_of(era_key: str) -> tuple[str, int]:
    """'1791' | '1830' | 'osmANNO' -> (era, anno) per pave.geo.build.era."""
    if era_key.startswith("osm"):
        return "osm", int(era_key[3:])
    return era_key, 1830 if era_key == "1830" else 1791


def graph(era_key: str) -> tuple[Adjacency, EdgeNames]:
    """Rete delle vie dell'epoca: lista di adiacenza (metri) e nome della via di ogni arco."""

    def build() -> tuple[Adjacency, EdgeNames]:
        lines = [
            (n, g) for n, g in era(*era_of(era_key))["streets"] if g.geom_type in ("LineString", "MultiLineString")
        ]
        noded = unary_union([x for _, g in lines for x in _extend(g)])  # spezza le linee agli incroci
        # nome della via per ogni tratto: la linea originale più vicina al punto medio
        tree = shapely.STRtree([g for _, g in lines])
        adj: Adjacency = {}
        names: EdgeNames = {}
        for seg in geoms(noded):
            cs = list(seg.coords)
            nm = lines[tree.nearest(seg.interpolate(0.5, normalized=True))][0]
            for a, b in itertools.pairwise(cs):
                ka, kb = _node(a), _node(b)
                d = _dist(a, b)
                adj.setdefault(ka, []).append((kb, d))
                adj.setdefault(kb, []).append((ka, d))
                names[(ka, kb)] = names[(kb, ka)] = nm
        # vicoli ciechi vicini a un altro nodo: nei dati storici le vie non sempre si toccano
        ks = list(adj)
        near = shapely.STRtree(shapely.points(ks))
        for k in ks:
            if len(adj[k]) != 1:
                continue
            for j in near.query(shapely.Point(k).buffer(SNAP_M)):
                o = ks[j]
                if o == k or any(v == o for v, _ in adj[k]):
                    continue
                d = _dist(k, o)
                adj[k].append((o, d))
                adj[o].append((k, d))
                names[(k, o)] = names[(o, k)] = names.get((k, adj[k][0][0]), "")
        return adj, names

    return cached(f"graph-{era_key}", build)


def nearest(adj: Adjacency, p: XY) -> Node:
    return min(adj, key=lambda k: (k[0] - p[0]) ** 2 + (k[1] - p[1]) ** 2)


def dijkstra(adj: Adjacency, s: Node, t: Node, cost: Cost | None = None) -> list[Node]:
    dist: dict[Node, float] = {s: 0}
    prev: dict[Node, Node] = {}
    q: list[tuple[float, Node]] = [(0, s)]
    while q:
        d, u = heapq.heappop(q)
        if u == t:
            break
        if d > dist.get(u, math.inf):
            continue
        for v, w in adj[u]:
            nd = d + (cost(u, v, w) if cost else w)
            if nd < dist.get(v, math.inf):
                dist[v], prev[v] = nd, u
                heapq.heappush(q, (nd, v))
    if t not in prev and s != t:
        raise NoRouteError(f"nessun percorso tra {s} e {t}")
    path = [t]
    while path[-1] != s:
        path.append(prev[path[-1]])
    return path[::-1]


def route(
    era_key: str, via: Sequence[Sequence[float]], tol: float = 12, prefer: str | None = None, quiet: bool = False
) -> tuple[list[list[float]], list[str], float]:
    """Percorso per i punti via ([lon, lat] o [lon, lat, 0] = in linea retta).

    Restituisce i punti [lon, lat] semplificati, la sequenza dei nomi di via e la lunghezza in metri.
    """
    adj, names = graph(era_key)
    rx = re.compile(prefer, re.I) if prefer else None

    def preferred(u: Node, v: Node, w: float) -> float:
        return w * 0.33 if rx and rx.search(names.get((u, v), "")) else w

    straight = [len(p) > 2 and p[2] == 0 for p in via]
    pts = [PARIS.fwd(p[0], p[1]) for p in via]
    nodes = [nearest(adj, p) for p in pts]
    for p, n in zip(pts, nodes, strict=True):
        off = _dist(p, n)
        if off > WARN_M and not quiet:
            print(f"# attenzione: punto {PARIS.inv(*p)} a {off:.0f} m dalla via più vicina", file=sys.stderr)
    path = [nodes[0]]
    for i, (s, t) in enumerate(itertools.pairwise(nodes)):
        path += [t] if straight[i + 1] else dijkstra(adj, s, t, preferred if rx else None)[1:]
    seq: list[str] = []
    for a, b in itertools.pairwise(path):
        nm = names.get((a, b), "")
        if nm and (not seq or seq[-1] != nm):
            seq.append(nm)
    line = shapely.LineString([pts[0], *path, pts[-1]]).simplify(tol)
    ll = [[round(x, 5), round(y, 5)] for x, y in (PARIS.inv(x, y) for x, y in line.coords)]
    return ll, seq, float(line.length)


def route_all() -> None:
    """Tutti i percorsi di geo/routes.json -> web/src/data/routes.gen.json."""
    cfg = json.loads((GEO / "routes.json").read_text())
    out: dict[str, list[list[float]]] = {}
    for k, r in cfg.items():
        if k.startswith("_"):
            continue
        try:
            ll, seq, length = route(r["era"], r["via"], r.get("tol", 12), r.get("prefer"))
        except NoRouteError as e:
            print(f"{k}: ERRORE {e}")
            continue
        out[k] = ll
        more = " …" if len(seq) > 14 else ""
        print(f"{k}: {length:.0f} m, {len(ll)} punti: " + " > ".join(seq[:14]) + more)
    write_routes(out)


def write_routes(out: dict[str, list[list[float]]]) -> None:
    """web/src/data/routes.gen.json: un percorso per riga, per avere diff leggibili."""
    body = ",\n".join(f"{json.dumps(k)}:{json.dumps(v, separators=(',', ':'))}" for k, v in out.items())
    (DATA / "routes.gen.json").write_text("{\n" + body + "\n}\n")


def main(argv: list[str] | None = None) -> None:
    argv = sys.argv[1:] if argv is None else argv
    if "--all" in argv:
        route_all()
        return
    ap = argparse.ArgumentParser(prog="pave route")
    ap.add_argument("era", help="1791 | 1830 | osmANNO (per esempio osm1944)")
    ap.add_argument("pts", nargs="+", help="lon,lat oppure lon,lat,0 (in linea retta dal punto precedente)")
    ap.add_argument("--tol", type=float, default=12)
    ap.add_argument("--prefer", default=None)
    a = ap.parse_args(argv)
    try:
        ll, seq, length = route(a.era, [tuple(map(float, p.split(","))) for p in a.pts], a.tol, a.prefer)
    except NoRouteError as e:
        raise SystemExit(str(e)) from e
    print(json.dumps(ll, separators=(",", ":")))
    print(f"# {length:.0f} m, {len(ll)} punti: " + " > ".join(seq), file=sys.stderr)


if __name__ == "__main__":
    main()
