// lib/format.ts
// Display helpers and fixed wording. Dates are always formatted in UTC so the server
// and the browser print the same text. Used by every screen.

import type {
  AgentStatus,
  Mode,
  Outcome,
  PrState,
  Standing,
  StepId,
  StepStatus,
  StrikeReason,
  StrikeStatus,
  TicketStatus,
} from "./contracts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const pad = (n: number) => String(n).padStart(2, "0")

/** Shortens addresses, hashes and token addresses: "3QFDok…HyVJXjPJv". */
export function shortId(value: string, head = 6, tail = 6): string {
  return value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`
}

/** "14 Aug 2027" */
export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** "28 Nov 2026 · 14:05 UTC" */
export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return `${formatDate(iso)} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`
}

/** "just now", "12 min ago", "3 h ago", "4 d ago". */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000))
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins} min ago`
  if (mins < 60 * 48) return `${Math.round(mins / 60)} h ago`
  return `${Math.round(mins / 1440)} d ago`
}

/** Time left until `iso`: "41 h 12 min", "3 min 05 s", "42 s", or "closed". */
export function timeLeft(iso: string, now: number = Date.now()): string {
  const secs = Math.floor((new Date(iso).getTime() - now) / 1000)
  if (secs <= 0) return "closed"
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  if (h > 0) return `${h} h ${pad(m)} min`
  if (m > 0) return `${m} min ${pad(s)} s`
  return `${s} s`
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  accepted: "Accepted",
  needs_review: "Needs review",
  blocked: "Blocked",
}

/** Wording when nothing was enforced (observe mode). */
export const OBSERVE_LABEL: Record<Outcome, string> = {
  accepted: "Would accept",
  needs_review: "Would flag for review",
  blocked: "Would block",
}

/** First beat of the verdict on "/pr/[id]": what the gate decided. */
export const GATE_VERDICT: Record<Outcome, string> = {
  accepted: "Accepted at the gate.",
  needs_review: "Held for a maintainer.",
  blocked: "Blocked at the gate.",
}

/** First beat of the verdict when nothing was enforced (observe mode). */
export const OBSERVE_VERDICT: Record<Outcome, string> = {
  accepted: "Would have been accepted.",
  needs_review: "Would have been flagged for review.",
  blocked: "Would have been blocked.",
}

/** Second beat of the verdict: what happened after the gate. Null while the PR is open. */
export const AFTERMATH: Record<PrState, string | null> = {
  open: null,
  merged: "Later merged.",
  closed: "Later closed.",
  flagged_spam: "Later flagged as spam.",
}

/** Where each check gets its answer: read from Concordium, or PatchPass's own record. */
export const STEP_SOURCE: Record<StepId, { source: "chain" | "local"; label: string }> = {
  passport: { source: "local", label: "PR description" },
  registry: { source: "chain", label: "Agent Registry" },
  card: { source: "chain", label: "Agent Registry hash" },
  signature: { source: "chain", label: "Registry wallet" },
  owner_identity: { source: "chain", label: "Concordium ID" },
  owner_standing: { source: "local", label: "PatchPass record" },
  ticket: { source: "chain", label: "CCD transfer" },
}

/** Decodes a dynamic route segment without throwing on malformed input. */
export function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export const MODE_LABEL: Record<Mode, string> = {
  observe: "Observe",
  "verified-owner": "Verified owner",
  ticket: "Ticket",
}

export const STATE_LABEL: Record<PrState, string> = {
  open: "Open",
  merged: "Merged",
  closed: "Closed",
  flagged_spam: "Flagged as spam",
}

export const STEP_LABEL: Record<StepId, string> = {
  passport: "Signed passport in the PR description",
  registry: "Agent registered in the Concordium Agent Registry",
  card: "Agent Card matches the on-chain hash",
  signature: "Signed by the agent's current wallet",
  owner_identity: "Owner has a valid identity credential",
  owner_standing: "Owner is in good standing",
  ticket: "Refundable deposit",
}

export const STEP_STATUS_LABEL: Record<StepStatus, string> = {
  pass: "Passed",
  warn: "Needs attention",
  fail: "Failed",
  skipped: "Not evaluated",
}

export const AGENT_STATUS_LABEL: Record<AgentStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  unknown: "Unknown",
}

export const STANDING_LABEL: Record<Standing, string> = {
  clear: "In good standing",
  review: "Under review",
  blocked: "Blocked",
}

export const TICKET_LABEL: Record<TicketStatus, string> = {
  held: "Held",
  refunded: "Refunded",
  forfeited: "Forfeited",
}

export const STRIKE_REASON_LABEL: Record<StrikeReason, string> = {
  no_effect_or_duplicate: "No effect or duplicate",
  malicious: "Malicious",
  off_topic: "Unrelated to the repository",
}

export const STRIKE_STATUS_LABEL: Record<StrikeStatus, string> = {
  provisional: "Provisional",
  anchored: "Anchored on-chain",
  disputed: "Disputed",
  withdrawn: "Withdrawn",
}
