import { Fragment, useCallback, useMemo } from "react"
import { ChevronRight, CornerDownRight } from "lucide-react"

import { WeightMeter } from "@/components/weight-meter"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  childrenOf,
  hasMultipleParents,
  maxEdgeWeight,
  ontology,
  parentsOf,
  primaryParentOf,
  subtreeSizeOf,
} from "@/lib/ontology"

interface TreeViewProps {
  /** Auto-expand horizon: every node shallower than this opens by default. */
  horizon: number
  /** Per-node overrides, keyed by path, layered on top of the horizon. */
  overrides: Map<string, boolean>
  onToggle: (key: string, next: boolean) => void
  selected: string | null
  onSelect: (node: string) => void
}

export function TreeView({ horizon, overrides, onToggle, selected, onSelect }: TreeViewProps) {
  const roots = useMemo(() => childrenOf(ontology.root), [])

  return (
    <ul role="tree" aria-label="Ontology taxonomy" className="space-y-0.5">
      {roots.map(({ node, weight }) => (
        <TreeBranch
          key={node}
          node={node}
          parent={ontology.root}
          weight={weight}
          depth={1}
          pathKey={node}
          horizon={horizon}
          overrides={overrides}
          onToggle={onToggle}
          selected={selected}
          onSelect={onSelect}
        />
      ))}
    </ul>
  )
}

interface TreeBranchProps extends TreeViewProps {
  node: string
  parent: string
  weight: number
  depth: number
  pathKey: string
}

function TreeBranch({
  node,
  parent,
  weight,
  depth,
  pathKey,
  horizon,
  overrides,
  onToggle,
  selected,
  onSelect,
}: TreeBranchProps) {
  const kids = childrenOf(node)
  const expandable = kids.length > 0

  // A concept with several parents renders in full under its best-supported one
  // and as a cross-link elsewhere, so no subtree is silently duplicated.
  const isCrossLink = hasMultipleParents(node) && primaryParentOf(node) !== parent

  const defaultOpen = expandable && depth < horizon && !isCrossLink
  const isOpen = overrides.get(pathKey) ?? defaultOpen

  const handleToggle = useCallback(() => {
    if (expandable) onToggle(pathKey, !isOpen)
  }, [expandable, isOpen, onToggle, pathKey])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!expandable) return
    if (event.key === "ArrowRight" && !isOpen) {
      event.preventDefault()
      onToggle(pathKey, true)
    } else if (event.key === "ArrowLeft" && isOpen) {
      event.preventDefault()
      onToggle(pathKey, false)
    }
  }

  const isSelected = selected === node

  return (
    <li role="none">
      <div
        role="treeitem"
        aria-expanded={expandable ? isOpen : undefined}
        aria-level={depth}
        aria-selected={isSelected}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onClick={() => onSelect(node)}
        className={cn(
          "group flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md pr-2 transition-colors",
          "hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          isSelected && "bg-accent hover:bg-accent",
        )}
        style={{ paddingLeft: `${(depth - 1) * 18 + 4}px` }}
      >
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            handleToggle()
          }}
          aria-label={expandable ? (isOpen ? `Collapse ${node}` : `Expand ${node}`) : undefined}
          tabIndex={-1}
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded",
            expandable ? "text-ink-muted hover:text-ink" : "pointer-events-none opacity-0",
          )}
        >
          <ChevronRight
            className={cn("size-4 transition-transform", isOpen && "rotate-90")}
            aria-hidden="true"
          />
        </button>

        {isCrossLink && (
          <Tooltip>
            <TooltipTrigger
              render={<span className="flex shrink-0 items-center" />}
              aria-label="Also appears under another parent"
            >
              <CornerDownRight className="size-3.5 text-ink-muted" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent side="top">
              Cross-link. Primary location: {primaryParentOf(node)}
            </TooltipContent>
          </Tooltip>
        )}

        <span
          className={cn(
            "min-w-0 flex-1 truncate text-sm",
            isSelected ? "font-medium text-accent-foreground" : "text-ink",
          )}
          title={node}
        >
          {node}
        </span>

        {expandable && !isOpen && (
          <span className="tnum shrink-0 text-[11px] text-ink-muted">
            {subtreeSizeOf(node)}
          </span>
        )}

        {hasMultipleParents(node) && (
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="tnum shrink-0 rounded border border-hairline px-1 text-[10px] leading-4 text-ink-muted" />
              }
            >
              {parentsOf(node).length}p
            </TooltipTrigger>
            <TooltipContent side="top">
              <span className="block max-w-56">
                Sits under {parentsOf(node).length} parents:{" "}
                {parentsOf(node).map((p) => p.node).join(", ")}
              </span>
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger render={<span className="shrink-0" />}>
            <WeightMeter value={weight} max={maxEdgeWeight} />
          </TooltipTrigger>
          <TooltipContent side="left">
            {weight} source {weight === 1 ? "document places" : "documents place"} this under{" "}
            {parent}
          </TooltipContent>
        </Tooltip>
      </div>

      {expandable && isOpen && (
        <ul role="group" className="space-y-0.5">
          {kids.map((kid) => (
            <Fragment key={`${pathKey}/${kid.node}`}>
              <TreeBranch
                node={kid.node}
                parent={node}
                weight={kid.weight}
                depth={depth + 1}
                pathKey={`${pathKey}/${kid.node}`}
                horizon={horizon}
                overrides={overrides}
                onToggle={onToggle}
                selected={selected}
                onSelect={onSelect}
              />
            </Fragment>
          ))}
        </ul>
      )}
    </li>
  )
}
