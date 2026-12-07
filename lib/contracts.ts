// lib/contracts.ts
// The ONLY source of truth for data shapes. The UI renders these types and the
// real backend will later return exactly these shapes. Do not edit from the UI side.

export type Network = "testnet" | "mainnet"
export type Mode = "observe" | "verified-owner" | "ticket"
export type Outcome = "accepted" | "needs_review" | "blocked"
export type PrState = "open" | "merged" | "closed" | "flagged_spam"
export type StepStatus = "pass" | "warn" | "fail" | "skipped"
export type StepId =
  | "passport"
  | "registry"
  | "card"
  | "signature"
  | "owner_identity"
  | "owner_standing"
  | "ticket"
export type Standing = "clear" | "review" | "blocked"
export type AgentStatus = "active" | "inactive" | "unknown"
export type TicketStatus = "held" | "refunded" | "forfeited"
export type StrikeReason = "no_effect_or_duplicate" | "malicious" | "off_topic"
export type StrikeStatus = "provisional" | "anchored" | "disputed" | "withdrawn"

/** A link target on the Concordium explorer. */
export interface Evidence {
  kind: "tx" | "account"
  value: string // transaction hash or account address
  label: string // e.g. "Deposit", "Refund", "Agent wallet"
}

export interface VerificationStep {
  id: StepId
  status: StepStatus
  detail: string // one plain-English sentence: what was checked and what was found
  evidence: Evidence[] // may be empty
}

export interface PassportCheck {
  found: boolean
  rawJson: string | null // canonical JSON exactly as found in the PR description
  signer: string | null // account that signed it
  signatureValid: boolean | null // null = not checked
  signerIsCurrentWallet: boolean | null // signer equals the registry's agent wallet right now
}

export interface AgentRecord {
  name: string
  tokenAddress: string // CIS-2 token address of the agent NFT (base58)
  registry: string // registry contract, e.g. "<12802,0>"
  status: AgentStatus
  ownerAccount: string
  agentWallet: string | null // null after a transfer or revocation
  cardUri: string
  metadataHashHex: string // 64 hex characters, stored on-chain
  cardMatchesHash: boolean | null
  hasBadge: boolean | null // registry badge present
}

export interface IdentityInfo {
  providerId: number
  providerName: string | null
  validTo: string // ISO date. Only provider and validity are ever read, never attributes.
  valid: boolean
}

export interface TicketRecord {
  status: TicketStatus
  amountCcd: string // decimal string, e.g. "5.00"
  depositTx: string
  settleTx: string | null // refund or forfeit transfer
  settledAt: string | null
  memo: string | null // memo written on the settle transfer
  forfeitedTo: string | null // public project fund account (only when forfeited)
}

export interface StrikeRecord {
  id: string
  ownerAccount: string
  agentName: string
  repo: string // "owner/name"
  prNumber: number
  reason: StrikeReason
  issuedBy: string // GitHub login of the maintainer who pressed the button
  issuedAt: string
  expiresAt: string // stops counting after 180 days
  status: StrikeStatus
  disputeWindowEndsAt: string
  recordJson: string // canonical JSON that was hashed and signed
  recordHash: string // sha-256 hex of recordJson
  issuerAccount: string // account whose key signed the record
  signature: string // hex
  anchorTx: string | null // set once anchored on-chain
  anchoredAt: string | null
}

export interface PullRequestSummary {
  id: string // url-safe, used in /pr/[id]
  repo: string // "owner/name"
  number: number
  title: string
  author: string // GitHub login that opened the PR
  state: PrState
  checkedAt: string
  mode: Mode
  outcome: Outcome // what the policy decided
  enforced: boolean // false in observe mode: outcome is what WOULD have happened
  agentName: string | null
  ownerAccount: string | null
  ownerVerified: boolean | null
  ticketStatus: TicketStatus | null
  ticketAmountCcd: string | null
}

export interface PullRequestDetail extends PullRequestSummary {
  url: string // GitHub PR url
  headline: string // one sentence: why this outcome
  steps: VerificationStep[]
  passport: PassportCheck
  agent: AgentRecord | null
  owner: {
    account: string
    identity: IdentityInfo | null
    standing: Standing
    activeStrikes: number
  } | null
  ticket: TicketRecord | null
  strike: StrikeRecord | null // strike issued because of this PR
}

export interface OwnerProfile {
  account: string
  network: Network
  identity: IdentityInfo | null
  standing: Standing
  standingReason: string
  activeStrikes: number
  reposAffected: number
  prsAccepted: number
  refundedCcd: string
  forfeitedCcd: string
  issuerAccount: string // account that signs strike records
  agents: { name: string; tokenAddress: string; status: AgentStatus; prsSeen: number }[]
  strikes: StrikeRecord[] // newest first
}

export interface Overview {
  network: Network
  custodyAccount: string // operated by PatchPass (declared, not trustless)
  custodyBalanceCcd: string
  openTicketsCcd: string // sum of deposits currently held
  prsChecked: number
  accepted: number
  needsReview: number
  blocked: number
  refundedCcd: string
  forfeitedCcd: string
  strikesAnchored: number
}
