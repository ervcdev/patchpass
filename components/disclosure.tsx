// components/disclosure.tsx
// Native <details> block (no JavaScript) with a chevron that turns when open.
// Used for "Raw passport" on "/pr/[id]" and "Show signed record" in StrikeRecord.
import { ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

export function Disclosure({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group border">
      <summary className="flex h-11 list-none items-center gap-2 px-3 font-mono text-sm uppercase tracking-[0.06em] [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 text-muted-foreground group-open:rotate-90" aria-hidden />
        {summary}
      </summary>
      <div className="flex flex-col gap-3 border-t p-3">{children}</div>
    </details>
  )
}

export function MonoBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto whitespace-pre-wrap break-all border-l-2 border-foreground pl-3 font-mono text-sm leading-relaxed">
      {children}
    </pre>
  )
}
