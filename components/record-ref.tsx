// components/record-ref.tsx
// A shortened address, hash or token that always declares where it comes from:
// "chain" (blue, solid underline) or "local" (dotted underline). Optional explorer
// link and copy button. Used wherever such a value is shown, on every screen.
import { ArrowUpRight } from "lucide-react"
import { shortId } from "@/lib/format"
import { cn } from "@/lib/utils"
import { CopyButton } from "./copy-button"

export type Source = "chain" | "local"

interface RecordRefProps {
  value: string
  source: Source
  href?: string
  label?: string
  head?: number
  tail?: number
  copy?: boolean
}

export function RecordRef({ value, source, href, label, head, tail, copy = false }: RecordRefProps) {
  const text = shortId(value, head, tail)
  const mark = source === "chain" ? "on-chain" : "local-record"
  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 font-mono text-sm">
      {label && <span className="text-muted-foreground">{label}</span>}
      <span className="sr-only">{source === "chain" ? "On-chain:" : "Local record:"}</span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={value}
          className={cn("inline-flex items-center gap-0.5 whitespace-nowrap hover:decoration-2", mark)}
        >
          {text}
          <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only">(opens the explorer in a new tab)</span>
        </a>
      ) : (
        <span title={value} className={cn("whitespace-nowrap", mark)}>
          {text}
        </span>
      )}
      {copy && <CopyButton value={value} />}
    </span>
  )
}
