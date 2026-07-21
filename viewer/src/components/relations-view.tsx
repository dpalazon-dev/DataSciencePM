import { useMemo, useState } from "react"
import { ArrowRight, Shuffle } from "lucide-react"

import { WeightMeter } from "@/components/weight-meter"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ontology } from "@/lib/ontology"
import {
  familyVerbs,
  FAMILY_LABEL,
  relationGraph,
  type Family,
} from "@/lib/relations"

type SortKey = "weight" | "verb" | "head"

interface Row {
  head: string
  relation: string
  tail: string
  family: Family
  weight: number
  headBranch: string | null
  tailBranch: string | null
  crosses: boolean
}

const rows: Row[] = ontology.relations
  .map((r) => {
    const headBranch = relationGraph.nodes[r.head]?.branch ?? null
    const tailBranch = relationGraph.nodes[r.tail]?.branch ?? null
    return {
      head: r.head,
      relation: r.relation,
      tail: r.tail,
      family: relationGraph.familyOf[r.relation],
      weight: r.weight,
      headBranch,
      tailBranch,
      crosses: Boolean(headBranch && tailBranch && headBranch !== tailBranch),
    }
  })
  .sort((a, b) => b.weight - a.weight || a.head.localeCompare(b.head))

const maxWeight = Math.max(...rows.map((r) => r.weight))
const crossingCount = rows.filter((r) => r.crosses).length

interface Props {
  query: string
  selected: string | null
  onSelect: (node: string) => void
}

/**
 * The 93 typed relations as a table.
 *
 * A table rather than a node-link diagram, because that is what this data is:
 * 56% of the concepts carry no relation at all, the graph falls into 13
 * components whose two largest never touch, and 70 of the 93 relations stay
 * inside a single branch. There is no network here to browse as a network — the
 * is-a backbone is a hierarchy and the tree already shows it.
 *
 * What a graph would have been for is the 23 relations that cross the taxonomy.
 * Twenty-three items is a list.
 */
