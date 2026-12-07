// components/verdict.tsx
// The verdict in two beats (what the gate decided, what happened afterwards), then the
// decision record: gate, maintainer and strike as separate rows, each marked final or
// still open. Ends with the standing caveat. Used on "/pr/[id]".
import type { ReactNode } from "react"
import type { PullRequestDetail, StrikeRecord, StrikeStatus } from "@/lib/contracts"
import { txUrl } from "@/lib/explorer"
import {
  AFTERMATH,
  formatDateTime,
  GATE_VERDICT,
  OBSERVE_LABEL,
  OBSERVE_VERDICT,
  OUTCOME_LABEL,
  STATE_LABEL,
  STRIKE_REASON_LABEL,
  STRIKE_STATUS_LABEL,
} from "@/lib/format"
import { awaitsMaintainer } from "@/lib/views"
import { Countdown } from "./countdown"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"
import { STRIKE_TONE, type Tone } from "./status-meta"

interface RowProps {
  label: string
  state: string
  tone: Tone
  dashed?: boolean
  children: ReactNode
}

function Row({ label, state, tone, dashed, children }: RowProps) {
  return (
    <div className="grid gap-x-5 gap-y-1.5 border-t py-2.5 xl:grid-cols-[17rem_minmax(0,1fr)] xl:items-baseline">
      <dt className="flex flex-wrap items-center gap-2">
        <span className="label-caps">{label}</span>
        <Stamp tone={tone} dashed={dashed}>
          {state}
        </Stamp>
      </dt>
      <dd className="text-pretty">{children}</dd>
    </div>
  )
}

const STRIKE_FINALITY: Record<StrikeStatus, string> = {
  provisional: "open to dispute",
  disputed: "no final decision",
  anchored: "final",
  withdrawn: "final",
}

function StrikeOutcome({ strike }: { strike: StrikeRecord }) {
  if (strike.status === "provisional") {
    return (
      <>
        Not on-chain yet. The owner can dispute for <Countdown endsAt={strike.disputeWindowEndsAt} />.
      </>
    )
  }
  if (strike.status === "disputed") return <>Disputed by the owner. Nothing is anchored until it is resolved.</>
  if (strike.status === "withdrawn") return <>Withdrawn. It no longer counts against the owner.</>
  return (
    <>
      The dispute window closed.{" "}
      {strike.anchoredAt && (
        <>
          Anchored <time dateTime={strike.anchoredAt}>{formatDateTime(strike.anchoredAt)}</time>{" "}
        </>
      )}
      {strike.anchorTx && <RecordRef value={strike.anchorTx} source="chain" href={txUrl(strike.anchorTx)} />}
    </>
  )
}

function DecisionRecord({ pr }: { pr: PullRequestDetail }) {
  const waiting = awaitsMaintainer(pr)
  const passed = pr.steps.filter((step) => step.status === "pass").length
  const { strike } = pr
  return (
    <dl className="border-b">
      <Row
        label="Gate decision"
        state={!pr.enforced ? "not enforced" : waiting ? "awaiting you" : "final"}
        tone={!pr.enforced ? "void" : waiting ? "attention" : "plain"}
      >
        {pr.enforced ? OUTCOME_LABEL[pr.outcome] : OBSERVE_LABEL[pr.outcome]} by policy,{" "}
        <time dateTime={pr.checkedAt}>{formatDateTime(pr.checkedAt)}</time>. {passed} of {pr.steps.length} checks
        passed.
        {!pr.enforced && " Observe mode: nobody was charged and nothing was blocked."}
      </Row>

      <Row label="Maintainer" state={pr.state === "open" ? "no decision yet" : STATE_LABEL[pr.state]} tone={pr.state === "open" ? "void" : "plain"}>
        {pr.state === "open" && (waiting ? "This pull request is waiting for a maintainer." : "Nothing recorded after the gate.")}
        {pr.state === "merged" && "Merged after the gate."}
        {pr.state === "closed" && "Closed without merging."}
        {pr.state === "flagged_spam" &&
          (strike ? (
            <>
              {strike.issuedBy} marked it “{STRIKE_REASON_LABEL[strike.reason].toLowerCase()}”,{" "}
              <time dateTime={strike.issuedAt}>{formatDateTime(strike.issuedAt)}</time>.
            </>
          ) : (
            "Flagged as spam after the gate."
          ))}
      </Row>

      {strike && (
        <Row
          label="Strike"
          state={`${STRIKE_STATUS_LABEL[strike.status]} · ${STRIKE_FINALITY[strike.status]}`}
          tone={STRIKE_TONE[strike.status]}
          dashed={strike.status === "disputed"}
        >
          <StrikeOutcome strike={strike} />
        </Row>
      )}
    </dl>
  )
}

export function Verdict({ pr }: { pr: PullRequestDetail }) {
  const gate = pr.enforced ? GATE_VERDICT[pr.outcome] : OBSERVE_VERDICT[pr.outcome]
  const after = AFTERMATH[pr.state] ?? (pr.enforced ? null : "Nothing was enforced.")
  return (
    <section aria-labelledby="verdict-title" className="flex flex-col gap-5">
      <h2
        id="verdict-title"
        className="text-3xl font-medium leading-tight tracking-tight text-balance md:text-[2.625rem]"
      >
        {awaitsMaintainer(pr) ? <span className="needs-person">{gate}</span> : gate}
        {after && ` ${after}`}
      </h2>
      <p className="max-w-3xl text-xl leading-snug text-pretty">{pr.headline}</p>
      <DecisionRecord pr={pr} />
      <p className="max-w-3xl border-l-[3px] border-signal pl-3 italic text-pretty">
        These checks establish who is accountable for this contribution. They say nothing about whether the code is
        safe.
      </p>
    </section>
  )
}
