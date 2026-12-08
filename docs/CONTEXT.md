# PatchPass — project context to resume without scanning the code

> Last updated: 7 Dec 2026 (opencode session; kit `_1` reviewed).
> This file is so another AI (or I in another session) can understand the project at a glance.
> Also read, in this order: `patchpass-handoff_1/START-HERE.md`, `patchpass-handoff_1/AGENTS.md`,
> and the spec of the module at hand in `patchpass-handoff_1/docs/spec/`.
> The hard rules are in `patchpass-handoff_1/AGENTS.md` (do not repeat or invent them).

---

## 1. What PatchPass is (one sentence)

A GitHub App for maintainers: an AI agent that opens a pull request must put in the
description a **signed passport** made with the wallet of its Concordium agent; PatchPass verifies
signature + registry (CIS-8004) + verified owner + strikes, and decides `accepted` / `needs_review` /
`blocked`. Default mode: `observe` (applies nothing). A maintainer can mark spam with three
reason buttons, which creates a **signed strike against the owner's account**, anchored on-chain
with a 1 microCCD transfer and a memo (registry hash).

- The x402 deposit ("ticket") **was cut on 2 Dec 2026**: do NOT build `ticket`/custody/x402.
- Submission plan B = `observe` + `verified-owner` + strikes with an anchor. It is the same idea, reduced.
- Strikes = a brake, not banishment. They follow the owner's account, not the person.

## 2. Hackathon and deadlines

- Concordium Trusted Agents Hackathon (Encode Club + Concordium), **testnet only**.
- Deadline: **Wed 9 Dec 2026 23:59 UTC** (18:59 Colombia, UTC-5). Planned submission: **Tue 8 Dec**.
- Proposed feature freeze: **Sun 6 Dec 20:00** (already past; the schedule slipped).
- Judged on **integration depth** and a **credible path to production with real users**,
  not on transaction count or the pitch. Submission: public repo, video <=3 min, link to
  CCDExplorer/CCDScan, and a go-to-production plan.
- 75M CCD grant: by invitation, "money follows real usage". Not automatic.
- Estimated competition: ~200 projects (not verified). Many simulate settlement.

## 3. Current repository state (verified on 7 Dec 2026)

- Branch `main`. Latest commits:
  - `acdd539 chore: add v0 dashboard frontend and project context` (HEAD, **not pushed**)
  - `acf4b95 docs: add PatchPass submission README draft` (already on `origin/main`)
  - `37792a1 chore: scaffold PatchPass project structure` (already on `origin/main`)
- **The v0 frontend is at the root and committed** (it was moved from `project/`, which was deleted):
  `app/`, `components/`, `lib/`, `public/`, `package.json`, `pnpm-lock.yaml`, `tsconfig.json`,
  `next.config.mjs`, `postcss.config.mjs`, `components.json`, `next-env.d.ts`.
- The frontend **runs and builds**: `pnpm dev` (Next 16.4.6, `http://localhost:3000`) and
  `pnpm build` pass; `/`, `/how-it-works`, `/install`, `/pr/acme-widgets-112`,
  `/owner/<account>`, `/agent/<token>` return **200** without errors.
- `node_modules/` and `.next/` exist but are ignored.
- `origin/main` is at `acf4b95`; **only `acdd539` remains to be pushed**. This environment has no
  GitHub credentials: `git push origin main` from Ervin's terminal.
- Untracked (do not commit): `patchpass-handoff_1/`, `patchpass-handoff_1.zip`, `project.zip`.
  `patchpass-handoff_1/` is the updated kit; Ervin asked not to commit it.
- Current `.gitignore` still does **not** ignore `*.pem` or `*.export` (T1 fixes it).

### 3.1 The handoff kit (source of truth)

The `patchpass-handoff_1/` folder is the **updated** kit (7 Dec: `START-HERE.md` 14 420 B,
`AGENTS.md` 2 823 B, `check-task.mjs` 37 288 B; specs, `d-registry.mjs`, `d-keys.mjs`, and
`.env.example` at the same size). **The repo root still holds empty placeholders (0 bytes)**;
the real content is only in the kit. The kit is meant to be extracted at the root
(`START-HERE.md` line 3).

