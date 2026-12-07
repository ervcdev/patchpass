// components/exhibits.tsx
// The contribution's evidence chain: the checks in the given order, each with its
// finding, and a margin stating the result, where the answer came from and the
// on-chain evidence. Used on "/pr/[id]".
import type { VerificationStep } from "@/lib/contracts"
import { accountUrl, txUrl } from "@/lib/explorer"
import { STEP_LABEL, STEP_SOURCE, STEP_STATUS_LABEL } from "@/lib/format"
import { cn } from "@/lib/utils"
import { ChainCell } from "./chain-glyph"
import { Exhibit } from "./exhibit"
import { RecordRef } from "./record-ref"
import { SectionHead } from "./section-head"

function Margin({ step }: { step: VerificationStep }) {
  const origin = STEP_SOURCE[step.id]
  return (
    <>
      <p className="flex items-center gap-2">
        <ChainCell status={step.status} />
        <span className={cn(step.status === "warn" && "needs-person", step.status === "skipped" && "text-muted-foreground")}>
          {STEP_STATUS_LABEL[step.status]}
        </span>
      </p>
      {step.status !== "skipped" && (
        <p>
          <span className="sr-only">Source: </span>
          <span className={origin.source === "chain" ? "on-chain" : "local-record"}>{origin.label}</span>
        </p>
      )}
      {step.evidence.map((evidence) => (
        <RecordRef
          key={`${evidence.label}-${evidence.value}`}
          label={evidence.label}
          value={evidence.value}
          source="chain"
          href={evidence.kind === "tx" ? txUrl(evidence.value) : accountUrl(evidence.value)}
        />
      ))}
    </>
  )
}

export function Exhibits({ steps }: { steps: VerificationStep[] }) {
  return (
    <section className="flex flex-col">
      <SectionHead title="Exhibits" note={`${steps.length} checks, in order`} />
      <ol>
        {steps.map((step, index) => (
          <Exhibit
            key={step.id}
            number={index + 1}
            title={STEP_LABEL[step.id]}
            muted={step.status === "skipped"}
            margin={<Margin step={step} />}
          >
            <p className="text-pretty">{step.detail}</p>
          </Exhibit>
        ))}
      </ol>
    </section>
  )
}
