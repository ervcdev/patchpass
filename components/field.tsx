// components/field.tsx
// One ruled label/value row of a record (place it inside a <dl>): label on the left,
// value on the right. Used by every record section and by StrikeRecord.
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function Field({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t py-2", className)}>
      <dt className="first-letter:uppercase">{label}</dt>
      <dd className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-2 gap-y-1 text-right">{children}</dd>
    </div>
  )
}
