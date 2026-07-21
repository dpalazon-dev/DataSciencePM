import raw from "@/data/ontology.json"

export interface OntologyEdge {
  parent: string
  child: string
  weight: number
}

export interface OntologyRelation {
  head: string
  relation: string
  tail: string
  weight: number
}

export interface OntologyStats {
  n_subgraphs: number
  nodes_raw: number
  edges_raw: number
  nodes_final: number
  edges_final: number
  relations_raw?: number
  relations_final?: number
  relation_endpoints_off_backbone: string[]
  has_cycles: boolean
  roots_detected: string[]
}

export interface Ontology {
  root: string
  nodes: string[]
  edges: OntologyEdge[]
  relations: OntologyRelation[]
  stats: OntologyStats
}

export const ontology = raw as unknown as Ontology

export interface ChildLink {
  node: string
  weight: number
}

export interface RelationLink {
  /** `out` = this node is the head; `in` = this node is the tail. */
  direction: "out" | "in"
  relation: string
  other: string
  weight: number
}

const children = new Map<string, ChildLink[]>()
const parents = new Map<string, ChildLink[]>()
const relations = new Map<string, RelationLink[]>()

for (const { parent, child, weight } of ontology.edges) {
  if (!children.has(parent)) children.set(parent, [])
  if (!parents.has(child)) parents.set(child, [])
  children.get(parent)!.push({ node: child, weight })
  parents.get(child)!.push({ node: parent, weight })
}

// Heaviest first, then alphabetical: evidence leads, ties resolve stably.
const byWeightThenName = (a: ChildLink, b: ChildLink) =>
  b.weight - a.weight || a.node.localeCompare(b.node)
for (const list of children.values()) list.sort(byWeightThenName)
for (const list of parents.values()) list.sort(byWeightThenName)

for (const { head, relation, tail, weight } of ontology.relations) {
  if (!relations.has(head)) relations.set(head, [])
  if (!relations.has(tail)) relations.set(tail, [])
  relations.get(head)!.push({ direction: "out", relation, other: tail, weight })
  relations.get(tail)!.push({ direction: "in", relation, other: head, weight })
}
for (const list of relations.values()) {
  list.sort((a, b) => b.weight - a.weight || a.relation.localeCompare(b.relation))
}

export const childrenOf = (node: string): ChildLink[] => children.get(node) ?? []
export const parentsOf = (node: string): ChildLink[] => parents.get(node) ?? []
export const relationsOf = (node: string): RelationLink[] => relations.get(node) ?? []
export const isLeaf = (node: string) => childrenOf(node).length === 0

/**
 * Depth by breadth-first search from the root, so a node reachable by several
 * routes takes its shortest one. The graph is a DAG, not a tree: 20-odd nodes
 * have more than one parent.
 */
const depth = new Map<string, number>([[ontology.root, 0]])
{
  const queue = [ontology.root]
  while (queue.length) {
    const node = queue.shift()!
    const d = depth.get(node)!
    for (const { node: child } of childrenOf(node)) {
      if (!depth.has(child)) {
        depth.set(child, d + 1)
        queue.push(child)
      }
    }
  }
}

export const depthOf = (node: string) => depth.get(node) ?? 0
export const maxDepth = Math.max(...depth.values())

/** Distinct concepts reachable below a node — the size of what a row hides. */
const subtreeSize = new Map<string, number>()
function computeSubtreeSize(node: string, seen = new Set<string>()): number {
  const cached = subtreeSize.get(node)
  if (cached !== undefined) return cached
  if (seen.has(node)) return 0
  seen.add(node)
  const reachable = new Set<string>()
  for (const { node: child } of childrenOf(node)) {
    reachable.add(child)
    for (const d of descendantsOf(child)) reachable.add(d)
  }
  subtreeSize.set(node, reachable.size)
  return reachable.size
}

