// components/code-block.tsx
// Labelled code sample with a copy button. `wrap` breaks long lines instead of scrolling.
// Used on "/install" for the policy file and the passport.
import { cn } from "@/lib/utils"
import { CopyButton } from "./copy-button"

export function CodeBlock({ label, code, wrap = false }: { label: string; code: string; wrap?: boolean }) {
  return (
    <figure className="overflow-hidden border border-foreground bg-card">
      <figcaption className="flex h-10 items-center justify-between gap-3 border-b pl-3 pr-1.5 font-mono text-sm text-muted-foreground">
        <span className="truncate">{label}</span>
        <CopyButton value={code} />
      </figcaption>
      <pre
        tabIndex={0}
        className={cn(
          "overflow-x-auto p-3 font-mono text-sm leading-relaxed",
          wrap && "whitespace-pre-wrap wrap-anywhere",
        )}
      >
        <code>{code}</code>
      </pre>
    </figure>
  )
}
