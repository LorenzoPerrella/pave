# /// script
# requires-python = ">=3.11"
# dependencies = ["shapely>=2", "pyproj>=3", "requests>=2"]
# ///
"""Percorso lungo le vie di un'epoca, per le frecce delle tavole.

    uv run tools/route.py 1791 2.3860,48.8497 2.3523,48.8562 2.3342,48.8616
    uv run tools/route.py osm1944 2.3567,48.8186 2.3522,48.8564 --tol 20 --prefer "Avenue d'Italie|quai"
    uv run tools/route.py --all          # tutti i percorsi di geo/routes.json -> site/js/routes.js

In geo/routes.json ogni percorso ha: era, via (punti [lon, lat] nell'ordine; [lon, lat, 0] = arrivo in
linea retta dal punto precedente, dove i dati non collegano due vie), tol (metri, facoltativo),
prefer (regex: le vie con quel nome costano un terzo, per restare sugli assi principali).

Calcola il cammino più breve sulla rete delle vie dell'epoca (1791: ALPAGE da Verniquet;
1830: catasto Vasserot; osmANNO: OpenStreetMap con le esclusioni per quell'anno) passando
per i punti dati, nell'ordine. Semplifica il tracciato (Douglas-Peucker, --tol metri) e stampa
la lista [lon, lat] da incollare in js/maps.js, più i nomi delle vie percorse.
"""
import argparse
import heapq
import sys
from pathlib import Path

import shapely
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).parent))
from build_geo import cached, era  # noqa: E402
from geo_common import PARIS  # noqa: E402


def graph(era_key):
    def build():
        if era_key.startswith("osm"):
            E = era({"era": "osm", "year": int(era_key[3:])})
        else:
            E = era({"era": era_key, "year": 1830 if era_key == "1830" else 1791})
        lines = [(n, g) for n, g in E["streets"] if g.geom_type in ("LineString", "MultiLineString")]
        def ext(g, e=8.0):
            """allunga di qualche metro le estremità: nei dati storici le vie spesso non si toccano"""
            out = []
            for ln in getattr(g, "geoms", [g]):
                c = list(ln.coords)
                if len(c) < 2:
                    continue
                def push(a, b):
                    dx, dy = a[0] - b[0], a[1] - b[1]
                    d = (dx * dx + dy * dy) ** 0.5 or 1
                    return (a[0] + dx / d * e, a[1] + dy / d * e)
                out.append(shapely.LineString([push(c[0], c[1])] + c + [push(c[-1], c[-2])]))
            return out
        noded = unary_union([x for _, g in lines for x in ext(g)])  # spezza le linee agli incroci
        # nome della via per ogni tratto: la linea originale più vicina al punto medio
        tree = shapely.STRtree([g for _, g in lines])
        adj, names = {}, {}
        key = lambda c: (round(c[0], 1), round(c[1], 1))
        for seg in getattr(noded, "geoms", [noded]):
            cs = list(seg.coords)
            mid = seg.interpolate(0.5, normalized=True)
            nm = lines[tree.nearest(mid)][0]
            for a, b in zip(cs, cs[1:]):
                ka, kb = key(a), key(b)
                d = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5
                adj.setdefault(ka, []).append((kb, d))
                adj.setdefault(kb, []).append((ka, d))
                names[(ka, kb)] = names[(kb, ka)] = nm
        # vicoli ciechi a meno di 12 m da un altro nodo: nei dati storici le vie non sempre si toccano
        ks = list(adj)
        pts = shapely.points(ks)
        tr = shapely.STRtree(pts)
        for k in ks:
            if len(adj[k]) != 1:
                continue
            for j in tr.query(shapely.Point(k).buffer(12)):
                o = ks[j]
                if o == k or any(v == o for v, _ in adj[k]):
                    continue
                d = ((k[0] - o[0]) ** 2 + (k[1] - o[1]) ** 2) ** 0.5
                adj[k].append((o, d))
                adj[o].append((k, d))
                nm = names.get((k, adj[k][0][0]), "")
                names[(k, o)] = names[(o, k)] = nm
        return adj, names
    return cached(f"graph-{era_key}", build)


