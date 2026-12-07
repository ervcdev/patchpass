// components/copy-button.tsx
// Client component: copies a value to the clipboard and shows "Copied" for 1.5 s.
// Used inside RecordRef, CodeBlock and the owner header.
"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

/** Used when the browser denies navigator.clipboard, e.g. inside an embedded preview frame. */
function copyWithSelection(value: string): boolean {
  const field = document.createElement("textarea")
  field.value = value
  field.readOnly = true
  field.style.position = "fixed"
  field.style.opacity = "0"
  document.body.appendChild(field)
  field.select()
  const copied = document.execCommand("copy")
  field.remove()
  return copied
}

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      if (!copyWithSelection(value)) return
    }
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label="Copy"
        onClick={copy}
        className="h-6 gap-1 rounded-none px-1 font-mono text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-foreground" aria-hidden />
            <span className="text-foreground">Copied</span>
          </>
        ) : (
          <Copy className="size-3.5" aria-hidden />
        )}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  )
}
