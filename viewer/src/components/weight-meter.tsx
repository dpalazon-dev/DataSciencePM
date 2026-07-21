import { cn } from "@/lib/utils"

interface WeightMeterProps {
  value: number
  max: number
  className?: string
  /** Hide the numeral where a neighbouring column already carries it. */
  showValue?: boolean
}

/**
 * Evidence weight for one is-a edge: how many source documents place this
 * concept under that parent.
 *
 * A meter, not a bar chart — one ratio against a limit. Track and fill are steps
 * of the same blue ramp, so the state reads across the whole bar. The numeral is
 * always rendered: a tooltip may enhance a value, never gate it.
 */
export function WeightMeter({ value, max, className, showValue = true }: WeightMeterProps) {
  // Floor the fill so weight 1 stays visible rather than collapsing to nothing.
  const fraction = max > 0 ? Math.max(0.08, Math.min(1, value / max)) : 0

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className="relative block h-1.5 w-10 shrink-0 overflow-hidden rounded-full bg-seq-100"
        aria-hidden="true"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-seq-450"
          style={{ width: `${fraction * 100}%` }}
        />
      </span>
      {showValue && (
        <span className="tnum w-4 text-right text-[11px] leading-none text-ink-muted">
          {value}
        </span>
      )}
    </span>
  )
}
