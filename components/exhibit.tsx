// components/exhibit.tsx
// One numbered entry of an ordered list: italic number, body, and an optional margin
// column for status and provenance notes. Place it inside an <ol>.
// Used by Exhibits, CheckTimeline, VerifySteps and "/install".
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ExhibitProps {
  number: number
  title?: string
  as?: "h2" | "h3"
  muted?: boolean
  margin?: ReactNode
  children: ReactNode
}

export function Exhibit({ number, title, as: Heading = "h3", muted = false, margin, children }: ExhibitProps) {
  return (
    <li
      className={cn(
        "grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b py-3.5",
        margin && "lg:grid-cols-[2.25rem_minmax(0,1fr)_15rem]",
      )}
    >
      <span aria-hidden className="text-2xl italic leading-tight text-muted-foreground">
        {number}
      </span>
      <div className={cn("flex min-w-0 flex-col gap-1.5", muted && "text-muted-foreground")}>
        {title && <Heading className="text-xl font-medium leading-snug">{title}</Heading>}
        {children}
      </div>
      {margin && (
        <div className="col-start-2 flex min-w-0 flex-col items-start gap-1.5 font-mono text-sm lg:col-start-3 lg:border-l lg:pl-3">
          {margin}
        </div>
      )}
    </li>
  )
}
