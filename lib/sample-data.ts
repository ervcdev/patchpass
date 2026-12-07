// lib/sample-data.ts
// Made-up data that exercises every state of every screen: five pull requests (all three
// modes, all three outcomes), three owners and two strikes. Addresses and hashes are random
// strings of the right shape, not real ones. No Node APIs are used, so it runs anywhere.

import type {
  AgentRecord,
  IdentityInfo,
  Overview,
  OwnerProfile,
  PullRequestDetail,
  PullRequestSummary,
  StrikeReason,
  StrikeRecord,
} from "./contracts"

// ---- time helpers: everything is relative to "now" so the screens always look alive ----
const NOW = Date.now()
const MIN = 60_000
const ago = (minutes: number) => new Date(NOW - minutes * MIN).toISOString()

// ---- canonical JSON + sha-256, the same recipe the real backend will use ----
// Small pure-JS SHA-256 (no Node APIs).
const K256 = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))

function sha256(text: string): string {
  const data = new TextEncoder().encode(text)
  const blocks = Math.ceil((data.length + 9) / 64)
  const buf = new Uint8Array(blocks * 64)
  buf.set(data)
  buf[data.length] = 0x80
  const view = new DataView(buf.buffer)
  view.setUint32(buf.length - 8, Math.floor((data.length * 8) / 2 ** 32))
  view.setUint32(buf.length - 4, (data.length * 8) >>> 0)
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  const w = new Array<number>(64).fill(0)
  for (let blk = 0; blk < blocks; blk++) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(blk * 64 + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, k] = h
    for (let i = 0; i < 64; i++) {
      const t1 = (k + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      k = g
      g = f
      f = e
      e = (d + t1) | 0
      d = c
      c = b
      b = a
      a = (t1 + t2) | 0
    }
    const next = [a, b, c, d, e, f, g, k]
    for (let i = 0; i < 8; i++) h[i] = (h[i] + next[i]) | 0
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("")
}

const canonical = (o: Record<string, string | number>) =>
  JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))))

// ---- fake accounts, tokens and hashes ----
const OWNER_A = "3QFDok3SeX7dchTvCRvDNCKZbCf2B1CjVnNVPhN7uHyVJXjPJv"
const OWNER_B = "4w61PKZTPbR4s8y4vArM58akyUVcjCh5KYWg4zpTpP8gZzsNGb"
const OWNER_C = "4bkMphpn1WStPeSUVUKsg6NX1v4akRjogho2zq79kqwkZSEF9C"
const WALLET_DOCFIXER = "4v4QcziJMopLoUwBcLUwZ3LfTKEu9HSm1KNL1KkNaJGYxhKX1i"
const WALLET_SPRINTER = "3rjvRjooDZWfmxhYF24CvZfPPgut4SfKQ2GirQ3Bqm8TnSLmZT"
const WALLET_REFACTOR_OLD = "4kkBMhSnPu7fBaZKiKivsZRefiZMj4YgQGcfuXgihe5ceoBE7D"
const ISSUER = "43kkzQ8JNNqQhfKKmwmWDWvgJbT7mYAdFaNDmxDFi1U8YFRnCt"
const CUSTODY = "4uCjKi3rYNyoTPTDJUDSueGfqHJNnoti8mG98y9MnJfhTA9BbT"
const FUND = "3R5dRoCAZFDFvxtUiVP7jFWxrH3S2cf38cyLom5pNG6APXCARS"
const TOKEN_DOCFIXER = "9KyhntvXYj5dDBRhc5D1zjAm4nfeQQZQ5MCKz"
const TOKEN_CHANGELOG = "hEQeLKhEUVFu51nGupF3e3xcjkokKPG1R3fn9"
const TOKEN_SPRINTER = "z5S8513tcfcm4uZvVEfJYyfLnh9Bz5mMCod8Q"
const TOKEN_REFACTOR = "ZXNb2KZPAk4mEJueH9yJN1WdjMLaXLFPP9wy3"
const CARD_DOCFIXER = "90a39cebf850a47719e6811320c2db9c2e57c30e044477f89def2ba0de39fdfc"
const CARD_SPRINTER = "e17aa0c93d922331333592978bf0a039c065c174c2a5c1a95d588d91d8919621"
const CARD_REFACTOR = "e6927d17ee3f970fcb994d3ef4f4eff2451ca9a5306079dbf201ed45d7e12c91"
const TX_S1_DEPOSIT = "3a3bf87fb039a29ab20a6c2fbe36c17f3e3639a966f4dc526d2b4f1257046fd0"
const TX_S1_REFUND = "f9e2c8bdd9ffef8edd2d172b6d2a642dc99c5f6e056ac62567e0df4ddc78beff"
const TX_S3_DEPOSIT = "dd3ff384cddd5965a456b37c881480a985c4316e0a4c5a83d445786e341ad309"
const TX_S3_FORFEIT = "d602d3b5a24b16789eab07eda97bc4b7d8363b4683e119a14ba666c720ae9b94"
const TX_S3_ANCHOR = "a0878cfafed6099b0475482eb6fe7b1fc94e69c8b0e26846160bb3208bef88ba"
const TX_S4_DEPOSIT = "6c69d4558248bd27892fa43786da959dc7786dcb3e81913ada454a3bea1e3131"
const REGISTRY = "<12802,0>" // sample value

