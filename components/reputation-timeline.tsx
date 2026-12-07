// components/reputation-timeline.tsx
// An agent's history, newest first: gate checks, deposits settled, strikes issued and
// strikes anchored. Provisional and disputed strikes are marked as not final.
// Used on "/agent/[token]".
import Link from "next/link"
import type { PullRequestDetail, StrikeRecord } from "@/lib/contracts"
import { txUrl } from "@/lib/explorer"
import { formatDateTime, STRIKE_REASON_LABEL, STRIKE_STATUS_LABEL } from "@/lib/format"
import type { AgentEvent } from "@/lib/views"
import { Countdown } from "./countdown"
import { OutcomeStamp } from "./outcome-stamp"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"

function PrLink({ pr }: { pr: PullRequestDetail }) {
  return (
    <Link href={`/pr/${pr.id}`} className="font-mono text-sm underline underline-offset-4 hover:decoration-2">
      {pr.repo}#{pr.number}
    </Link>
  )
}

function StrikeRef({ strike }: { strike: StrikeRecord }) {
  return (
    <span className="font-mono text-sm">
      {strike.repo}#{strike.prNumber}
    </span>
  )
}

function EventBody({ event }: { event: AgentEvent }) {
  switch (event.kind) {
    case "check":
      return (
        <>
          <OutcomeStamp outcome={event.pr.outcome} enforced={event.pr.enforced} /> <PrLink pr={event.pr} /> at the
          gate: {event.pr.title}.
          {event.pr.ticket?.status === "held" && (
            <>
              {" "}
              Deposit <span className="on-chain font-mono text-sm">{event.pr.ticket.amountCcd} CCD</span> held.
            </>
          )}
        </>
      )
    case "settlement":
      return (
        <>
          <PrLink pr={event.pr} />: deposit{" "}
          <span className="on-chain font-mono text-sm">{event.ticket.amountCcd} CCD</span>{" "}
          {event.ticket.status === "forfeited" ? "forfeited to the project fund" : "returned"}.{" "}
          {event.ticket.settleTx && (
            <RecordRef value={event.ticket.settleTx} source="chain" href={txUrl(event.ticket.settleTx)} />
          )}
        </>
      )
    case "strike_issued": {
      const { strike } = event
      const open = strike.status === "provisional" || strike.status === "disputed"
      return (
        <>
          {open && (
            <>
              <Stamp tone="attention" dashed={strike.status === "disputed"}>
                {STRIKE_STATUS_LABEL[strike.status]}
              </Stamp>{" "}
            </>
          )}
          Strike for <StrikeRef strike={strike} />, “{STRIKE_REASON_LABEL[strike.reason].toLowerCase()}”, flagged by{" "}
          {strike.issuedBy}.
          {strike.status === "provisional" && (
            <>
              {" "}
              The owner can dispute for <Countdown endsAt={strike.disputeWindowEndsAt} />.{" "}
              <span className="local-record font-mono text-sm">not on-chain yet</span>
            </>
          )}
          {strike.status === "disputed" && " Disputed by the owner: no final decision yet."}
          {strike.status === "withdrawn" && " Later withdrawn: it no longer counts."}
        </>
      )
    }
    case "strike_anchored":
      return (
        <>
          <Stamp tone="chain">Anchored</Stamp> Strike for <StrikeRef strike={event.strike} /> anchored on-chain.{" "}
          {event.strike.anchorTx && (
            <RecordRef value={event.strike.anchorTx} source="chain" href={txUrl(event.strike.anchorTx)} />
          )}
        </>
      )
  }
}

export function ReputationTimeline({ events }: { events: AgentEvent[] }) {
  if (events.length === 0) {
    return <p className="border-b py-3.5 italic text-muted-foreground">No events on record for this agent yet.</p>
  }
  return (
    <ol>
      {events.map((event, index) => (
        <li
          key={`${event.kind}-${event.at}-${index}`}
          className="grid gap-x-5 gap-y-1 border-b py-3 sm:grid-cols-[13.5rem_minmax(0,1fr)] sm:items-baseline"
        >
          <time dateTime={event.at} className="font-mono text-sm text-muted-foreground">
            {formatDateTime(event.at)}
          </time>
          <p className="text-pretty">
            <EventBody event={event} />
          </p>
        </li>
      ))}
    </ol>
  )
}