| Real file in `patchpass-handoff_1/` | Empty placeholder at the root | Purpose |
|---|---|---|
| `AGENTS.md` | `AGENTS.md` (0 B) | Repo rules for the AI |
| `agents/AGENTS.md` | `agents/AGENTS.md` (0 B) | Demo agent rules |
| `.env.example` | `.env.example` (0 B) | Variable names (no values) |
| `docs/spec/*.md` (7) | `docs/spec/*.md` (0 B) | Specs for each module |
| `docs/spec/webhook.md` | — | T6 spec |
| `scripts/d-registry.mjs` | `scripts/d-registry.mjs` (0 B) | Registry probe (read-only) |
| `scripts/d-keys.mjs` | — | Sign/send from a script (C2) |
| `scripts/check-task.mjs` | — | Guard to run after each task |
| `docs/sandbox/patchpass.yml` | — | Example config for the sandbox repo |

Therefore: `node scripts/d-registry.mjs` from the root **does not work** (it is empty); use
`node patchpass-handoff_1/scripts/d-registry.mjs`. Same for the specs: read them from
`patchpass-handoff_1/docs/spec/`. While the kit stays in a subfolder, the guard self-detects
as a false positive (see §6); T1 must copy the kit to the root.

## 4. Stack

- TypeScript, Next.js App Router (16.4.6), React 19, Tailwind 4, shadcn/@base-ui.
- Node **v22.22.2**; pnpm **12.3.4** via corepack (`corepack enable` + `corepack prepare pnpm@12.3.4 --activate`).
- `@concordium/web-sdk` must stay **exactly 12.1.0** (no `^` or `~`). It is NOT installed yet.
- Drizzle + Neon Postgres, Octokit, vitest (not installed yet; they arrive with T1/T6).
- The current `package.json` is named `my-project` (v0); renaming is optional.

### Useful commands

```bash
corepack enable
corepack prepare pnpm@12.3.4 --activate
pnpm install --fetch-timeout=900000 --network-concurrency=4   # the network is slow; it fails without this
pnpm dev                                                     # http://localhost:3000
pkill -f "next dev"                                          # stop the dev server
node patchpass-handoff_1/scripts/d-registry.mjs [TOKEN_ADDRESS]
node patchpass-handoff_1/scripts/check-task.mjs [--run] [--build] [--only "..."] [--allow "..."] [--base <rev>]
node patchpass-handoff_1/scripts/check-task.mjs --selftest   # 50 checks; must print SELFTEST: OK
pnpm tsx agents/<role>.ts --dry-run                          # exists after T11
```

## 5. Verified in this session (with evidence)

All of this was checked against Concordium's hosted MCP from this machine (the updated kit
still marks `network` and the testnet indices as `[UNVERIFIED]`; what is verified here takes precedence):

- `https://agent-registry-mcp.concordium.com/mcp` responds **HTTP 200**, **41 tools**.
  - Tools: `agent_by_external_reference`, `agent_by_token_address`, `agent_history`,
    `agent_of`, `agent_registry_capabilities`, `agents_by_owner`, `build_agent_badge`,
    `build_agent_card`, `build_cis8_canonical_bytes`, `build_cis8_register`, `build_cis8_revoke`,
    `build_cis8_update_metadata`, `build_register`, `build_revoke`, `build_set_agent_uri`,
    `build_set_agent_wallet`, `build_set_external_reference`, `build_set_external_registries`,
    `build_set_metadata`, `build_transfer`, `build_transfer_admin`, `build_update_operator`,
    `build_upgrade`, `check_account_badges`, `check_badge`, `contract_info`,
    `get_agent_wallet`, `get_agent_wallet_nonce`, `get_badge_json`, `get_metadata`, `is_active`,
    `list_agents`, `network_status`, `owner_of_key`, `parse_token_address`,
    `recent_registrations`, `recent_transfers`, `search_agents`,
    `set_agent_wallet_canonical_bytes`, `token_address`, `verify_agent_card`.