// ---- identities (only provider and validity are ever read) ----
const ID_A: IdentityInfo = { providerId: 3, providerName: "Testnet IdP 3", validTo: "2027-08-14T00:00:00Z", valid: true }
const ID_B: IdentityInfo = { providerId: 1, providerName: "Testnet IdP 1", validTo: "2027-03-02T00:00:00Z", valid: true }
const ID_C: IdentityInfo = { providerId: 2, providerName: null, validTo: "2027-05-21T00:00:00Z", valid: true }

// ---- agents ----
const AGENT_DOCFIXER: AgentRecord = {
  name: "docfixer",
  tokenAddress: TOKEN_DOCFIXER,
  registry: REGISTRY,
  status: "active",
  ownerAccount: OWNER_A,
  agentWallet: WALLET_DOCFIXER,
  cardUri: "https://agents.example.com/docfixer/card.json",
  metadataHashHex: CARD_DOCFIXER,
  cardMatchesHash: true,
  hasBadge: true,
}
const AGENT_SPRINTER: AgentRecord = {
  name: "patch-sprinter",
  tokenAddress: TOKEN_SPRINTER,
  registry: REGISTRY,
  status: "active",
  ownerAccount: OWNER_B,
  agentWallet: WALLET_SPRINTER,
  cardUri: "https://agents.example.com/patch-sprinter/card.json",
  metadataHashHex: CARD_SPRINTER,
  cardMatchesHash: true,
  hasBadge: true,
}
const AGENT_REFACTOR: AgentRecord = {
  name: "refactor-runner",
  tokenAddress: TOKEN_REFACTOR,
  registry: REGISTRY,
  status: "active",
  ownerAccount: OWNER_C,
  agentWallet: null, // cleared by the registry when the token was transferred
  cardUri: "https://agents.example.com/refactor-runner/card.json",
  metadataHashHex: CARD_REFACTOR,
  cardMatchesHash: true,
  hasBadge: false,
}

// ---- builders ----
function passportJson(agent: AgentRecord, wallet: string, repo: string, minutesAgo: number): string {
  const unsigned = { agent: agent.tokenAddress, repo, signedAt: ago(minutesAgo), v: 1, wallet }
  const digest = sha256(canonical(unsigned))
  return canonical({ ...unsigned, signature: sha256(digest + ":r") + sha256(digest + ":s") }) // placeholder signature
}

