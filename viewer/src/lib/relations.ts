import raw from "@/data/relations.json"

export type Family = "composition" | "use" | "comparison" | "sequence"

export interface Link {
  other: string
  relation: string
  family: Family
  direction: "out" | "in"
  weight: number
}

export interface RelationNode {
  branch: string | null
  degree: number
  out: number
  in: number
  families: Family[]
  component: number
}

export interface RelationGraph {
  familyOrder: Family[]
  familyOf: Record<string, Family>
  nodes: Record<string, RelationNode>
  adjacency: Record<string, Link[]>
  components: string[][]
  hubs: { node: string; degree: number }[]
  isolated: string[]
  stats: {
    relations: number
    connectedConcepts: number
    isolatedConcepts: number
    components: number
    largestComponent: number
    byFamily: Record<Family, number>
    byVerb: Record<string, number>
  }
}

export const relationGraph = raw as unknown as RelationGraph

export const FAMILY_LABEL: Record<Family, string> = {
  composition: "Composition",
  use: "Use",
  comparison: "Comparison",
  sequence: "Sequence",
}

/** Verbs folded into each family, for the legend. */
export const familyVerbs: Record<Family, string[]> = (() => {
  const out = { composition: [], use: [], comparison: [], sequence: [] } as Record<
    Family,
    string[]
  >
  for (const [verb, family] of Object.entries(relationGraph.familyOf)) {
    if (relationGraph.stats.byVerb[verb]) out[family].push(verb)
  }
  for (const list of Object.values(out)) list.sort()
  return out
})()

export const linksOf = (node: string): Link[] => relationGraph.adjacency[node] ?? []
export const hasRelations = (node: string) => linksOf(node).length > 0

export interface RingNode {
  node: string
  hop: number
  angle: number
  /** The ring-inward neighbour this node was reached through. */
  via: string | null
}

export interface RingEdge {
  from: string
  to: string
  relation: string
  family: Family
  weight: number
  /** True when `from -> to` is the direction the relation is asserted in. */
  forward: boolean
}

/**
 * Ego network of `focus`, breadth-first over the typed relations.
 *
 * Depth here is hop distance through relations, not taxonomic depth — that is
 * the whole point of reading the heterarchy as a graph. Ring 1 is placed evenly;
 * every outer ring places each node near the angle of the neighbour it was
 * reached through, so edges stay short and crossings stay low without a
 * force simulation.
 */
export function buildEgoNetwork(
  focus: string,
  rings: number,
  families: Set<Family>,
): { nodes: RingNode[]; edges: RingEdge[]; truncated: number } {
  const allowed = (l: Link) => families.has(l.family)

  const hop = new Map<string, number>([[focus, 0]])
  const via = new Map<string, string | null>([[focus, null]])
  const frontier: string[][] = [[focus]]

  for (let r = 1; r <= rings; r++) {
    const next: string[] = []
    for (const node of frontier[r - 1]) {
      for (const link of linksOf(node)) {
        if (!allowed(link) || hop.has(link.other)) continue
        hop.set(link.other, r)
        via.set(link.other, node)
        next.push(link.other)
      }
    }
    frontier.push(next)
  }

  // Every relation among the nodes on show, not just the ones BFS walked
  // through — otherwise siblings look unconnected when they are not.
  const present = new Set(hop.keys())
  const seen = new Set<string>()
  const edges: RingEdge[] = []
  for (const node of present) {
    for (const link of linksOf(node)) {
      if (!allowed(link) || !present.has(link.other)) continue
      const from = link.direction === "out" ? node : link.other
      const to = link.direction === "out" ? link.other : node
      const key = `${from}|${link.relation}|${to}`
      if (seen.has(key)) continue
      seen.add(key)
      edges.push({
        from,
        to,
        relation: link.relation,
        family: link.family,
        weight: link.weight,
        forward: true,
      })
    }
  }

  const angle = new Map<string, number>([[focus, 0]])
  const nodes: RingNode[] = [{ node: focus, hop: 0, angle: 0, via: null }]

  for (let r = 1; r < frontier.length; r++) {
    const ring = frontier[r]
    if (!ring.length) continue
    if (r === 1) {
      // Group by family so the first ring reads in blocks rather than at random.
      ring.sort((a, b) => {
        const la = linksOf(focus).find((l) => l.other === a)
        const lb = linksOf(focus).find((l) => l.other === b)
        const fa = relationGraph.familyOrder.indexOf(la?.family ?? "use")
        const fb = relationGraph.familyOrder.indexOf(lb?.family ?? "use")
        return fa - fb || a.localeCompare(b)
      })
      ring.forEach((node, i) => {
        const a = (i / ring.length) * Math.PI * 2 - Math.PI / 2
        angle.set(node, a)
        nodes.push({ node, hop: r, angle: a, via: focus })
      })
    } else {
      // Sort by the angle of the node each was reached through, then spread
      // evenly in that order: keeps edges short without letting labels collide.
      const withParentAngle = ring
        .map((node) => ({ node, base: angle.get(via.get(node)!) ?? 0 }))
        .sort((a, b) => a.base - b.base || a.node.localeCompare(b.node))
      withParentAngle.forEach(({ node }, i) => {
        const a = (i / withParentAngle.length) * Math.PI * 2 - Math.PI / 2
        angle.set(node, a)
        nodes.push({ node, hop: r, angle: a, via: via.get(node) ?? null })
      })
    }
  }

  // How much of this component is still out of reach at the current ring count.
  const component = relationGraph.components[relationGraph.nodes[focus]?.component ?? -1] ?? []
  const truncated = Math.max(0, component.length - present.size)

  return { nodes, edges, truncated }
}
