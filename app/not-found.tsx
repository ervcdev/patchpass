// app/not-found.tsx
// Friendly 404 page. Shown for unknown URLs and when "/pr/[id]" calls notFound()
// because the pull request does not exist.
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { EmptyEntry } from "@/components/empty-entry"

export default function NotFound() {
  return (
    <EmptyEntry title="The ledger has no such entry">
      <p className="max-w-xl text-muted-foreground text-pretty">
        The pull request or page you are looking for is not in PatchPass. It may not have been checked yet.
      </p>
      <Link href="/" className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:decoration-2">
        <ArrowLeft className="size-4" aria-hidden />
        Back to the ledger
      </Link>
    </EmptyEntry>
  )
}