- **The hosted MCP DOES accept `network`** (`devnet | testnet | mainnet`; default `mainnet`).
  → **Always pass `network: "testnet"`.**
- `contract_info(network=testnet)` returns:
  - CIS-8004: **index 12802, subindex 0**; admin `3whdieGHx43KKRwQYbC5pAUdmWZ61B7yreNRU9i36MtdCvajR8`.
  - CIS-8: **index 12801, subindex 0**.
  - (They used to be "third-party values"; the official MCP confirms 12802/12801 are the testnet ones.)
- `setAgentWallet` (read from `tools/list` in this session; **not** tested end-to-end):
  - Canonical message of **162 bytes**:
    `"CIS-8004/v1/setAgentWallet"` (26) + `token_id` u64 LE (8) + `owner` (32) +
    `new_wallet` (32) + `wallet_set_nonce` u64 LE (8) + `deadline` u64 LE (8) +
    `contract_address` (16) + `genesis_hash` (32).
  - Signed with **pure ed25519, WITHOUT the `signMessage` prefix**, using the key of the **new** wallet.
  - `signature_hex` = 64-byte raw signature (wrapped as `AccountSignatures`) or a serialized map.
  - `deadline_unix_ms` must be the same when building the bytes and when sending.
  - Nonce: `get_agent_wallet_nonce`. The **current owner signs and sends** the TX.
  - The full flow was not reproduced; if the signature does not match, check the tool
    description before touching the message.
- `build_register`: requires `sender` and `network`; `agent_uri` and `metadata_hash_hex` are optional.
  The `Cis10` variant of `external_reference` **is rejected on live DevNet/TestNet**.
- `check_badge`: `id` can be a badge address or an account; returns the badge verdict.
- `verify_agent_card`: downloads `agent_uri` (if `fetch=true`), hashes it, and compares it with `metadata_hash`.

## 6. Blockers and immediate pending work

1. **C1 (gate) not closed**: there is no agent registered on testnet yet to run
   `node patchpass-handoff_1/scripts/d-registry.mjs <TOKEN_ADDRESS>`. The first half (tools/list +
   contract_info) **already passed**.
2. **C0 not done** (Ervin does it in the wallet): create `ownerA`, `ownerB`, `walletGood`,
   `walletSpam`, `issuer`; request CCD; ~10 CCD to each agent wallet; "Concordium testnet IP"
   identity for `ownerA`; register the good agent with `ownerA` (Developer portal or MCP);
   set `setAgentWallet` with the method above.
3. **C2 not run**: `d-keys.mjs --selftest` and then the real run with `--send` (the same piece for
   M2, M5, and anchors). Use a testnet-ONLY wallet.
4. **T1 incomplete**: `pnpm install`, `tsc`, and `build` already pass; missing: vitest + `test`
   script (`vitest run`) + a trivial test, `.github/workflows/ci.yml`, MIT `LICENSE` (ask for the
   holder), `THIRD_PARTY_NOTICES.md` (Fizzl13/x402-examples; copy the copyright line, do not invent
   it), `.gitignore` with `.env*`, `!.env.example`, `*.export`, `*.pem`, `node_modules`, `.next`, and
   the exact pin of `@concordium/web-sdk@12.1.0` (not installed yet).
5. **The guard fails today (expected)**: `gitignore` (missing `*.pem`/`*.export`) and `secrets`
   (it self-detects `patchpass-handoff_1/scripts/check-task.mjs:199` because the kit is not in
   `scripts/`). T1 fixes it by copying the kit to the root; `--selftest` does pass (50 checks).
6. **README** is a draft with placeholders: 68 `{{FILL}}`, 12 `{{CHECK}}`, 19 `{{S3}}`.
   Before publishing: `grep -n '{{' README.md` must print nothing.
7. **No external users**: there are no real maintainers or installations yet.
8. **Push pending**: `acdd539` is the only commit ahead of `origin/main`; it requires credentials.

## 7. Repo structure (after the move)

