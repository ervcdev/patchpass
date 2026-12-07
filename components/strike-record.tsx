// components/strike-record.tsx
// One strike: reason, PR, who flagged it, status, dispute countdown or on-chain anchor,
// record hash and the signed record. A provisional or disputed strike is never shown as
// final. Used on "/pr/[id]" and in "/owner/[account]".
import { ArrowUpRight } from "lucide-react"
import type { StrikeRecord as Strike } from "@/lib/contracts"
import { txUrl } from "@/lib/explorer"
import { formatDate, formatDateTime, shortId, STRIKE_REASON_LABEL, STRIKE_STATUS_LABEL } from "@/lib/format"
import { Countdown } from "./countdown"
import { Disclosure, MonoBlock } from "./disclosure"
import { Field } from "./field"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"
import { STRIKE_TONE } from "./status-meta"

interface StrikeRecordProps {
  strike: Strike
  issuerAccount?: string
  as?: "h2" | "h3"
}

export function StrikeRecord({ strike, issuerAccount, as: Heading = "h3" }: StrikeRecordProps) {
  const issuer = strike.issuerAccount || issuerAccount
  return (
    <article className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="label-caps">Strike record</p>
        <Stamp tone={STRIKE_TONE[strike.status]} dashed={strike.status === "disputed"}>
          {STRIKE_STATUS_LABEL[strike.status]}
        </Stamp>
      </div>
      <Heading className="text-2xl font-medium leading-snug">{STRIKE_REASON_LABEL[strike.reason]}</Heading>
      <p className="flex flex-wrap gap-x-2 gap-y-1 text-muted-foreground">
        <a
          href={`https://github.com/${strike.repo}/pull/${strike.prNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-mono text-sm text-foreground underline underline-offset-4 hover:decoration-2"
        >
          {strike.repo}#{strike.prNumber}
          <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only">(new tab)</span>
        </a>
        <span aria-hidden>·</span>
        <span>flagged by {strike.issuedBy}</span>
        <span aria-hidden>·</span>
        <time dateTime={strike.issuedAt} className="whitespace-nowrap">
          {formatDateTime(strike.issuedAt)}
        </time>
      </p>

      {strike.status === "provisional" && (
        <p className="text-pretty">
          <span className="needs-person">Not on-chain yet.</span> The owner can dispute for{" "}
          <Countdown endsAt={strike.disputeWindowEndsAt} />.
        </p>
      )}
      {strike.status === "disputed" && (
        <p className="text-pretty">
          <span className="needs-person">Disputed by the owner.</span> No final decision yet.
        </p>
      )}

      <dl>
        <Field label="Record hash">
          <RecordRef value={strike.recordHash} source="local" head={10} tail={10} copy />
        </Field>
        <Field label="Anchor transaction">
          {strike.anchorTx ? (
            <RecordRef value={strike.anchorTx} source="chain" href={txUrl(strike.anchorTx)} copy />
          ) : (
            <span className="local-record font-mono text-sm">not anchored</span>
          )}
        </Field>
        {strike.anchoredAt && (
          <Field label="Anchored">
            <time dateTime={strike.anchoredAt} className="font-mono text-sm">
              {formatDateTime(strike.anchoredAt)}
            </time>
          </Field>
        )}
        <Field label="Stops counting">
          <span className="font-mono text-sm">{formatDate(strike.expiresAt)}</span>
        </Field>
      </dl>

      <Disclosure summary="Show signed record">
        <MonoBlock>{strike.recordJson}</MonoBlock>
        {issuer && (
          <p>
            Signed by issuer{" "}
            <span className="on-chain font-mono text-sm" title={issuer}>
              {shortId(issuer)}
            </span>
          </p>
        )}
        <p>
          Signature{" "}
          <span className="local-record font-mono text-sm" title={strike.signature}>
            {shortId(strike.signature)}
          </span>
        </p>
      </Disclosure>
    </article>
  )
}
