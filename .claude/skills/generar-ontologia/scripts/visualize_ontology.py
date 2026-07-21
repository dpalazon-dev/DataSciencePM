#!/usr/bin/env python3
"""
visualize_ontology.py — Renderiza una ontology.json como diagrama Mermaid y árbol
indentado en Markdown, para revisión humana rápida.

Uso:
  python visualize_ontology.py --ontology ontology.json --out-mmd o.mmd --out-md o.md
"""
import argparse
import json
from collections import defaultdict


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _adj(ont):
    adj = defaultdict(list)
    for e in ont["edges"]:
        adj[e["parent"]].append((e["child"], e["weight"]))
    for u in adj:
        adj[u].sort(key=lambda x: -x[1])  # más pesado primero
    return adj


def to_mermaid(ont):
    ids, lines = {}, ["flowchart TD"]

    def nid(label):
        if label not in ids:
            ids[label] = f"n{len(ids)}"
            safe = label.replace('"', "'")
            lines.append(f'    {ids[label]}["{safe}"]')
        return ids[label]

    for e in ont["edges"]:
        u, v = nid(e["parent"]), nid(e["child"])
        lines.append(f"    {u} -->|{e['weight']}| {v}")
    # relaciones no taxonómicas como aristas discontinuas etiquetadas
    for r in ont.get("relations", []):
        h, t = nid(r["head"]), nid(r["tail"])
        safe_rel = str(r["relation"]).replace('"', "'")
        lines.append(f"    {h} -.->|{safe_rel}| {t}")
    return "\n".join(lines)


def to_tree(ont):
    adj = _adj(ont)
    root = ont.get("root") or (ont["stats"].get("roots_detected") or [None])[0]
    out, seen = [], set()

    def walk(node, depth):
        if node in seen:
            out.append("  " * depth + f"- {node} ↩ (ya visto)")
            return
        seen.add(node)
        out.append("  " * depth + f"- {node}")
        for child, w in adj.get(node, []):
            walk(child, depth + 1)

    if root:
        walk(root, 0)
    # nodos no alcanzados desde la raíz (huérfanos de cima u otros componentes)
    for n in ont["nodes"]:
        if n not in seen:
            walk(n, 0)
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ontology", required=True)
    ap.add_argument("--out-mmd", default="ontology.mmd")
    ap.add_argument("--out-md", default="ontology.md")
    args = ap.parse_args()

    ont = load(args.ontology)
    with open(args.out_mmd, "w", encoding="utf-8") as f:
        f.write(to_mermaid(ont))
    tree = to_tree(ont)
    rels = ont.get("relations", [])
    with open(args.out_md, "w", encoding="utf-8") as f:
        f.write(f"# Ontología: {ont.get('root', '(sin raíz)')}\n\n")
        summary = f"{len(ont['nodes'])} nodos · {len(ont['edges'])} relaciones is-a"
        if rels:
            summary += f" · {len(rels)} relaciones no taxonómicas"
        f.write(summary + "\n\n")
        f.write("```mermaid\n")
        f.write(to_mermaid(ont))
        f.write("\n```\n\n## Árbol taxonómico (is-a)\n\n")
        f.write(tree + "\n")
        if rels:
            f.write("\n## Relaciones no taxonómicas (heterarquía)\n\n")
            for r in sorted(rels, key=lambda x: -x.get("weight", 0)):
                f.write(f"- {r['head']} —{r['relation']}→ {r['tail']}  (w={r.get('weight', 1)})\n")
    print(f"[visualize] Mermaid -> {args.out_mmd}")
    print(f"[visualize] Árbol Markdown -> {args.out_md}")


if __name__ == "__main__":
    main()
