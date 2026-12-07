// components/outcome-stamp.tsx
// Outcome of a PR check as a stamp. Observe mode: dotted, with "would ..." wording,
// because nothing was enforced. Used in the ledger on "/" and the reputation timeline.
import type { Outcome } from "@/lib/contracts"
import { OBSERVE_LABEL, OUTCOME_LABEL } from "@/lib/format"
import { Stamp } from "./stamp"
import { OUTCOME_TONE } from "./status-meta"

export function OutcomeStamp({ outcome, enforced }: { outcome: Outcome; enforced: boolean }) {
  return (
    <Stamp tone={enforced ? OUTCOME_TONE[outcome] : "void"}>
      {enforced ? OUTCOME_LABEL[outcome] : OBSERVE_LABEL[outcome]}
    </Stamp>
  )
}
