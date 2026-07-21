#!/usr/bin/env python3
"""
build_ontology.py — Agrega subgrafos por documento en una ontología taxonómica
(backbone is-a) y, opcionalmente, una heterarquía de relaciones NO taxonómicas.

Base: método OLLM (Lo et al., NeurIPS 2024) para la agregación + poda del backbone
taxonómico. Extensión: relaciones no taxonómicas tipadas (head, relation, tail) al
estilo del paradigma HT-R-O de LLM4Onto (Ouyang et al.) — la heterarquía H_R de la
formalización de OL de LLMs4OL (Babaei Giglou et al., ISWC 2023).

Entrada: subgrafos por documento (uno por doc), cada uno con `paths` linealizados
raíz -> ... -> concepto y, opcionalmente, `relations` (triples nivel-tipo). Salida:
ontología agregada (nodos + aristas is-a con peso + relaciones no taxonómicas con
peso) tras aplicar la poda determinista al backbone.

El peso sigue el paper: w = nº de SUBGRAFOS que contienen el elemento (arista o
relación), no el nº de ocurrencias. La frecuencia entre documentos es la señal.

Poda del backbone taxonómico (en orden, Sección 3.2 de OLLM):
  1. Self-loop: elimina aristas (u,u).
  2. Inverse-edge: si existen (u,v) y (v,u), conserva solo la de mayor peso.
  3. Absolute threshold: elimina aristas con peso < cuantil alpha (ruido global).
     (Alternativa intuitiva: --min-weight descarta aristas con peso < entero dado.)
  4. Relative threshold (top-p por padre): para cada nodo, ordena sus hijos por peso
     ascendente; poda los hijos cuyo peso acumulado normalizado <= beta (cola débil
     frente a sus hermanos). Análogo a top-p sampling.
  5. Cleanup: elimina nodos sin aristas entrantes ni salientes.

Relaciones no taxonómicas (opcional, no se podan con las reglas del backbone):
  se agregan por frecuencia, se canonizan head/tail con --aliases y la etiqueta de
  relación con --relation-aliases (fusión de relaciones semánticamente idénticas,
  el paso de estandarización de HT-R-O), y se filtran con --min-rel-weight.

Uso:
  python build_ontology.py --subgraphs DIR_O_ARCHIVO --root "Raíz" [opciones] --out ontology.json

Ver `python build_ontology.py --help`.
"""
import argparse
import json
import os
import sys
from collections import defaultdict


def _load_subgraphs(path):
    """Acepta un directorio de .json, un .json (lista) o un .jsonl."""
    subgraphs = []
    if os.path.isdir(path):
        for name in sorted(os.listdir(path)):
            if name.endswith(".json"):
                with open(os.path.join(path, name), encoding="utf-8") as f:
                    obj = json.load(f)
                    subgraphs.extend(obj if isinstance(obj, list) else [obj])
    elif path.endswith(".jsonl"):
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    subgraphs.append(json.loads(line))
    else:
        with open(path, encoding="utf-8") as f:
            obj = json.load(f)
            subgraphs = obj if isinstance(obj, list) else [obj]
    return subgraphs


def _edges_from_subgraph(sg):
    """Devuelve el conjunto de aristas (parent, child) de un subgrafo.

    Soporta dos formatos: `paths` (lista de rutas linealizadas) y/o `edges`
    (lista de {parent, child}). Se deduplica por subgrafo: cada arista cuenta
    una vez por documento, sin importar cuántas rutas la contengan.
    """
    edges = set()
    for p in sg.get("paths", []):
        for a, b in zip(p[:-1], p[1:]):
            if a and b:
                edges.add((a, b))
    for e in sg.get("edges", []):
        a, b = e.get("parent"), e.get("child")
        if a and b:
            edges.add((a, b))
    return edges


def _relations_from_subgraph(sg):
    """Devuelve el conjunto de triples no taxonómicos (head, relation, tail).

    Formato en el subgrafo: `relations`: [{"head": tipo, "relation": etiqueta,
    "tail": tipo}, ...]. Son relaciones a nivel de tipo/ontología (ya elevadas
    desde el texto por el paso HT-R-O), no a nivel de mención de entidad.
    """
    rels = set()
    for r in sg.get("relations", []):
        h, rel, t = r.get("head"), r.get("relation"), r.get("tail")
        if h and rel and t:
            rels.add((h, rel, t))
    return rels


def _apply_aliases(label, aliases):
    return aliases.get(label, label)


def build(subgraphs, aliases=None, root=None):
    """Suma subgrafos en un grafo con peso = nº de subgrafos que contienen la arista."""
    aliases = aliases or {}
    weight = defaultdict(int)
    for sg in subgraphs:
        edges = _edges_from_subgraph(sg)
        canon = {(_apply_aliases(a, aliases), _apply_aliases(b, aliases)) for a, b in edges}
        for e in canon:
            weight[e] += 1
    if root:
        root = _apply_aliases(root, aliases)
    return dict(weight), root


