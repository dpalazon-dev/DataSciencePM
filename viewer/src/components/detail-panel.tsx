import { ArrowLeft, ArrowRight, TriangleAlert } from "lucide-react"

import { WeightMeter } from "@/components/weight-meter"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import {
  childrenOf,
  depthOf,
  maxEdgeWeight,
  offBackbone,
  parentsOf,
  pathToRoot,
  relationsOf,
  subtreeSizeOf,
} from "@/lib/ontology"

interface DetailPanelProps {
  node: string | null
  onNavigate: (node: string) => void
}

export function DetailPanel({ node, onNavigate }: DetailPanelProps) {
  if (!node) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <p className="max-w-56 text-sm text-ink-muted">
          Select a concept to see its parents, children and typed relations.
        </p>
      </div>
    )
  }

  const path = pathToRoot(node)
  const parents = parentsOf(node)
  const children = childrenOf(node)
  const relations = relationsOf(node)
  const dangling = offBackbone.has(node)

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-hairline px-5 py-4">
        <nav aria-label="Path from root" className="mb-2 flex flex-wrap items-center gap-x-1 gap-y-0.5">
          {path.slice(0, -1).map((ancestor) => (
            <span key={ancestor} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onNavigate(ancestor)}
                className="rounded text-[11px] text-ink-muted underline-offset-2 hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {ancestor}
              </button>
              <span className="text-[11px] text-ink-muted" aria-hidden="true">
                /
              </span>
            </span>
          ))}
        </nav>

        <h2 className="text-lg leading-tight font-semibold text-ink">{node}</h2>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="tnum font-normal">
            depth {depthOf(node)}
          </Badge>
          {children.length > 0 && (
            <Badge variant="secondary" className="tnum font-normal">
              {subtreeSizeOf(node)} below
            </Badge>
          )}
          {parents.length > 1 && (
            <Badge variant="secondary" className="tnum font-normal">
              {parents.length} parents
            </Badge>
          )}
        </div>

        {dangling && (
          <p className="mt-3 flex gap-2 rounded-md bg-muted p-2.5 text-[11px] leading-relaxed text-ink-secondary">
            <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Named in a relation but absent from the taxonomy. Its is-a evidence is split
              across parents that are genuinely different categories, so it was left
              unmerged rather than forced.
            </span>
          </p>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <Section
          title={parents.length === 1 ? "Parent" : "Parents"}
          count={parents.length}
          hint="How many source documents place this concept under each parent."
        >
          {parents.map((p, index) => (
            <LinkRow
              key={p.node}
              label={p.node}
              weight={p.weight}
              primary={index === 0 && parents.length > 1}
              onClick={() => onNavigate(p.node)}
            />
          ))}
        </Section>

        {children.length > 0 && (
          <>
            <Separator className="my-4" />
            <Section title="Children" count={children.length}>
              {children.map((c) => (
                <LinkRow
                  key={c.node}
                  label={c.node}
                  weight={c.weight}
                  onClick={() => onNavigate(c.node)}
                />
              ))}
            </Section>
          </>
        )}

        {relations.length > 0 && (
          <>
            <Separator className="my-4" />
            <Section
              title="Typed relations"
              count={relations.length}
              hint="Non-taxonomic links — the heterarchy, kept separate from the is-a backbone."
            >
              {relations.map((r, index) => (
                <button
                  key={`${r.direction}-${r.relation}-${r.other}-${index}`}
                  type="button"
                  onClick={() => onNavigate(r.other)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {r.direction === "out" ? (
                    <ArrowRight className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  )}
                  <span className="shrink-0 text-[11px] text-ink-secondary italic">
                    {r.relation}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{r.other}</span>
                  <WeightMeter value={r.weight} max={maxEdgeWeight} showValue={false} />
                  <span className="tnum w-4 shrink-0 text-right text-[11px] text-ink-muted">
                    {r.weight}
                  </span>
                </button>
              ))}
            </Section>
          </>
        )}
      </div>
    </div>
  )
}

function Section({
  title,
  count,
  hint,
  children,
}: {
  title: string
  count: number
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="flex items-baseline gap-2 text-[11px] font-medium tracking-wide text-ink-secondary uppercase">
        {title}
        <span className="tnum text-ink-muted normal-case">{count}</span>
      </h3>
      {hint && <p className="mt-1 mb-2 text-[11px] leading-relaxed text-ink-muted">{hint}</p>}
      <div className={cn("space-y-0.5", !hint && "mt-2")}>{children}</div>
    </section>
  )
}

function LinkRow({
  label,
  weight,
  primary,
  onClick,
}: {
  label: string
  weight: number
  primary?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="min-w-0 flex-1 truncate text-sm text-ink">{label}</span>
      {primary && (
        <span className="shrink-0 text-[10px] text-ink-muted">best supported</span>
      )}
      <WeightMeter value={weight} max={maxEdgeWeight} />
    </button>
  )
}