const descendantCache = new Map<string, Set<string>>()
function descendantsOf(node: string): Set<string> {
  const cached = descendantCache.get(node)
  if (cached) return cached
  const out = new Set<string>()
  descendantCache.set(node, out) // guards cycles
  for (const { node: child } of childrenOf(node)) {
    out.add(child)
    for (const d of descendantsOf(child)) out.add(d)
  }
  return out
}

export const subtreeSizeOf = (node: string) => computeSubtreeSize(node)

/**
 * The parent a node "belongs to" — best-supported, ties alphabetical. Under any
 * other parent the node is a cross-link: shown, but not auto-expanded, so a
 * multi-parent subtree is never silently duplicated down the tree.
 */
export const primaryParentOf = (node: string): string | null =>
  parentsOf(node)[0]?.node ?? null

export const hasMultipleParents = (node: string) => parentsOf(node).length > 1

/** Shortest route from the root, for breadcrumbs and search results. */
export function pathToRoot(node: string): string[] {
  const path = [node]
  const seen = new Set([node])
  let current = node
  while (current !== ontology.root) {
    const next = primaryParentOf(current)
    if (!next || seen.has(next)) break
    path.unshift(next)
    seen.add(next)
    current = next
  }
  return path
}

export const maxEdgeWeight = ontology.edges.reduce((m, e) => Math.max(m, e.weight), 0)

/** The six branches under the root, heaviest first. */
export const topCategories = childrenOf(ontology.root)

export interface SearchHit {
  node: string
  path: string[]
  /** Index of the match in the lowercased label; -1 when matched by ancestor. */
  matchIndex: number
}

export function searchNodes(query: string, limit = 60): SearchHit[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const hits: SearchHit[] = []
  for (const node of ontology.nodes) {
    const idx = node.toLowerCase().indexOf(q)
    if (idx !== -1) hits.push({ node, path: pathToRoot(node), matchIndex: idx })
  }
  // Prefix matches first, then shallower nodes, then alphabetical.
  hits.sort(
    (a, b) =>
      Number(a.matchIndex !== 0) - Number(b.matchIndex !== 0) ||
      depthOf(a.node) - depthOf(b.node) ||
      a.node.localeCompare(b.node),
  )
  return hits.slice(0, limit)
}

/** Flat rows for the table view — the WCAG-clean twin of the tree. */
export interface TableRow {
  node: string
  depth: number
  branch: string
  parents: string[]
  childCount: number
  relationCount: number
  weight: number
}

export const tableRows: TableRow[] = ontology.nodes
  .filter((n) => n !== ontology.root)
  .map((node) => {
    const path = pathToRoot(node)
    return {
      node,
      depth: depthOf(node),
      branch: path.length > 1 ? path[1] : "—",
      parents: parentsOf(node).map((p) => p.node),
      childCount: childrenOf(node).length,
      relationCount: relationsOf(node).length,
      weight: parentsOf(node)[0]?.weight ?? 0,
    }
  })
  .sort((a, b) => a.branch.localeCompare(b.branch) || a.depth - b.depth || a.node.localeCompare(b.node))

/** Concepts named in a relation but absent from the taxonomy — surfaced, not hidden. */
export const offBackbone = new Set(ontology.stats.relation_endpoints_off_backbone)

export interface TreeNode {
  name: string
  /** Weight of the edge from this node's parent. 0 for the root. */
  weight: number
  depth: number
  children?: TreeNode[]
}

/**
 * A spanning tree of the DAG: every concept is placed under its best-supported
 * parent only.
 *
 * Nested containment layouts need a tree — a concept drawn inside two zones at
 * once would double its area and misstate the size of both. The other parents
 * are not lost: they stay in `parentsOf` and are listed in the detail panel.
 */
export function buildSpanningTree(): TreeNode {
  const visit = (name: string, weight: number, depth: number): TreeNode => {
    const kids = childrenOf(name)
      .filter((k) => primaryParentOf(k.node) === name)
      .map((k) => visit(k.node, k.weight, depth + 1))
    return { name, weight, depth, children: kids.length ? kids : undefined }
  }
  return visit(ontology.root, 0, 0)
}
