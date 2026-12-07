// components/empty-entry.tsx
// Dashed placeholder for an entry the ledger does not hold: unknown page, owner or agent.
// Used by app/not-found.tsx, "/owner/[account]" and "/agent/[token]".
import type { ReactNode } from "react"

export function EmptyEntry({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 border border-dashed border-muted-foreground px-6 py-12 md:px-10">
      <h1 className="text-4xl font-medium leading-tight tracking-tight text-balance">{title}</h1>
      {children}
    </div>
  )
}
