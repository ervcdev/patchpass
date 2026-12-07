// components/record-sheet.tsx
// A lighter sheet with an ink border, laid on the paper: holds the records that sit
// beside the reading column. Used on "/pr/[id]", "/agent/[token]" and the static pages.
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type RecordSheetProps = ComponentProps<"section"> & { as?: "section" | "aside" }

export function RecordSheet({ as: Tag = "section", className, ...props }: RecordSheetProps) {
  return <Tag className={cn("flex flex-col gap-3 border border-foreground bg-card p-4 md:p-5", className)} {...props} />
}