def build_relations(subgraphs, node_aliases=None, rel_aliases=None):
    """Agrega relaciones no taxonómicas. peso = nº de subgrafos con el triple.

    Canoniza head/tail con node_aliases y la etiqueta de relación con rel_aliases
    (fusión de relaciones semánticamente idénticas: el paso de estandarización de
    HT-R-O, p.ej. 'uses'/'utiliza'/'employs' -> 'uses').
    """
    node_aliases = node_aliases or {}
    rel_aliases = rel_aliases or {}
    weight = defaultdict(int)
    for sg in subgraphs:
        rels = _relations_from_subgraph(sg)
        canon = {(_apply_aliases(h, node_aliases), rel_aliases.get(rel, rel),
                  _apply_aliases(t, node_aliases)) for (h, rel, t) in rels}
        for tr in canon:
            weight[tr] += 1
    return dict(weight)


# ---------- Poda (Sección 3.2) ----------

def prune_self_loops(weight):
    return {(u, v): w for (u, v), w in weight.items() if u != v}


def prune_inverse_edges(weight):
    out = dict(weight)
    for (u, v), w in list(weight.items()):
        if (v, u) in weight and weight[(v, u)] > w:
            out.pop((u, v), None)
        elif (v, u) in weight and weight[(v, u)] == w and (v, u) in out and (u, v) in out:
            # empate: conserva una dirección determinista (orden lexicográfico)
            if u > v:
                out.pop((u, v), None)
    return out


def _quantile(sorted_vals, q):
    if not sorted_vals:
        return 0
    if q <= 0:
        return sorted_vals[0] - 1  # no elimina nada
    if q >= 1:
        return sorted_vals[-1]
    idx = int(q * (len(sorted_vals) - 1))
    return sorted_vals[idx]


def prune_absolute(weight, alpha=0.0, min_weight=None):
    if min_weight is not None:
        return {e: w for e, w in weight.items() if w >= min_weight}
    if alpha <= 0:
        return dict(weight)
    thr = _quantile(sorted(weight.values()), alpha)
    return {e: w for e, w in weight.items() if w > thr}


def prune_relative(weight, beta=0.0):
    """Top-p por padre: poda hijos cuya masa acumulada (ascendente) <= beta."""
    if beta <= 0:
        return dict(weight)
    children = defaultdict(list)
    for (u, v), w in weight.items():
        children[u].append((v, w))
    keep = {}
    for u, kids in children.items():
        kids.sort(key=lambda x: x[1])  # ascendente por peso
        total = sum(w for _, w in kids)
        cum = 0
        for v, w in kids:
            cum += w
            if total > 0 and cum / total <= beta:
                continue  # podado
            keep[(u, v)] = w
    return keep


def prune_orphans(weight):
    incoming, outgoing = defaultdict(int), defaultdict(int)
    for (u, v) in weight:
        outgoing[u] += 1
        incoming[v] += 1
    nodes = {n for e in weight for n in e}
    alive = {n for n in nodes if incoming[n] or outgoing[n]}
    return {e: w for e, w in weight.items() if e[0] in alive and e[1] in alive}


def to_ontology(weight, root, params, stats_pre, rel_weight=None):
    nodes = set()
    for e in weight:
        nodes.update(e)
    edges = [{"parent": u, "child": v, "weight": w} for (u, v), w in sorted(weight.items())]
    # detección de ciclos (informativa, no bloqueante — el paper permite ciclos)
    cycles = _detect_cycles({(u, v) for (u, v) in weight}, root)

    relations = []
    rel_endpoints_off_backbone = set()
    if rel_weight:
        for (h, rel, t), w in sorted(rel_weight.items()):
            relations.append({"head": h, "relation": rel, "tail": t, "weight": w})
            nodes.update((h, t))
            for endpoint in (h, t):
                if endpoint not in {n for e in weight for n in e}:
                    rel_endpoints_off_backbone.add(endpoint)

    nodes = sorted(nodes)
    stats = {
        **stats_pre,
        "nodes_final": len(nodes),
        "edges_final": len(edges),
        "has_cycles": bool(cycles),
        "example_cycle": cycles[0] if cycles else None,
        "roots_detected": _roots(weight),
    }
    out = {"root": root, "nodes": nodes, "edges": edges}
    if rel_weight is not None:
        out["relations"] = relations
        stats["relations_final"] = len(relations)
        stats["relation_endpoints_off_backbone"] = sorted(rel_endpoints_off_backbone)
    out["params"] = params
    out["stats"] = stats
    return out


