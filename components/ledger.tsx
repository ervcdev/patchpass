// components/ledger.tsx
// The ledger: one dated entry per pull request, with its evidence chain, verdict and
// deposit. Also the empty state when a filter matches nothing. Used on "/".
import Link from "next/link"
import type { PrState, PullRequestSummary, TicketStatus } from "@/lib/contracts"
import { formatDateTime, shortId, timeAgo } from "@/lib/format"
import type { LedgerEntry } from "@/lib/views"
import { ChainGlyph } from "./chain-glyph"
import { OutcomeStamp } from "./outcome-stamp"
import { SectionHead } from "./section-head"

const AFTER_NOTE: Record<PrState, string | null> = {
  open: null,
  merged: "merged",
  closed: "closed",
  flagged_spam: "later flagged as spam",
}

const TICKET_NOTE: Record<TicketStatus, string> = {
  held: "held",
  refunded: "returned",
  forfeited: "forfeited",
}

function DepositNote({ pr }: { pr: PullRequestSummary }) {
  if (pr.ticketAmountCcd && pr.ticketStatus) {
    return (
      <>
        <span className="on-chain">{pr.ticketAmountCcd} CCD</span> {TICKET_NOTE[pr.ticketStatus]}
      </>
    )
  }
  return <>{pr.enforced ? "no deposit required" : "observe · nothing enforced"}</>
}

function LedgerRow({ entry }: { entry: LedgerEntry }) {
  const { pr, stepStatuses, agentToken } = entry
  const after = AFTER_NOTE[pr.state]
  return (
    <li className="grid gap-x-5 gap-y-2 border-b py-3.5 md:grid-cols-[5.5rem_minmax(0,1fr)_13rem] xl:grid-cols-[5.5rem_minmax(0,1fr)_5.5rem_13rem_12rem] xl:items-baseline">
      <time
        dateTime={pr.checkedAt}
        title={formatDateTime(pr.checkedAt)}
        className="font-mono text-sm text-muted-foreground"
      >
        {timeAgo(pr.checkedAt)}
      </time>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Link
          href={`/pr/${pr.id}`}
          className="w-fit text-xl font-medium leading-snug underline-offset-4 hover:underline text-pretty"
        >
          {pr.title}
        </Link>
        <p className="text-muted-foreground">
          <span className="font-mono text-sm">
            {pr.repo}#{pr.number}
          </span>
          {" · "}
          {pr.agentName && agentToken ? (
            <Link href={`/agent/${agentToken}`} className="text-foreground underline-offset-4 hover:underline">
              {pr.agentName}
            </Link>
          ) : (
            (pr.agentName ?? "no agent")
          )}
          {pr.ownerAccount && (
            <>
              {" · "}
              <span className="whitespace-nowrap">
                owner{" "}
                <Link
                  href={`/owner/${pr.ownerAccount}`}
                  title={pr.ownerAccount}
                  className="on-chain font-mono text-sm hover:decoration-2"
                >
                  {shortId(pr.ownerAccount)}
                </Link>
              </span>
              {pr.ownerVerified === false && ", identity not verified"}
            </>
          )}
          {after && ` · ${after}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-col md:items-end xl:contents">
        <ChainGlyph statuses={stepStatuses} />
        <OutcomeStamp outcome={pr.outcome} enforced={pr.enforced} />
        <p className="font-mono text-sm md:text-right">
          <DepositNote pr={pr} />
        </p>
      </div>
    </li>
  )
}

interface LedgerSectionProps {
  title: string
  entries: LedgerEntry[]
  emptyText?: string
}

export function LedgerSection({ title, entries, emptyText }: LedgerSectionProps) {
  return (
    <section className="flex flex-col">
      <SectionHead title={title} note={`${entries.length} shown`} />
      {entries.length === 0 ? (
        <p className="border-b py-3.5 italic text-muted-foreground">{emptyText}</p>
      ) : (
        <ol>
          {entries.map((entry) => (
            <LedgerRow key={entry.pr.id} entry={entry} />
          ))}
        </ol>
      )}
    </section>
  )
}

export function LedgerEmpty() {
  return (
    <div className="flex flex-col items-start gap-2 border border-dashed border-muted-foreground px-6 py-10">
      <p className="text-2xl font-medium leading-snug">No entries match this filter</p>
      <Link href="/" scroll={false} className="underline underline-offset-4 hover:decoration-2">
        Show the whole ledger
      </Link>
    </div>
  )
}