export function RelationsView({ query, selected, onSelect }: Props) {
  const [families, setFamilies] = useState<Set<Family>>(
    () => new Set(relationGraph.familyOrder),
  )
  const [crossOnly, setCrossOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>("weight")

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    let out = rows.filter((r) => families.has(r.family))
    if (crossOnly) out = out.filter((r) => r.crosses)
    if (q) {
      out = out.filter(
        (r) =>
          r.head.toLowerCase().includes(q) ||
          r.tail.toLowerCase().includes(q) ||
          r.relation.toLowerCase().includes(q),
      )
    }
    const sorted = [...out]
    if (sort === "verb") {
      sorted.sort(
        (a, b) =>
          relationGraph.familyOrder.indexOf(a.family) -
            relationGraph.familyOrder.indexOf(b.family) ||
          a.relation.localeCompare(b.relation) ||
          b.weight - a.weight,
      )
    } else if (sort === "head") {
      sorted.sort((a, b) => a.head.localeCompare(b.head) || b.weight - a.weight)
    }
    return sorted
  }, [families, crossOnly, query, sort])

  const toggleFamily = (f: Family) =>
    setFamilies((prev) => {
      const next = new Set(prev)
      if (next.has(f) && next.size > 1) next.delete(f)
      else next.add(f)
      return next
    })

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline px-4 py-2">
        {relationGraph.familyOrder.map((f) => {
          const on = families.has(f)
          return (
            <button
              key={f}
              type="button"
              onClick={() => toggleFamily(f)}
              aria-pressed={on}
              title={familyVerbs[f].join(" · ")}
              className={cn(
                "flex items-center gap-2 rounded px-1 text-[11px] transition-opacity",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                on ? "opacity-100" : "opacity-35",
              )}
            >
              <span className={cn("size-2 rounded-full", `bg-family-${f}`)} aria-hidden />
              <span className="text-ink">{FAMILY_LABEL[f]}</span>
              <span className="tnum text-ink-muted">
                {relationGraph.stats.byFamily[f] ?? 0}
              </span>
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => setCrossOnly((v) => !v)}
          aria-pressed={crossOnly}
          className={cn(
            "ml-2 flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] transition-colors",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            crossOnly
              ? "border-transparent bg-accent text-accent-foreground"
              : "border-hairline text-ink-secondary hover:text-ink",
          )}
        >
          <Shuffle className="size-3" aria-hidden />
          Crosses branches
          <span className="tnum">{crossingCount}</span>
        </button>

        <span className="ml-auto tnum text-[11px] text-ink-muted">
          {visible.length} of {rows.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">
            Every typed relation in the ontology, with its family, the branches it
            connects, and how many source documents assert it.
          </caption>
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-rule text-left">
              <Th className="w-[28%]" sortable active={sort === "head"} onClick={() => setSort("head")}>
                From
              </Th>
              <Th className="w-[16%]" sortable active={sort === "verb"} onClick={() => setSort("verb")}>
                Relation
              </Th>
              <Th className="w-[28%]">To</Th>
              <Th className="w-[16%]">Branches</Th>
              <Th
                className="w-24"
                sortable
                active={sort === "weight"}
                onClick={() => setSort("weight")}
              >
                Evidence
              </Th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr
                key={`${r.head}|${r.relation}|${r.tail}|${i}`}
                className={cn(
                  "border-b border-hairline last:border-0",
                  (selected === r.head || selected === r.tail) && "bg-accent",
                )}
              >
                <Td>
                  <Concept name={r.head} onSelect={onSelect} />
                </Td>
                <Td>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={cn("size-2 shrink-0 rounded-full", `bg-family-${r.family}`)}
                      aria-hidden
                    />
                    <span className="text-ink-secondary italic">{r.relation}</span>
                  </span>
                </Td>
                <Td>
                  <span className="flex items-center gap-1.5">
                    <ArrowRight className="size-3 shrink-0 text-ink-muted" aria-hidden />
                    <Concept name={r.tail} onSelect={onSelect} />
                  </span>
                </Td>
                <Td>
                  {r.crosses ? (
                    <Badge variant="secondary" className="font-normal" title={`${r.headBranch} → ${r.tailBranch}`}>
                      {short(r.headBranch)} → {short(r.tailBranch)}
                    </Badge>
                  ) : (
                    <span className="text-[11px] text-ink-muted">{short(r.headBranch)}</span>
                  )}
                </Td>
                <Td>
                  <WeightMeter value={r.weight} max={maxWeight} />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>

        {visible.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-ink-muted">
            No relation matches the current filters.
          </p>
        )}
      </div>

      <p className="border-t border-hairline px-4 py-2 text-[11px] text-ink-muted">
        {rows.length} typed relations over {relationGraph.stats.connectedConcepts} concepts —
        the other {relationGraph.stats.isolatedConcepts} sit in the taxonomy alone. They fall
        into {relationGraph.stats.components} disconnected clusters; the two largest, around
        CRISP-DM and around CRISP-ML(Q), never meet.
      </p>
    </div>
  )
}

function Concept({ name, onSelect }: { name: string; onSelect: (n: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(name)}
      className="truncate rounded text-left text-ink underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {name}
    </button>
  )
}

function Th({
  children,
  className,
  sortable,
  active,
  onClick,
}: {
  children: React.ReactNode
  className?: string
  sortable?: boolean
  active?: boolean
  onClick?: () => void
}) {
  return (
    <th
      scope="col"
      aria-sort={sortable ? (active ? "descending" : "none") : undefined}
      className={cn(
        "px-3 py-2 text-[11px] font-medium tracking-wide uppercase",
        active ? "text-ink" : "text-ink-secondary",
        className,
      )}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onClick}
          className="rounded hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {children}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("truncate px-3 py-1.5", className)}>{children}</td>
}

function short(branch: string | null) {
  if (!branch) return "—"
  return branch
    .replace("Agile and Iterative Methods", "Agile")
    .replace("AI and ML Project Management", "AI/ML")
    .replace("Life Cycle Models", "Life Cycle")
    .replace("Project Practices", "Practices")
    .replace("Teams and Roles", "Teams")
    .replace("Product Management", "Product")
}