def nearest(adj, p):
    return min(adj, key=lambda k: (k[0] - p[0]) ** 2 + (k[1] - p[1]) ** 2)


def dijkstra(adj, s, t, cost=None):
    dist, prev, q = {s: 0}, {}, [(0, s)]
    while q:
        d, u = heapq.heappop(q)
        if u == t:
            break
        if d > dist.get(u, 1e18):
            continue
        for v, w in adj[u]:
            nd = d + (cost(u, v, w) if cost else w)
            if nd < dist.get(v, 1e18):
                dist[v], prev[v] = nd, u
                heapq.heappush(q, (nd, v))
    if t not in prev and s != t:
        raise SystemExit(f"nessun percorso tra {s} e {t}")
    path = [t]
    while path[-1] != s:
        path.append(prev[path[-1]])
    return path[::-1]


def route(era_key, via, tol=12, prefer=None, quiet=False):
    import re
    adj, names = graph(era_key)
    rx = re.compile(prefer, re.I) if prefer else None
    cost = (lambda u, v, w: w * 0.33 if rx.search(names.get((u, v), "")) else w) if rx else None
    straight = [len(p) > 2 and p[2] == 0 for p in via]   # [lon, lat, 0]: ci si arriva in linea retta
    pts = [PARIS.fwd(*p[:2]) for p in via]
    nodes = [nearest(adj, p) for p in pts]
    for p, n in zip(pts, nodes):
        off = ((p[0] - n[0]) ** 2 + (p[1] - n[1]) ** 2) ** 0.5
        if off > 40 and not quiet:
            print(f"# attenzione: punto {PARIS.inv(*p)} a {off:.0f} m dalla via più vicina", file=sys.stderr)
    path = [nodes[0]]
    for i, (s_, t_) in enumerate(zip(nodes, nodes[1:])):
        path += [t_] if straight[i + 1] else dijkstra(adj, s_, t_, cost)[1:]
    seq = []
    for a_, b_ in zip(path, path[1:]):
        nm = names.get((a_, b_), "")
        if nm and (not seq or seq[-1] != nm):
            seq.append(nm)
    line = shapely.LineString([pts[0]] + path + [pts[-1]]).simplify(tol)
    ll = [[round(x, 5), round(y, 5)] for x, y in (PARIS.inv(x, y) for x, y in line.coords)]
    return ll, seq, line.length


def main():
    import json
    if "--all" in sys.argv:
        root = Path(__file__).resolve().parent.parent
        cfg = json.loads((root / "geo" / "routes.json").read_text())
        out = {}
        for k, r in cfg.items():
            if k.startswith("_"):
                continue
            try:
                ll, seq, L = route(r["era"], r["via"], r.get("tol", 12), r.get("prefer"))
            except SystemExit as e:
                print(f"{k}: ERRORE {e}")
                continue
            out[k] = ll
            print(f"{k}: {L:.0f} m, {len(ll)} punti: " + " > ".join(seq[:14]) + (" …" if len(seq) > 14 else ""))
        js = ("/* Generato da tools/route.py --all a partire da geo/routes.json: percorsi lungo le vie dell'epoca. */\n"
              "self.ROUTES={\n" + ",\n".join(f"{json.dumps(k)}:{json.dumps(v, separators=(',', ':'))}" for k, v in out.items()) + "\n};\n")
        (root / "site" / "js" / "routes.js").write_text(js)
        return
    ap = argparse.ArgumentParser()
    ap.add_argument("era")
    ap.add_argument("pts", nargs="+", help="lon,lat")
    ap.add_argument("--tol", type=float, default=12)
    ap.add_argument("--prefer", default=None)
    a = ap.parse_args()
    ll, seq, L = route(a.era, [tuple(map(float, p.split(","))) for p in a.pts], a.tol, a.prefer)  # lon,lat[,0]
    print(json.dumps(ll, separators=(",", ":")))
    print(f"# {L:.0f} m, {len(ll)} punti: " + " > ".join(seq), file=sys.stderr)


if __name__ == "__main__":
    main()
