// components/tri-state.tsx
// A boolean | null answer: plain "yes", a stamped "no", or a dotted "unknown"
// (labels can be changed). Used by the passport details and the agent record.
import { Stamp } from "./stamp"
import type { Tone } from "./status-meta"

interface TriStateProps {
  value: boolean | null
  labels?: [yes: string, no: string, unknown: string]
  noTone?: Tone
}

export function TriState({ value, labels = ["yes", "no", "unknown"], noTone = "stop" }: TriStateProps) {
  if (value === null) return <Stamp tone="void">{labels[2]}</Stamp>
  return value ? <span className="font-mono text-sm">{labels[0]}</span> : <Stamp tone={noTone}>{labels[1]}</Stamp>
}
