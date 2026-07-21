import { useMemo } from "react"

import { WeightMeter } from "@/components/weight-meter"
import { maxEdgeWeight, parentsOf, searchNodes } from "@/lib/ontology"
import { cn } from "@/lib/utils"

interface SearchResultsProps {
  query: string
  selected: string | null
  onSelect: (node: string) => void
}

/**
 * Search replaces the tree rather than filtering it in place: a filtered tree
 * either hides matches whose ancestors do not match, or keeps non-matching
 * ancestors as noise. A flat hit list with the full path avoids both.
 */
export function SearchResults({ query, selected, onSelect }: SearchResultsProps) {
  const hits = useMemo(() => searchNodes(query), [query])

  if (hits.length === 0) {
    return (
      <p className="px-3 py-8 text-center text-sm text-ink-muted">
        No concept matches “{query}”.
      </p>
    )
  }

  return (
    <>
      <p className="px-3 pb-2 text-[11px] text-ink-muted">
        {hits.length} {hits.length === 1 ? "concept" : "concepts"} matching “{query}”
      </p>
      <ul className="space-y-0.5">
        {hits.map(({ node, path, matchIndex }) => {
          const weight = parentsOf(node)[0]?.weight ?? 0
          return (
            <li key={node}>
              <button
                type="button"
                onClick={() => onSelect(node)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left transition-colors",
                  "hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  selected === node && "bg-accent",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">
                    <Highlight text={node} start={matchIndex} length={query.trim().length} />
                  </span>
                  <span className="block truncate text-[11px] text-ink-muted">
                    {path.slice(0, -1).join(" / ")}
                  </span>
                </span>
                <WeightMeter value={weight} max={maxEdgeWeight} />
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Highlight({ text, start, length }: { text: string; start: number; length: number }) {
  if (start < 0 || length === 0) return <>{text}</>
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-seq-100 px-0.5 text-ink">
        {text.slice(start, start + length)}
      </mark>
      {text.slice(start + length)}
    </>
  )
}