function makeStrike(p: {
  id: string
  owner: string
  agent: AgentRecord
  repo: string
  prNumber: number
  reason: StrikeReason
  issuedBy: string
  issuedMinutesAgo: number
  anchor?: { tx: string; minutesAgo: number }
}): StrikeRecord {
  const issuedAt = ago(p.issuedMinutesAgo)
  const expiresAt = new Date(NOW - p.issuedMinutesAgo * MIN + 180 * 24 * 60 * MIN).toISOString()
  const disputeWindowEndsAt = new Date(NOW - p.issuedMinutesAgo * MIN + 72 * 60 * MIN).toISOString()
  const recordJson = canonical({
    agent: p.agent.tokenAddress,
    expires: expiresAt,
    issued: issuedAt,
    owner: p.owner,
    pr: `${p.repo}#${p.prNumber}`,
    reason: p.reason,
    v: 1,
  })
  const recordHash = sha256(recordJson)
  return {
    id: p.id,
    ownerAccount: p.owner,
    agentName: p.agent.name,
    repo: p.repo,
    prNumber: p.prNumber,
    reason: p.reason,
    issuedBy: p.issuedBy,
    issuedAt,
    expiresAt,
    status: p.anchor ? "anchored" : "provisional",
    disputeWindowEndsAt,
    recordJson,
    recordHash,
    issuerAccount: ISSUER,
    signature: sha256(recordHash + ":r") + sha256(recordHash + ":s"), // placeholder signature
    anchorTx: p.anchor ? p.anchor.tx : null,
    anchoredAt: p.anchor ? ago(p.anchor.minutesAgo) : null,
  }
}

// ---- strikes of owner B: one anchored on-chain, one still inside its 72 h dispute window ----
const STRIKE_SPAM = makeStrike({
  id: "strike-112",
  owner: OWNER_B,
  agent: AGENT_SPRINTER,
  repo: "acme/widgets",
  prNumber: 112,
  reason: "no_effect_or_duplicate",
  issuedBy: "m-lopez",
  issuedMinutesAgo: 4400,
  anchor: { tx: TX_S3_ANCHOR, minutesAgo: 70 },
})
const STRIKE_OTHER_REPO = makeStrike({
  id: "strike-077",
  owner: OWNER_B,
  agent: AGENT_SPRINTER,
  repo: "other-org/cli-tools",
  prNumber: 77,
  reason: "off_topic",
  issuedBy: "j-nakamura",
  issuedMinutesAgo: 1800,
})

