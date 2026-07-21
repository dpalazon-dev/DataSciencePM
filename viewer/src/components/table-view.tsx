import { useMemo } from "react"

import { WeightMeter } from "@/components/weight-meter"
import { maxEdgeWeight, tableRows } from "@/lib/ontology"
import { cn } from "@/lib/utils"

interface TableViewProps {
  query: string
  selected: string | null
  onSelect: (node: string) => void
}

/**
 * The table twin of the tree. Every value the tree encodes visually is here as
 * text, so nothing is reachable only through colour, position or hover.
 */
export function TableView({ query, selected, onSelect }: TableViewProps) {
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tableRows
    return tableRows.filter(
      (r) => r.node.toLowerCase().includes(q) || r.branch.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">
        Every concept in the ontology with its branch, depth, parents, children and
        evidence weight.
      </caption>
      <thead className="sticky top-0 z-10 bg-card">
        <tr className="border-b border-rule text-left">
          <Th className="w-[34%]">Concept</Th>
          <Th className="w-[22%]">Branch</Th>
          <Th className="w-12 text-right">Depth</Th>
          <Th className="w-[22%]">Parents</Th>
          <Th className="w-14 text-right">Children</Th>
          <Th className="w-24">Evidence</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.node}
            onClick={() => onSelect(row.node)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onSelect(row.node)
              }
            }}
            className={cn(
              "cursor-pointer border-b border-hairline transition-colors last:border-0",
              "hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected === row.node && "bg-accent",
            )}
          >
            <Td className="font-medium text-ink">{row.node}</Td>
            <Td className="text-ink-secondary">{row.branch}</Td>
            <Td className="tnum text-right text-ink-muted">{row.depth}</Td>
            <Td className="text-ink-secondary">
              {row.parents.length > 1 ? (
                <span title={row.parents.join(", ")}>
                  {row.parents[0]}{" "}
                  <span className="tnum text-ink-muted">+{row.parents.length - 1}</span>
                </span>
              ) : (
                (row.parents[0] ?? "—")
              )}
            </Td>
            <Td className="tnum text-right text-ink-muted">{row.childCount || "—"}</Td>
            <Td>
              <WeightMeter value={row.weight} max={maxEdgeWeight} />
            </Td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        "px-3 py-2 text-[11px] font-medium tracking-wide text-ink-secondary uppercase",
        className,
      )}
    >
      {children}
    </th>
  )
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("truncate px-3 py-2", className)}>{children}</td>
}