```
app/                      dashboard (v0) + dynamic routes [token], [account], [id]
components/               UI components (v0)
lib/contracts.ts          data shapes (source of truth; do NOT change without asking)
lib/sample-data.ts        sample data (v0)
lib/data.ts               dashboard data (v0; T10 connects it to real data)
lib/explorer.ts           explorer links
lib/format.ts             formatting
lib/utils.ts, lib/views.ts v0 utilities
lib/github/               (empty) webhook/checks -> T6/T8
lib/passport/             (empty) passport -> T4
lib/policy/               (empty) policy engine -> T7
lib/registry/             (empty) registry reads -> T3
agents/                   (empty) demo agents -> T2/T11
scripts/                  (empty) -> copy from patchpass-handoff_1/scripts + verify-strike.mjs (T9)
docs/spec/                (empty) -> copy from patchpass-handoff_1/docs/spec/
docs/CONTEXT.md           this file (committed in acdd539)
docs/PLAN.md              empty; long history: do not read unless asked
patchpass-handoff_1/      updated kit (do NOT commit)
patchpass-handoff_1.zip   leftover; pending deletion
project.zip               leftover; pending deletion
```

## 8. Hard rules (summary; details are in `patchpass-handoff_1/AGENTS.md`)

- **Never** ask for, print, log, or commit keys, seed phrase, or tokens. Testnet only.
- Do not open `.env*`; errors name variables, never values.
- One task at a time; before coding, restate the task and its success test in 2 lines.
- Touch **only** the files the task names. No refactors.
- **Do not invent** addresses, MCP tool names, SDK functions, or fields. If unknown: say "I don't
  know" and how to find out.
