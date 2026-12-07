// lib/views.ts
// UI-side view models derived from the shapes in lib/contracts.ts. They exist because the
// ledger rows and the Agent Passport need data that no contract shape carries yet.
// TODO(contracts): move these shapes into lib/contracts.ts when the backend is wired;
// until then they are only ever built from sample data in lib/data.ts.

import type {
  AgentRecord,
  AgentStatus,
  OwnerProfile,
  PullRequestDetail,
  PullRequestSummary,
  StepStatus,
  StrikeRecord,
  TicketRecord,
} from "./contracts"

/** One ledger row: the PR summary plus its evidence chain at a glance. */
export interface LedgerEntry {
  pr: PullRequestSummary
  stepStatuses: StepStatus[]
  agentToken: string | null
}

export type AgentEvent =
  | { kind: "check"; at: string; pr: PullRequestDetail }
  | { kind: "settlement"; at: string; pr: PullRequestDetail; ticket: TicketRecord }
  | { kind: "strike_issued"; at: string; strike: StrikeRecord }
  | { kind: "strike_anchored"; at: string; strike: StrikeRecord }

export interface AgentPassport {
  name: string
  tokenAddress: string
  status: AgentStatus
  prsSeen: number
  record: AgentRecord | null // latest registry reading taken during a PR check
  owner: OwnerProfile
  events: AgentEvent[] // newest first
}

/** True while the gate has handed the PR to a person and nobody has acted yet. */
export function awaitsMaintainer(pr: PullRequestSummary): boolean {
  return pr.outcome === "needs_review" && pr.enforced && pr.state === "open"
}

export function toLedgerEntry(detail: PullRequestDetail): LedgerEntry {
  return {
    pr: detail,
    stepStatuses: detail.steps.map((step) => step.status),
    agentToken: detail.agent?.tokenAddress ?? null,
  }
}

/** `prs` must be newest first, as returned by the data layer. */
export function buildAgentPassport(
  token: string,
  owners: OwnerProfile[],
  prs: PullRequestDetail[],
): AgentPassport | null {
  for (const owner of owners) {
    const agent = owner.agents.find((candidate) => candidate.tokenAddress === token)
    if (!agent) continue

    const checked = prs.filter((pr) => pr.agent?.tokenAddress === token)
    const events: AgentEvent[] = []
    for (const pr of checked) {
      events.push({ kind: "check", at: pr.checkedAt, pr })
      if (pr.ticket?.settledAt) events.push({ kind: "settlement", at: pr.ticket.settledAt, pr, ticket: pr.ticket })
    }
    for (const strike of owner.strikes.filter((s) => s.agentName === agent.name)) {
      events.push({ kind: "strike_issued", at: strike.issuedAt, strike })
      if (strike.anchoredAt) events.push({ kind: "strike_anchored", at: strike.anchoredAt, strike })
    }
    events.sort((a, b) => b.at.localeCompare(a.at))

    return { ...agent, record: checked[0]?.agent ?? null, owner, events }
  }
  return null
}