// ---- five pull requests, newest first ----
// 1) observe mode, no passport: "would have blocked"
// 2) ticket mode, owner under review, deposit held: "needs review"
// 3) verified-owner mode, agent token transferred: blocked
// 4) ticket mode, merged, deposit refunded: accepted
// 5) ticket mode, flagged as spam: deposit forfeited + strike
export const SAMPLE_PR_DETAILS: PullRequestDetail[] = [
  {
    id: "acme-widgets-135",
    repo: "acme/widgets",
    number: 135,
    title: "Update README badges",
    author: "drive-by-dev",
    state: "open",
    checkedAt: ago(12),
    mode: "observe",
    outcome: "blocked",
    enforced: false,
    agentName: null,
    ownerAccount: null,
    ownerVerified: null,
    ticketStatus: null,
    ticketAmountCcd: null,
    url: "https://github.com/acme/widgets/pull/135",
    headline: "No signed passport in the PR description. With enforcement on, this PR would have been blocked.",
    steps: [
      { id: "passport", status: "fail", detail: "No signed passport found in the PR description.", evidence: [] },
      { id: "registry", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "card", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "signature", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "owner_identity", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "owner_standing", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "ticket", status: "skipped", detail: "Not required in observe mode.", evidence: [] },
    ],
    passport: { found: false, rawJson: null, signer: null, signatureValid: null, signerIsCurrentWallet: null },
    agent: null,
    owner: null,
    ticket: null,
    strike: null,
  },
  {
    id: "acme-widgets-134",
    repo: "acme/widgets",
    number: 134,
    title: "Optimize image loader",
    author: "patch-sprinter",
    state: "open",
    checkedAt: ago(47),
    mode: "ticket",
    outcome: "needs_review",
    enforced: true,
    agentName: "patch-sprinter",
    ownerAccount: OWNER_B,
    ownerVerified: true,
    ticketStatus: "held",
    ticketAmountCcd: "5.00",
    url: "https://github.com/acme/widgets/pull/134",
    headline: "Needs review: the passport is valid, but the owner has 2 active strikes. A maintainer should look before merging.",
    steps: [
      { id: "passport", status: "pass", detail: "Signed passport found in the PR description (version 1).", evidence: [] },
      { id: "registry", status: "pass", detail: `Agent token is registered and active in registry ${REGISTRY}.`, evidence: [] },
      { id: "card", status: "pass", detail: "SHA-256 of the Agent Card equals the hash stored on-chain.", evidence: [] },
      {
        id: "signature",
        status: "pass",
        detail: "Valid signature, made by the wallet the registry lists for this agent today.",
        evidence: [{ kind: "account", value: WALLET_SPRINTER, label: "Agent wallet" }],
      },
      {
        id: "owner_identity",
        status: "pass",
        detail: "Owner holds an identity credential from Testnet IdP 1, valid until 2 Mar 2027.",
        evidence: [{ kind: "account", value: OWNER_B, label: "Owner" }],
      },
      {
        id: "owner_standing",
        status: "warn",
        detail: "Owner has 2 active strikes in the last 180 days, from 2 repositories. 3 or more would block.",
        evidence: [],
      },
      {
        id: "ticket",
        status: "pass",
        detail: "5.00 CCD deposit received on-chain and held until this PR is resolved.",
        evidence: [{ kind: "tx", value: TX_S4_DEPOSIT, label: "Deposit" }],
      },
    ],
    passport: {
      found: true,
      rawJson: passportJson(AGENT_SPRINTER, WALLET_SPRINTER, "acme/widgets", 50),
      signer: WALLET_SPRINTER,
      signatureValid: true,
      signerIsCurrentWallet: true,
    },
    agent: AGENT_SPRINTER,
    owner: { account: OWNER_B, identity: ID_B, standing: "review", activeStrikes: 2 },
    ticket: {
      status: "held",
      amountCcd: "5.00",
      depositTx: TX_S4_DEPOSIT,
      settleTx: null,
      settledAt: null,
      memo: null,
      forfeitedTo: null,
    },
    strike: null,
  },
  {
    id: "acme-widgets-131",
    repo: "acme/widgets",
    number: 131,
    title: "Refactor date utilities (agent run 42)",
    author: "refactor-runner",
    state: "open",
    checkedAt: ago(190),
    mode: "verified-owner",
    outcome: "blocked",
    enforced: true,
    agentName: "refactor-runner",
    ownerAccount: OWNER_C,
    ownerVerified: true,
    ticketStatus: null,
    ticketAmountCcd: null,
    url: "https://github.com/acme/widgets/pull/131",
    headline: "Blocked: the passport was signed by a wallet the registry no longer lists. The agent token changed hands and the registry cleared its wallet.",
    steps: [
      { id: "passport", status: "pass", detail: "Signed passport found in the PR description (version 1).", evidence: [] },
      { id: "registry", status: "pass", detail: `Agent token is registered and active in registry ${REGISTRY}.`, evidence: [] },
      { id: "card", status: "pass", detail: "SHA-256 of the Agent Card equals the hash stored on-chain.", evidence: [] },
      {
        id: "signature",
        status: "fail",
        detail: "The passport was signed by 4kkBMh…ceoBE7D, but the registry lists no agent wallet for this token. The wallet is cleared when a token is transferred, so the old signature no longer counts.",
        evidence: [{ kind: "account", value: WALLET_REFACTOR_OLD, label: "Signer" }],
      },
      { id: "owner_identity", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "owner_standing", status: "skipped", detail: "Not evaluated: an earlier step failed.", evidence: [] },
      { id: "ticket", status: "skipped", detail: "Not required in verified-owner mode.", evidence: [] },
    ],
    passport: {
      found: true,
      rawJson: passportJson(AGENT_REFACTOR, WALLET_REFACTOR_OLD, "acme/widgets", 195),
      signer: WALLET_REFACTOR_OLD,
      signatureValid: true,
      signerIsCurrentWallet: false,
    },
    agent: AGENT_REFACTOR,
    owner: { account: OWNER_C, identity: ID_C, standing: "clear", activeStrikes: 0 },
    ticket: null,
    strike: null,
  },
  {
    id: "acme-widgets-128",
    repo: "acme/widgets",
    number: 128,
    title: "Fix typos in CONTRIBUTING.md",
    author: "docfixer-bot",
    state: "merged",
    checkedAt: ago(1560),
    mode: "ticket",
    outcome: "accepted",
    enforced: true,
    agentName: "docfixer",
    ownerAccount: OWNER_A,
    ownerVerified: true,
    ticketStatus: "refunded",
    ticketAmountCcd: "5.00",
    url: "https://github.com/acme/widgets/pull/128",
    headline: "Registered agent, verified owner in good standing, deposit paid. Merged, and the deposit was refunded.",
    steps: [
      { id: "passport", status: "pass", detail: "Signed passport found in the PR description (version 1).", evidence: [] },
      { id: "registry", status: "pass", detail: `Agent token is registered and active in registry ${REGISTRY}.`, evidence: [] },
      { id: "card", status: "pass", detail: "SHA-256 of the Agent Card equals the hash stored on-chain.", evidence: [] },
      {
        id: "signature",
        status: "pass",
        detail: "Valid signature, made by the wallet the registry lists for this agent today.",
        evidence: [{ kind: "account", value: WALLET_DOCFIXER, label: "Agent wallet" }],
      },
      {
        id: "owner_identity",
        status: "pass",
        detail: "Owner holds an identity credential from Testnet IdP 3, valid until 14 Aug 2027.",
        evidence: [{ kind: "account", value: OWNER_A, label: "Owner" }],
      },
      { id: "owner_standing", status: "pass", detail: "No active strikes in the last 180 days.", evidence: [] },
      {
        id: "ticket",
        status: "pass",
        detail: "5.00 CCD deposit received on-chain and refunded after the merge.",
        evidence: [
          { kind: "tx", value: TX_S1_DEPOSIT, label: "Deposit" },
          { kind: "tx", value: TX_S1_REFUND, label: "Refund" },
        ],
      },
    ],
    passport: {
      found: true,
      rawJson: passportJson(AGENT_DOCFIXER, WALLET_DOCFIXER, "acme/widgets", 1565),
      signer: WALLET_DOCFIXER,
      signatureValid: true,
      signerIsCurrentWallet: true,
    },
    agent: AGENT_DOCFIXER,
    owner: { account: OWNER_A, identity: ID_A, standing: "clear", activeStrikes: 0 },
    ticket: {
      status: "refunded",
      amountCcd: "5.00",
      depositTx: TX_S1_DEPOSIT,
      settleTx: TX_S1_REFUND,
      settledAt: ago(1500),
      memo: "pr:acme/widgets#128:merged",
      forfeitedTo: null,
    },
    strike: null,
  },
  {
    id: "acme-widgets-112",
    repo: "acme/widgets",
    number: 112,
    title: "Add retry logic to HTTP client",
    author: "patch-sprinter",
    state: "flagged_spam",
    checkedAt: ago(5000),
    mode: "ticket",
    outcome: "accepted",
    enforced: true,
    agentName: "patch-sprinter",
    ownerAccount: OWNER_B,
    ownerVerified: true,
    ticketStatus: "forfeited",
    ticketAmountCcd: "5.00",
    url: "https://github.com/acme/widgets/pull/112",
    headline: "Accepted at the gate. The maintainer later flagged it as spam: the deposit was forfeited and a strike was recorded on the owner's account.",
    steps: [
      { id: "passport", status: "pass", detail: "Signed passport found in the PR description (version 1).", evidence: [] },
      { id: "registry", status: "pass", detail: `Agent token is registered and active in registry ${REGISTRY}.`, evidence: [] },
      { id: "card", status: "pass", detail: "SHA-256 of the Agent Card equals the hash stored on-chain.", evidence: [] },
      {
        id: "signature",
        status: "pass",
        detail: "Valid signature, made by the wallet the registry lists for this agent today.",
        evidence: [{ kind: "account", value: WALLET_SPRINTER, label: "Agent wallet" }],
      },
      {
        id: "owner_identity",
        status: "pass",
        detail: "Owner holds an identity credential from Testnet IdP 1, valid until 2 Mar 2027.",
        evidence: [{ kind: "account", value: OWNER_B, label: "Owner" }],
      },
      { id: "owner_standing", status: "pass", detail: "No active strikes at the time of the check.", evidence: [] },
      {
        id: "ticket",
        status: "pass",
        detail: "5.00 CCD deposit received on-chain; forfeited after the spam flag.",
        evidence: [
          { kind: "tx", value: TX_S3_DEPOSIT, label: "Deposit" },
          { kind: "tx", value: TX_S3_FORFEIT, label: "Forfeit" },
        ],
      },
    ],
    passport: {
      found: true,
      rawJson: passportJson(AGENT_SPRINTER, WALLET_SPRINTER, "acme/widgets", 5005),
      signer: WALLET_SPRINTER,
      signatureValid: true,
      signerIsCurrentWallet: true,
    },
    agent: AGENT_SPRINTER,
    owner: { account: OWNER_B, identity: ID_B, standing: "review", activeStrikes: 2 },
    ticket: {
      status: "forfeited",
      amountCcd: "5.00",
      depositTx: TX_S3_DEPOSIT,
      settleTx: TX_S3_FORFEIT,
      settledAt: ago(4400),
      memo: "pr:acme/widgets#112:spam",
      forfeitedTo: FUND,
    },
    strike: STRIKE_SPAM,
  },
]

