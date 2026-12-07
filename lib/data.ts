// lib/data.ts
// The ONLY place the pages read data from. Today it returns sample data; later each
// function body is replaced by a call to the real backend. Signatures must not change.

import type { Overview, OwnerProfile, PullRequestDetail, PullRequestSummary } from "./contracts"
import { SAMPLE_OVERVIEW, SAMPLE_OWNERS, SAMPLE_PR_DETAILS, SAMPLE_PR_LIST } from "./sample-data"
import { buildAgentPassport, toLedgerEntry, type AgentPassport, type LedgerEntry } from "./views"

/** While true, every page shows a "sample ledger" running head. Set to false when real data is wired in. */
export const USING_SAMPLE_DATA = true

export async function getOverview(): Promise<Overview> {
  return SAMPLE_OVERVIEW
}

/** Newest first. */
export async function listPullRequests(): Promise<PullRequestSummary[]> {
  return SAMPLE_PR_LIST
}

export async function getPullRequest(id: string): Promise<PullRequestDetail | null> {
  return SAMPLE_PR_DETAILS.find((pr) => pr.id === id) ?? null
}

export async function getOwner(account: string): Promise<OwnerProfile | null> {
  return SAMPLE_OWNERS[account] ?? null
}

/** Newest first. Derived view, see lib/views.ts. */
export async function listLedgerEntries(): Promise<LedgerEntry[]> {
  return SAMPLE_PR_DETAILS.map(toLedgerEntry)
}

/** Derived view, see lib/views.ts. */
export async function getAgentPassport(token: string): Promise<AgentPassport | null> {
  return buildAgentPassport(token, Object.values(SAMPLE_OWNERS), SAMPLE_PR_DETAILS)
}