def _roots(weight):
    has_parent = {v for (_, v) in weight}
    all_nodes = {n for e in weight for n in e}
    return sorted(all_nodes - has_parent)


def _detect_cycles(edges, root):
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
    WHITE, GRAY, BLACK = 0, 1, 2
    color = defaultdict(int)
    cyc = []

    def dfs(u, stack):
        color[u] = GRAY
        stack.append(u)
        for w in adj[u]:
            if color[w] == GRAY:
                cyc.append(stack[stack.index(w):] + [w])
                return True
            if color[w] == WHITE and dfs(w, stack):
                return True
        stack.pop()
        color[u] = BLACK
        return False

    starts = [root] if root else []
    starts += [n for n in adj if color[n] == WHITE]
    for s in starts:
        if color[s] == WHITE and dfs(s, []):
            break
    return cyc


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--subgraphs", required=True, help="Directorio de .json, un .json (lista) o un .jsonl")
    ap.add_argument("--aliases", help="JSON {label: canonical} para deduplicación semántica de nodos")
    ap.add_argument("--root", help="Etiqueta del concepto raíz")
    ap.add_argument("--alpha", type=float, default=0.0, help="Cuantil para umbral absoluto (0=sin poda)")
    ap.add_argument("--min-weight", type=int, default=None, help="Peso mínimo absoluto (alternativa a --alpha)")
    ap.add_argument("--beta", type=float, default=0.0, help="Top-p por padre para umbral relativo (0=sin poda)")
    ap.add_argument("--relations", action="store_true",
                    help="Agrega también relaciones NO taxonómicas (campo `relations` de los subgrafos)")
    ap.add_argument("--relation-aliases",
                    help="JSON {relacion: canonica} para fusionar relaciones semánticamente idénticas (HT-R-O)")
    ap.add_argument("--min-rel-weight", type=int, default=None,
                    help="Peso mínimo para conservar una relación no taxonómica")
    ap.add_argument("--out", default="ontology.json", help="Ruta de salida de la ontología")
    args = ap.parse_args()

    subgraphs = _load_subgraphs(args.subgraphs)
    aliases = json.load(open(args.aliases, encoding="utf-8")) if args.aliases else {}
    rel_aliases = json.load(open(args.relation_aliases, encoding="utf-8")) if args.relation_aliases else {}

    weight, root = build(subgraphs, aliases, args.root)
    stats_pre = {
        "n_subgraphs": len(subgraphs),
        "nodes_raw": len({n for e in weight for n in e}),
        "edges_raw": len(weight),
    }

    weight = prune_self_loops(weight)
    weight = prune_inverse_edges(weight)
    weight = prune_absolute(weight, alpha=args.alpha, min_weight=args.min_weight)
    weight = prune_relative(weight, beta=args.beta)
    weight = prune_orphans(weight)

    rel_weight = None
    if args.relations:
        rel_weight = build_relations(subgraphs, aliases, rel_aliases)
        stats_pre["relations_raw"] = len(rel_weight)
        if args.min_rel_weight is not None:
            rel_weight = {tr: w for tr, w in rel_weight.items() if w >= args.min_rel_weight}

    params = {"alpha": args.alpha, "min_weight": args.min_weight, "beta": args.beta,
              "relations": bool(args.relations), "min_rel_weight": args.min_rel_weight}
    ontology = to_ontology(weight, root, params, stats_pre, rel_weight)

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(ontology, f, ensure_ascii=False, indent=2)

    s = ontology["stats"]
    print(f"[build_ontology] {s['n_subgraphs']} subgrafos -> "
          f"{s['nodes_raw']} nodos/{s['edges_raw']} aristas (bruto) -> "
          f"{s['nodes_final']} nodos/{s['edges_final']} aristas is-a (podado)")
    if rel_weight is not None:
        print(f"[build_ontology] relaciones no taxonómicas: "
              f"{s.get('relations_raw', 0)} (bruto) -> {s.get('relations_final', 0)} (filtrado)")
        off = s.get("relation_endpoints_off_backbone") or []
        if off:
            print(f"[build_ontology] AVISO: {len(off)} extremos de relación no están en el backbone "
                  f"taxonómico, p.ej. {off[:3]} — revisa nombres o añádelos a la taxonomía.")
    if s["roots_detected"] and s["roots_detected"] != ([root] if root else []):
        print(f"[build_ontology] AVISO: raíces detectadas {s['roots_detected']} "
              f"(esperada: {root!r}) — revisa nodos huérfanos de la cima.")
    if s["has_cycles"]:
        print(f"[build_ontology] AVISO: ciclo detectado, p.ej. {' -> '.join(s['example_cycle'])}")
    print(f"[build_ontology] escrito en {args.out}")


if __name__ == "__main__":
    main()
