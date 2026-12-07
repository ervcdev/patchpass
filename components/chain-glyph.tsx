// components/chain-glyph.tsx
// The evidence chain at a glance: one cell per check, in order. Solid = passed, orange =
// needs attention, struck = failed, dotted = not evaluated. Used in the ledger rows on "/",
// beside each exhibit on "/pr/[id]" and in the footer legend.
import type { StepStatus } from "@/lib/contracts"
import { cn } from "@/lib/utils"

const CELL: Record<StepStatus, string> = {
  pass: "border-foreground bg-foreground",
  warn: "border-foreground bg-signal",
  fail: "border-foreground cell-struck",
  skipped: "border-dotted border-muted-foreground",
}

const COUNT_LABEL: [StepStatus, string][] = [
  ["pass", "passed"],
  ["warn", "need attention"],
  ["fail", "failed"],
  ["skipped", "not evaluated"],
]

export function ChainCell({ status }: { status: StepStatus }) {
  return <span aria-hidden className={cn("block h-4 w-2.5 shrink-0 border-[1.5px]", CELL[status])} />
}

export function ChainGlyph({ statuses, className }: { statuses: StepStatus[]; className?: string }) {
  const summary = COUNT_LABEL.map(([status, label]) => {
    const count = statuses.filter((s) => s === status).length
    return count > 0 ? `${count} ${label}` : null
  })
    .filter(Boolean)
    .join(", ")
  return (
    <span
      role="img"
      aria-label={`${statuses.length} checks: ${summary}`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {statuses.map((status, index) => (
        <ChainCell key={index} status={status} />
      ))}
    </span>
  )
}
