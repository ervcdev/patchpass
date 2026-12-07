// components/pr-header.tsx
// Header of a contribution's evidence page: back link, mode, title and the reference
// line (repo#number, author, state, check time, GitHub link). Used on "/pr/[id]".
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import type { PullRequestDetail } from "@/lib/contracts"
import { formatDateTime, MODE_LABEL, STATE_LABEL } from "@/lib/format"

export function PrHeader({ pr }: { pr: PullRequestDetail }) {
  return (
    <header className="flex flex-col gap-3">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-1.5 font-mono text-sm uppercase tracking-[0.06em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Ledger
      </Link>
      <p className="label-caps">Contribution evidence · {MODE_LABEL[pr.mode]} mode</p>
      <h1 className="text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl">{pr.title}</h1>
      <p className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-sm text-muted-foreground">
        <span className="text-foreground">
          {pr.repo}#{pr.number}
        </span>
        <span aria-hidden>·</span>
        <span>by {pr.author}</span>
        <span aria-hidden>·</span>
        <span>{STATE_LABEL[pr.state]}</span>
        <span aria-hidden>·</span>
        <span>
          checked <time dateTime={pr.checkedAt}>{formatDateTime(pr.checkedAt)}</time>
        </span>
        <span aria-hidden>·</span>
        <a
          href={pr.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-foreground underline underline-offset-4 hover:decoration-2"
        >
          Open on GitHub
          <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only">(new tab)</span>
        </a>
      </p>
    </header>
  )
}
