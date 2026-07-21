import { useCallback, useEffect, useMemo, useState } from "react"
import { ChevronsDownUp, ListTree, Moon, Search, Spline, Sun, Table2, X } from "lucide-react"

import { DetailPanel } from "@/components/detail-panel"
import { RelationsView } from "@/components/relations-view"
import { SearchResults } from "@/components/search-results"
import { TableView } from "@/components/table-view"
import { TreeView } from "@/components/tree-view"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { maxDepth, ontology, pathToRoot } from "@/lib/ontology"

type ViewMode = "tree" | "relations" | "table"

export default function App() {
  const [horizon, setHorizon] = useState(2)
  const [overrides, setOverrides] = useState<Map<string, boolean>>(new Map())
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [view, setView] = useState<ViewMode>("tree")
  const [dark, setDark] = useState(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
  )

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  const handleToggle = useCallback((key: string, next: boolean) => {
    setOverrides((prev) => new Map(prev).set(key, next))
  }, [])

  /** Changing the horizon re-establishes it as the single source of openness. */
  const changeHorizon = useCallback((next: number) => {
    setHorizon(next)
    setOverrides(new Map())
  }, [])

  /** Selecting from search or the detail panel opens the path down to the node. */
  const selectAndReveal = useCallback((node: string) => {
    setSelected(node)
    const path = pathToRoot(node)
    setOverrides((prev) => {
      const next = new Map(prev)
      for (let i = 1; i < path.length; i++) {
        next.set(path.slice(1, i + 1).join("/"), true)
      }
      return next
    })
  }, [])

  const searching = query.trim().length > 0
  const stats = ontology.stats

  const depthOptions = useMemo(() => Array.from({ length: maxDepth }, (_, i) => i + 1), [])

  return (
    <TooltipProvider delay={200}>
      <div className="flex h-dvh flex-col bg-background">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline px-5 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-ink">{ontology.root}</h1>
            <p className="tnum text-[11px] text-ink-muted">
              {stats.nodes_final} concepts · {stats.edges_final} is-a edges ·{" "}
              {stats.relations_final ?? 0} typed relations · {stats.n_subgraphs} source documents
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDark((d) => !d)}
                    aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  />
                }
              >
                {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </TooltipTrigger>
              <TooltipContent side="bottom">{dark ? "Light theme" : "Dark theme"}</TooltipContent>
            </Tooltip>
          </div>
        </header>

        {/* One filter row, above everything it scopes. */}
        <div className="flex flex-wrap items-center gap-3 border-b border-hairline px-5 py-2.5">
          <div className="relative min-w-52 flex-1 sm:max-w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search concepts…"
              aria-label="Search concepts"
              className="h-8 pl-8 text-sm"
            />
            {searching && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded text-ink-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {view === "tree" && !searching && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] whitespace-nowrap text-ink-secondary">
                Depth shown
              </span>
              <ToggleGroup
                value={[String(horizon)]}
                onValueChange={(v) => v[0] && changeHorizon(Number(v[0]))}
                variant="outline"
                size="sm"
                aria-label="Depth horizon"
              >
                {depthOptions.map((d) => (
                  <ToggleGroupItem key={d} value={String(d)} className="tnum h-8 w-8 text-xs">
                    {d}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1.5 text-xs"
                      onClick={() => changeHorizon(1)}
                    />
                  }
                >
                  <ChevronsDownUp className="size-3.5" />
                  Collapse
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  Reset to the top level and drop manual expansions
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          <ToggleGroup
            value={[view]}
            onValueChange={(v) => v[0] && setView(v[0] as ViewMode)}
            variant="outline"
            size="sm"
            className="ml-auto"
            aria-label="View mode"
          >
            <ToggleGroupItem value="tree" className="h-8 gap-1.5 px-2.5 text-xs">
              <ListTree className="size-3.5" />
              Tree
            </ToggleGroupItem>
            <ToggleGroupItem value="relations" className="h-8 gap-1.5 px-2.5 text-xs">
              <Spline className="size-3.5" />
              Relations
            </ToggleGroupItem>
            <ToggleGroupItem value="table" className="h-8 gap-1.5 px-2.5 text-xs">
              <Table2 className="size-3.5" />
              Table
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <main className="flex min-h-0 flex-1">
          <section
            className={cn(
              "min-w-0 flex-1",
              view === "relations" ? "overflow-hidden" : "overflow-auto px-2 py-3",
            )}
            aria-label={
              view === "relations"
                ? "Typed relations"
                : view === "tree"
                  ? "Taxonomy tree"
                  : "Concept table"
            }
          >
            {view === "relations" ? (
              <RelationsView query={query} selected={selected} onSelect={selectAndReveal} />
            ) : view === "table" ? (
              <TableView query={query} selected={selected} onSelect={setSelected} />
            ) : searching ? (
              <SearchResults query={query} selected={selected} onSelect={selectAndReveal} />
            ) : (
              <TreeView
                horizon={horizon}
                overrides={overrides}
                onToggle={handleToggle}
                selected={selected}
                onSelect={setSelected}
              />
            )}
          </section>

          <Separator orientation="vertical" className="hidden lg:block" />

          <aside
            className="hidden w-88 shrink-0 bg-card lg:block xl:w-96"
            aria-label="Concept detail"
          >
            <DetailPanel node={selected} onNavigate={selectAndReveal} />
          </aside>
        </main>
      </div>
    </TooltipProvider>
  )
}

