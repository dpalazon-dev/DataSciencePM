#!/usr/bin/env python3
"""The typed-relation graph, prepared for ego-ring rendering.

Reads  ontology/ontology.json
Writes ontology/relations.json

The is-a backbone is a hierarchy and renders as one however you draw it. The
heterarchy — the typed relations — is the part that is actually a graph, and it
has a very different shape: only 84 of the 192 concepts carry any relation, and
the degree distribution is dominated by a handful of hubs.

This script does not compute positions. Ego rings are laid out per focus, which
is cheap. What it does compute, once, is everything a renderer should not be
re-deriving on every frame:

- the typed adjacency, both directions, from each concept's point of view
- the mapping from 10 relation verbs to 4 semantic families, because 10 colours
  cannot pass a colour-vision check and 4 can
- connected components, which bound how far any focus can walk
- degree and hub ranking, which decide sensible entry points
"""

from __future__ import annotations

import json
from collections import Counter, defaultdict, deque
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC = ROOT_DIR / "ontology" / "ontology.json"
OUT = ROOT_DIR / "ontology" / "relations.json"

# 10 verbs -> 4 families. Four categorical hues clear the all-pairs colour-vision
# gate in both light and dark; ten do not, and no ordering of ten would. The exact
# verb is never lost — it rides the edge as a label.
FAMILY = {
    "has phase": "composition",
    "part of": "composition",
    "uses": "use",
    "performed by": "use",
    "produces": "use",
    "applies to": "use",
    "compares with": "comparison",
    "alternative to": "comparison",
    "precedes": "sequence",
    "causes": "sequence",
    "requires": "use",
    "extends": "comparison",
    "prevents": "sequence",
    "also known as": "comparison",
}
FAMILY_ORDER = ["composition", "use", "comparison", "sequence"]


def main() -> None:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    root = data["root"]
    relations = data["relations"]

    parents = defaultdict(list)
    for e in data["edges"]:
        parents[e["child"]].append(e["parent"])

    def branch_of(node: str) -> str | None:
        """The first-level category a concept sits under."""
        seen, queue = {node}, deque([node])
        while queue:
            current = queue.popleft()
            for p in parents.get(current, []):
                if p == root:
                    return current if current != root else None
                if p not in seen:
                    seen.add(p)
                    queue.append(p)
            if current != node:
                node = current
        return None

    branch = {}
    for n in data["nodes"]:
        cur, guard = n, 0
        while cur and cur != root and guard < 20:
            ps = parents.get(cur, [])
            if not ps:
                cur = None
                break
            if root in ps:
                break
            cur = ps[0]
            guard += 1
        branch[n] = cur if cur and cur != root else None

    unknown_verbs = sorted({r["relation"] for r in relations} - FAMILY.keys())
    if unknown_verbs:
        raise SystemExit(f"relation verbs with no family: {unknown_verbs}")

    adjacency: dict[str, list[dict]] = defaultdict(list)
    for r in relations:
        fam = FAMILY[r["relation"]]
        adjacency[r["head"]].append({
            "other": r["tail"], "relation": r["relation"], "family": fam,
            "direction": "out", "weight": r["weight"],
        })
        adjacency[r["tail"]].append({
            "other": r["head"], "relation": r["relation"], "family": fam,
            "direction": "in", "weight": r["weight"],
        })
    for links in adjacency.values():
        links.sort(key=lambda l: (-l["weight"], l["relation"], l["other"]))

    # Connected components over the undirected relation graph.
    components: list[list[str]] = []
    unseen = set(adjacency)
    while unseen:
        start = min(unseen)
        comp, queue = [], deque([start])
        unseen.discard(start)
        while queue:
            current = queue.popleft()
            comp.append(current)
            for link in adjacency[current]:
                if link["other"] in unseen:
                    unseen.discard(link["other"])
                    queue.append(link["other"])
        components.append(sorted(comp))
    components.sort(key=len, reverse=True)
    component_of = {n: i for i, comp in enumerate(components) for n in comp}

    nodes_out = {}
    for n in sorted(adjacency):
        links = adjacency[n]
        nodes_out[n] = {
            "branch": branch.get(n),
            "degree": len(links),
            "out": sum(1 for l in links if l["direction"] == "out"),
            "in": sum(1 for l in links if l["direction"] == "in"),
            "families": sorted({l["family"] for l in links}),
            "component": component_of[n],
        }

    hubs = sorted(nodes_out.items(), key=lambda kv: (-kv[1]["degree"], kv[0]))
    isolated = sorted(set(data["nodes"]) - set(adjacency))

    payload = {
        "familyOrder": FAMILY_ORDER,
        "familyOf": FAMILY,
        "nodes": nodes_out,
        "adjacency": {k: adjacency[k] for k in sorted(adjacency)},
        "components": components,
        "hubs": [{"node": n, "degree": d["degree"]} for n, d in hubs[:20]],
        "isolated": isolated,
        "stats": {
            "relations": len(relations),
            "connectedConcepts": len(adjacency),
            "isolatedConcepts": len(isolated),
            "components": len(components),
            "largestComponent": len(components[0]) if components else 0,
            "byFamily": dict(Counter(FAMILY[r["relation"]] for r in relations)),
            "byVerb": dict(Counter(r["relation"] for r in relations)),
        },
    }
    OUT.write_text(json.dumps(payload, indent=1, ensure_ascii=False), encoding="utf-8")

    s = payload["stats"]
    print(f"[build_relation_graph] {s['relations']} relations over {s['connectedConcepts']} concepts")
    print(f"  families: " + ", ".join(f"{k} {v}" for k, v in sorted(s["byFamily"].items())))
    print(f"  components: {s['components']}  (largest {s['largestComponent']})")
    for i, comp in enumerate(components[:6]):
        print(f"    #{i}  {len(comp):>3}  {', '.join(comp[:4])}{' …' if len(comp) > 4 else ''}")
    if len(components) > 6:
        print(f"    … and {len(components) - 6} more")
    print(f"  isolated (taxonomy only): {s['isolatedConcepts']}")
    print(f"  top hubs: " + ", ".join(f"{h['node']} ({h['degree']})" for h in payload["hubs"][:5]))
    print(f"[build_relation_graph] written to {OUT}")


if __name__ == "__main__":
    main()
