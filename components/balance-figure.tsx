// components/balance-figure.tsx
// One figure of a balance line (place it inside a <dl>): mono caption, large number and
// an optional unit. `source="chain"` marks a figure read from Concordium.
// Used by CustodyBalance on "/" and by "/owner/[account]".
import { cn } from "@/lib/utils"

interface BalanceFigureProps {
  label: string
  value: string | number
  unit?: string
  source?: "chain"
}

export function BalanceFigure({ label, value, unit, source }: BalanceFigureProps) {
  return (
    <div className="flex flex-col">
      <dt className="label-caps">{label}</dt>
      <dd className="text-3xl font-medium leading-tight">
        <span className={cn(source === "chain" && "on-chain")}>{value}</span>
        {unit && <span className="ml-1.5 font-mono text-sm font-normal">{unit}</span>}
      </dd>
    </div>
  )
}