const toSummary = (d: PullRequestDetail): PullRequestSummary => ({
  id: d.id,
  repo: d.repo,
  number: d.number,
  title: d.title,
  author: d.author,
  state: d.state,
  checkedAt: d.checkedAt,
  mode: d.mode,
  outcome: d.outcome,
  enforced: d.enforced,
  agentName: d.agentName,
  ownerAccount: d.ownerAccount,
  ownerVerified: d.ownerVerified,
  ticketStatus: d.ticketStatus,
  ticketAmountCcd: d.ticketAmountCcd,
})

export const SAMPLE_PR_LIST: PullRequestSummary[] = SAMPLE_PR_DETAILS.map(toSummary)

export const SAMPLE_OVERVIEW: Overview = {
  network: "testnet",
  custodyAccount: CUSTODY,
  custodyBalanceCcd: "62.40",
  openTicketsCcd: "5.00",
  prsChecked: 143,
  accepted: 117,
  needsReview: 14,
  blocked: 12,
  refundedCcd: "585.00",
  forfeitedCcd: "35.00",
  strikesAnchored: 6,
}

const CLEAR = "No active strikes in the last 180 days."

export const SAMPLE_OWNERS: Record<string, OwnerProfile> = {
  [OWNER_A]: {
    account: OWNER_A,
    network: "testnet",
    identity: ID_A,
    standing: "clear",
    standingReason: CLEAR,
    activeStrikes: 0,
    reposAffected: 0,
    prsAccepted: 23,
    refundedCcd: "115.00",
    forfeitedCcd: "0.00",
    issuerAccount: ISSUER,
    agents: [
      { name: "docfixer", tokenAddress: TOKEN_DOCFIXER, status: "active", prsSeen: 14 },
      { name: "changelog-scribe", tokenAddress: TOKEN_CHANGELOG, status: "active", prsSeen: 9 },
    ],
    strikes: [],
  },
  [OWNER_B]: {
    account: OWNER_B,
    network: "testnet",
    identity: ID_B,
    standing: "review",
    standingReason:
      "2 active strikes in the last 180 days. 1 to 2 strikes put an owner under review; 3 or more from at least 2 repositories within 90 days block them.",
    activeStrikes: 2,
    reposAffected: 2,
    prsAccepted: 6,
    refundedCcd: "25.00",
    forfeitedCcd: "10.00",
    issuerAccount: ISSUER,
    agents: [{ name: "patch-sprinter", tokenAddress: TOKEN_SPRINTER, status: "active", prsSeen: 8 }],
    strikes: [STRIKE_OTHER_REPO, STRIKE_SPAM],
  },
  [OWNER_C]: {
    account: OWNER_C,
    network: "testnet",
    identity: ID_C,
    standing: "clear",
    standingReason: CLEAR,
    activeStrikes: 0,
    reposAffected: 0,
    prsAccepted: 2,
    refundedCcd: "0.00",
    forfeitedCcd: "0.00",
    issuerAccount: ISSUER,
    agents: [{ name: "refactor-runner", tokenAddress: TOKEN_REFACTOR, status: "active", prsSeen: 3 }],
    strikes: [],
  },
}
