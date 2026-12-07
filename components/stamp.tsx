// components/stamp.tsx
// Boxed mono label for a status. The tone sets the shape: outline, blue outline, orange
// fill, ink fill or dotted. `dashed` marks a state that is still open to dispute.
// Used on every screen.
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { Tone } from "./status-meta"

const STAMP_TONE: Record<Tone, string> = {
  plain: "border-foreground text-foreground",
  chain: "border-primary text-primary",
  attention: "border-foreground bg-signal text-foreground",
  stop: "border-foreground bg-foreground text-background",
  void: "border-dotted border-muted-foreground text-muted-foreground",
}

interface StampProps {
  tone?: Tone
  dashed?: boolean
  className?: string
  children: ReactNode
}

export function Stamp({ tone = "plain", dashed = false, className, children }: StampProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center whitespace-nowrap border-[1.5px] px-1.5 py-0.5 font-mono text-sm uppercase leading-snug tracking-[0.06em]",
        STAMP_TONE[tone],
        dashed && "border-dashed",
        className,
      )}
    >
      {children}
    </span>
  )
}
