// components/outcome-filter.tsx
// Ledger tabs as plain links (?outcome=...), each with a count computed on the server.
// Used on "/" above the ledger.
import Link from "next/link"
import type { Outcome, PullRequestSummary } from "@/lib/contracts"
import { OUTCOME_LABEL } from "@/lib/format"
import { cn } from "@/lib/utils"
import { OUTCOMES } from "./status-meta"

export function OutcomeFilter({ prs, active }: { prs: PullRequestSummary[]; active: Outcome | null }) {
  const tabs: { key: Outcome | null; label: string; href: string; count: number }[] = [
    { key: null, label: "All", href: "/", count: prs.length },
    ...OUTCOMES.map((outcome) => ({
      key: outcome,
      label: OUTCOME_LABEL[outcome],
      href: `/?outcome=${outcome}`,
      count: prs.filter((pr) => pr.outcome === outcome).length,
    })),
  ]

  return (
    <nav aria-label="Filter by outcome">
      <ul className="flex flex-wrap gap-x-7 gap-y-1">
        {tabs.map((tab) => {
          const current = tab.key === active
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center gap-2 whitespace-nowrap border-b-2 font-mono text-sm uppercase tracking-[0.06em]",
                  current
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
                <span>{tab.count}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
