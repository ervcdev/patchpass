// components/status-meta.ts
// Maps every status of lib/contracts.ts to a stamp tone. Tones are shapes as much as
// colors (outline, fill, dotted), so color is never the only signal.
// Used by Stamp and by every screen that shows a status.
import type { AgentStatus, Outcome, Standing, StrikeStatus, TicketStatus } from "@/lib/contracts"

/**
 * plain     ink outline: a settled, unremarkable state
 * chain     blue outline: a state read from Concordium
 * attention orange fill: a person needs to look at this
 * stop      ink fill: refused, failed or lost
 * void      dotted gray: not enforced, not evaluated or no longer counting
 */
export type Tone = "plain" | "chain" | "attention" | "stop" | "void"

export const OUTCOMES: Outcome[] = ["accepted", "needs_review", "blocked"]

export const OUTCOME_TONE: Record<Outcome, Tone> = {
  accepted: "plain",
  needs_review: "attention",
  blocked: "stop",
}

export const TICKET_TONE: Record<TicketStatus, Tone> = {
  held: "plain",
  refunded: "plain",
  forfeited: "stop",
}

export const STRIKE_TONE: Record<StrikeStatus, Tone> = {
  provisional: "attention",
  anchored: "chain",
  disputed: "attention",
  withdrawn: "void",
}

export const STANDING_TONE: Record<Standing, Tone> = {
  clear: "plain",
  review: "attention",
  blocked: "stop",
}

export const AGENT_TONE: Record<AgentStatus, Tone> = {
  active: "chain",
  inactive: "void",
  unknown: "void",
}