- If spec and code disagree, or something is missing: stop and ask.
- If a step fails twice: stop and report.
- The assistant **does not** run `git commit/push/reset/checkout/stash/rebase`: the owner commits
  after `check-task.mjs`. (Exception: `acdd539` was made at Ervin's explicit request.)
- `@concordium/web-sdk` exactly **12.1.0**. Do not upgrade.
- Pure logic (passport, policy, strikes, data-map) has unit tests without network.
- `app/`, `components/`, and the five v0 `lib/` files are not touched unless the task says so (T10 is
  the exception: use `--allow`).
- Reply in Spanish, short. Code/comments/names/commits in English. When done, report changed files
  in 5 lines and what was verified vs what was only assumed.

## 9. Step plan

### 9.1 Concordium steps (C0–C9)

| Step | What | Success |
|---|---|---|
| C0 | Accounts + registered agent (wallet/portal) | `TOKEN_ADDRESS` and correct owner |
| C1 | Read the registry from code (`d-registry.mjs`) | Prints owner, wallet, status, card, badge |
| C2 | Sign/send from a script (`d-keys.mjs`) | `--selftest` ok, send with visible hash and memo |
| C3 | Registry reader in TS (T3) | tests with real responses + clean `tsc` |
| C4 | Passport (T4) | spec vector + tests |
| C4b | Demo agents (T11) | `--dry-run` and good PR / spam PR |
| C5 | Policy (T7) | decision table + tests |
| C6 | Transferred-agent scene | `d-registry.mjs` shows the wallet cleared |
| C7 | Webhook with decision (T8) | good PR green / transferred red (`WALLET_MISMATCH`) |
| C8 | Strikes and anchor (T9) | 60 s window, anchor with memo, `verify-strike.mjs` ok |
| C9 | Real dashboard data (T10) | `data.md` acceptance on testnet |

### 9.2 Code tasks (T1–T11)

- **T1** scaffold (first, no dependencies): `pnpm install`, `pnpm tsc --noEmit`, and `pnpm build`
  on v0; do NOT rewrite `AGENTS.md`, `agents/AGENTS.md`, or `.env.example` (they must be the kit's;
  today they are empty at the root); `.gitignore` with `.env*`, `!.env.example`, `*.export`, `*.pem`,
  `node_modules`, `.next`; `test` script = `vitest run` + vitest + a trivial test;
  `.github/workflows/ci.yml` (lockfile, tsc, test, build); MIT `LICENSE` (ask for the holder);
  `THIRD_PARTY_NOTICES.md` for `Fizzl13/x402-examples` (copy the copyright line, do not invent).
  Do not touch `app/`, `components/`, or `lib/`.
- **T2** `agents/github.ts` (`ensureFork`, `syncFork`, `openPr`) + a smoke test in `SANDBOX_REPO` with a
  classic `public_repo` token; `--dry-run`; the PR appears from the machine account's fork, and the
  second run reuses the fork with another branch.
- **T3** `lib/registry/`: port the registry read to TS and return `AgentRecord`; tests with the real
  responses Ervin pastes after C1.
- **T4** `lib/passport/` (+ `lib/canonical.ts`): canonical JSON, signing, verification; spec vector
  and tests.
- **T6** webhook: `app/api/github/webhook/route.ts` + `lib/github/`; HMAC `X-Hub-Signature-256`,
  dedupe by `X-GitHub-Delivery` with a `webhook_deliveries` table (mark only when finished),
  `pull_request` and `check_run` routes, PatchPass check with 3 buttons; tests without network or DB.
  Ervin creates the GitHub App and Neon; the assistant never sees their secrets.
- **T7** `lib/policy/`: `config.ts`, `load.ts`, `standing.ts`, `decide.ts`, `actions.ts`,
  `reasons.ts`; pure logic; decision table, 7 steps, standing limits, and `parseConfig`.
- **T8** connect webhook + decision (needs T3/T4/T6/T7): on `pull_request`
  (`opened/synchronize/reopened/edited`) read the body and numeric ids; `loadConfig`; `verifyPassport`
  with registry + gRPC; owner identity and strikes (empty until T9); `decide`; create/update the
  check per `policy.md`; save to `pr_checks` per `data.md` (only `decided`, only public repos; on
  close, update status). Nothing throws: unexpected error = neutral check.
- **T9** `lib/strikes/`, `/api/jobs/tick`, `/api/owner/[account]`, `scripts/verify-strike.mjs`:
  `strikes` table + migrations, canonical record with hash and issuer signature, dispute window,
  anchor with memo, and public verification.
- **T10** real dashboard data: `lib/data-map.ts` (pure functions + tests), `lib/data.ts` with the
  four real bodies and `USING_SAMPLE_DATA = false`, `lib/network.ts` if missing,
  `export const dynamic = "force-dynamic"` in the layout and three pages (only if `next.config` does
  not use `cacheComponents`), `pr_checks` columns in a new migration if T8 left them incomplete. Do
  not touch anything else in `app/`/`components/`; use
  `--allow "lib/data.ts,app/layout.tsx,app/page.tsx,app/pr/[id]/page.tsx,app/owner/[account]/page.tsx"`.
- **T11** demo agents: `agents/env.ts`, `change.ts`, `good.ts`, `spam.ts`, `make-env.ts`; tests without
  network; `--dry-run` on both agents; variable names in `.env.example`. Do not touch `lib/`, `app/`,
  or `components/`.

Dependencies: T3←(C1 output), T4←spec, T7 independent, T6 independent, T8←T3/T4/T6/T7,
T9←T4/T6, T10←T8/T9, T11←T2/T4.

## 10. Names and variables (no values)

Testnet accounts: `ownerA` (verified owner of the good agent), `ownerB` (owner of the spam agent,
receives the strike), `walletGood` and `walletSpam` (sign passports, ~10 CCD each), `issuer`
(signs strikes and sends anchors, >=1 CCD). `custody` and `sponsor` are **no longer** used.

Variables (names; see `patchpass-handoff_1/.env.example`): `PATCHPASS_NETWORK`, `GITHUB_APP_ID`,
`GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`, `DATABASE_URL`, `GRPC_HOST`, `GRPC_PORT`,
`MCP_URL`, `ISSUER_ACCOUNT`, `ISSUER_KEY_HEX`, `DISPUTE_WINDOW_SECONDS`, `CRON_SECRET`,
`SANDBOX_REPO`, `GITHUB_AGENT_TOKEN`, `GOOD_AGENT_TOKEN`, `GOOD_WALLET_ADDRESS`,
`GOOD_WALLET_KEY_HEX`, `SPAM_AGENT_TOKEN`, `SPAM_WALLET_ADDRESS`, `SPAM_WALLET_KEY_HEX`.

## 11. Decisions already made

- Main project: **PatchPass**. Backup: differentiated Allowance (only if C1 fails).
- **x402 deposit cut** (2 Dec). Core = observe + verified-owner + strikes with an anchor.
- Default mode `observe`; `verified-owner` is free; nothing is charged.
- A strike is anchored with a 1 microCCD transfer + CBOR memo (SHA-256 hash of the signed record),
  after the dispute window (72 h; 60 s in the demo).
- Do not commit `patchpass-handoff_1/` or keys. Do not reuse code from previous projects without
  declaring it.

## 12. How to resume (checklist for the next AI)

1. Read this file + `patchpass-handoff_1/START-HERE.md` + `patchpass-handoff_1/AGENTS.md`.
2. Read only the task's module spec (`patchpass-handoff_1/docs/spec/<module>.md`).
3. Confirm state: `git status --short`, `git log --oneline -3`, does `pnpm dev` run?
4. If the task is Concordium-related and `TOKEN_ADDRESS` is missing, ask for it; do not invent addresses.
5. Before coding: restate the task + success test. Touch only the named files.
6. When done: from the root, `node patchpass-handoff_1/scripts/check-task.mjs --run` (or
   `--build`); report what was verified (with pasted output) and what was only assumed. The guard
   checks the SDK pin, `.gitignore`, forbidden files, secrets, `protected` (v0), and `scope`; it does
   not print values. `--selftest` gives 50 checks. If the assistant committed, use
   `--base <previous commit>`. Do not commit: the owner commits.
7. If something fails twice: stop and report.

## 13. Internal sources

- Full kit and tasks: `patchpass-handoff_1/START-HERE.md`.
- Rules: `patchpass-handoff_1/AGENTS.md`, `patchpass-handoff_1/agents/AGENTS.md`.
- Specs: `patchpass-handoff_1/docs/spec/{passport,policy,strikes,data,agents,webhook,registry-notes}.md`.
- Variables: `patchpass-handoff_1/.env.example`.
- Guard: `patchpass-handoff_1/scripts/check-task.mjs`.
- Submission README (draft): `README.md`.
- Long/historical plan: `docs/PLAN.md` (empty today). `AGENTS.md` says: do not read it unless asked.

## 14. Changes in the updated kit (reviewed on 7 Dec)

- `START-HERE.md` (+195 B): T1 more detailed (`.gitignore` exact, `vitest run`, CI, MIT LICENSE with
  a holder, `THIRD_PARTY_NOTICES.md` from Fizzl13); the guard runs **before** committing; `--base`
  when the assistant already committed; the owner commits after each passing task.
- `AGENTS.md` (+124 B): forbids `git commit/push/reset/checkout/stash/rebase`; adds
  `pnpm tsx agents/<role>.ts --dry-run`; requires unit tests without network for pure logic.
- `scripts/check-task.mjs` (25 812 → 37 288 B): now has `sdk-pin`, `gitignore`,
  `forbidden-files`, `secrets`, `log-secrets` (WARN), `protected`, and `scope`; `--base`, `--cwd`,
  `--only`, `--selftest`; 50 self-tests; requires running from the root. It no longer prints values.
- `docs/spec/*.md`, `scripts/d-registry.mjs`, `scripts/d-keys.mjs`, `.env.example`,
  `docs/sandbox/patchpass.yml`, and `agents/AGENTS.md` did not change size (assumed: same
  content).
- The kit **still** marks `network` and the testnet indices as `[UNVERIFIED]`; this session
  verified them against the MCP (see §5).
- Guard status today: expected FAIL on `gitignore` and `secrets` (self-detection of the kit in a
  subfolder). `--selftest` = OK (50 checks).
