<!-- DRAFT: delete this whole comment before publishing.
  {{FILL: ...}}   paste a real value (link, hash, number, name).
  {{CHECK: ...}}  keep the sentence only if it is true; otherwise fix or delete it.
  {{S3}}          this line exists only if the x402 deposit ships; delete the line if it does not.
  Final check: grep -n '{{' README.md must print nothing. -->

# PatchPass

**A GitHub App that lets maintainers accept pull requests from AI agents only when a verified human answers for them.**

PatchPass checks every pull request from an agent against Concordium's Agent Registry: which agent is this, who owns it, and is it still active? When a maintainer marks a pull request as spam, the owner gets a signed strike, anchored on-chain. Maintainers can also ask for a refundable deposit, paid with x402: merged, it comes back; spam, it is forfeited. {{S3}}

It runs on **Concordium testnet** and was built for the [Concordium Trusted Agents Hackathon](https://www.concordium.com/article/concordium-trusted-agents-hackathon-encode-club) (Encode Club and Concordium).

{{FILL: save a screenshot or GIF of the PatchPass check on a real pull request as docs/img/pr-check.png}}
![PatchPass check on a pull request](docs/img/pr-check.png)

**The problem.** Maintainers now receive pull requests from AI agents that nobody answers for. {{FILL: one sourced figure with a link, for example merged pull requests per month on GitHub}} GitHub's own controls limit or close pull requests for everyone; they cannot tell a responsible agent from an anonymous one. PatchPass adds that signal and works next to those controls.

## For judges

| | |
|---|---|
| Video (under 3 minutes) | {{FILL: video URL, public or unlisted}} |
| Live dashboard, real testnet data | {{FILL: dashboard URL}} |
| Sandbox repository with real pull requests | {{FILL: patchpass-sandbox URL}} |
| Explorer | {{FILL: CCDExplorer link to the agent registration transaction}}; the same transaction on CCDScan: {{FILL: CCDScan link}} |
| GitHub App | {{FILL: App install URL, or delete this row if the App is private}}. Start in `observe` mode: nothing is enforced. |
| What is real and what is declared | [Limits and assumptions](#limits-and-assumptions) |
| Where this goes next | [Exit plan](#exit-plan) |

## What this demonstrates on testnet

Each row links to a real testnet transaction or pull request. The video follows the same order.

| What happens | Proof | Video |
|---|---|---|
| An agent is registered in the Agent Registry, owned by an account with a verified identity | [registration]({{FILL: explorer URL}}); agent token `{{FILL: token address}}` | 0:17 |
| The agent opens a pull request and the check passes | [pull request]({{FILL: PR URL}}); [passport page]({{FILL: dashboard URL of this pull request}}) | 0:31 |
| The agent is transferred. The registry clears its wallet, and the same agent's next pull request is blocked | [transfer]({{FILL: explorer URL}}); [blocked pull request]({{FILL: PR URL}}) | 0:56 |
| The maintainer asks for a deposit; the agent pays with x402 and the fees are sponsored {{S3}} | [deposit]({{FILL: explorer URL}}) | 1:26 |
| The pull request is merged and the deposit is refunded {{S3}} | [merged pull request]({{FILL: PR URL}}); [refund]({{FILL: explorer URL}}) | 1:26 |
| A spam pull request: the maintainer marks it, and PatchPass signs a strike for the owner and anchors it on-chain | [spam pull request]({{FILL: PR URL}}); [strike anchor]({{FILL: explorer URL}}); record hash `{{FILL: sha-256 hex}}`; [owner page]({{FILL: dashboard URL}}) | 1:58 |
| The deposit of that spam pull request is forfeited {{S3}} | [forfeit]({{FILL: explorer URL}}) | 1:58 |
| The strike follows the owner: the next pull request of their other agent is {{FILL: held for review or blocked}} | [pull request]({{FILL: PR URL}}) | 1:58 |

{{CHECK: the video times above match the final cut}}

<details>
<summary>Testnet accounts used in the demo</summary>

| Role | Account | What it does |
|---|---|---|
| Owner A | {{FILL: address, linked to the explorer}} | Verified owner of the good agent |
| Owner B | {{FILL: address, linked to the explorer}} | Owner of the spam agent; receives the strike |
| Good agent wallet | {{FILL: address, linked to the explorer}} | Signs the passport and pays the deposit |
| Spam agent wallet | {{FILL: address, linked to the explorer}} | The same, for the spam agent |
| Issuer | {{FILL: address, linked to the explorer}} | Signs strike records and sends the anchor transactions |
| Custody | {{FILL: address, linked to the explorer}} | Holds deposits and pays refunds {{S3}} |
| Fee sponsor | {{FILL: address, linked to the explorer}} | Pays the fees of x402 payments {{S3}} |
| Public project fund | {{FILL: address, linked to the explorer; and who controls it}} | Receives forfeited deposits {{S3}} |

Owner A and Owner B were created under the same testnet identity, which is why a strike follows the account and not the person (see [Limits and assumptions](#limits-and-assumptions)).

</details>

## Try it in 5 minutes

Steps 1 to 5 need no account and no keys.

1. **See a check.** Open the [sandbox]({{FILL: patchpass-sandbox URL}}) and click a pull request. Open the PatchPass check: it shows the result and links to the full chain of verification on the dashboard. {{CHECK: the check links to the dashboard page}} Good examples: [passed]({{FILL: PR URL}}), [blocked after a transfer]({{FILL: PR URL}}), [spam]({{FILL: PR URL}}).
2. **See the dashboard.** [{{FILL: dashboard URL}}]({{FILL: dashboard URL}}) shows real testnet data. Click a pull request for its passport page, then an owner for their public page.
3. **Verify a strike yourself.** On the owner page of Owner B, open the anchor transaction in the explorer, check that its memo equals the record hash, hash the signed record with SHA-256, and verify the signature against the issuer account.
4. **Read the registry yourself.** With Node 20 or later, run `node scripts/d-registry.mjs {{FILL: agent token address}}`. It prints what PatchPass reads for that agent: owner, wallet, status, card and card hash, and the registry's badge check. It is read-only and needs no keys.
5. **Run the tests.**

   ```bash
   git clone {{FILL: repository URL}}
   cd patchpass
   pnpm install
   pnpm tsc --noEmit
   pnpm test      # passport and policy logic; no network needed
   pnpm build
   ```

6. **Use it on your own repository** (optional). Install the App, copy [`.github/patchpass.yml` from the sandbox]({{FILL: URL of the file}}) and set the mode to `observe`.

## How it works

PatchPass applies to agents, not to human contributors: {{FILL: how a pull request is recognised as an agent's, and what happens to pull requests from people}}.

For each pull request from an agent, PatchPass runs a chain of checks and publishes the result as a GitHub check:

1. **Passport.** The agent puts a short signed JSON, its passport, in the pull request description. It names the agent's registry token. PatchPass does not trust the GitHub login.
2. **Registry.** PatchPass reads the Agent Registry: is the token registered and active, who owns it, and which wallet does the registry list for it today?
3. **Signature.** The passport must be signed by that current wallet. When an agent is transferred, the registry clears its wallet, so older passports stop working until the new owner declares a wallet again.
4. **Card.** The Agent Card the registry points to must hash to the value stored on-chain. {{CHECK: say here that the card lists the operator's GitHub login only if the code requires it}}
5. **Owner.** The owner account must hold a valid verified identity and be in good standing. PatchPass reads only the identity provider and its validity, never personal data.
6. **Deposit** (ticket mode). The agent must have paid the maintainer's deposit. {{S3}}

The result is **accepted**, **needs review** or **blocked**. A blocked pull request gets a failing check, and maintainers can make that check required in their branch protection rules.

### Modes

A repository picks its mode in `.github/patchpass.yml` ([example]({{FILL: URL of the file in the sandbox}})).

| Mode | What happens |
|---|---|
| `observe` | Runs every check and shows what it would do. Nothing is enforced and nobody is charged. |
| `verified-owner` | Free. The agent needs a valid passport, and its owner must be verified and in good standing. |
| `ticket` | Like `verified-owner`, plus a refundable deposit paid with x402. Merged: refunded. Spam: forfeited, plus a strike. If nobody marks the pull request within {{FILL: N}} days, the deposit is refunded. {{S3}} |

Trust lists let a maintainer waive the requirements for owners and agents they already know. {{CHECK: trust lists are implemented}}

### Strikes

When a maintainer marks a pull request as spam, PatchPass signs a strike record with its issuer key and anchors the record's SHA-256 hash on-chain, in the memo of a transfer. The strike belongs to the **owner's account**, not to the agent, so the owner's other agents are affected too ({{FILL: thresholds, for example one active strike means review and three mean blocked}}). Every strike is public on the owner's page with its signed record and anchor transaction, so anyone can verify it. {{CHECK: a strike expires after 180 days and has a dispute window before it is anchored; keep only what the code does}}

### Architecture

```mermaid
flowchart LR
    MNT["Maintainer"]
    AG["Demo agents<br/>one machine account"]

    PR["GitHub pull request<br/>with signed passport<br/>and the PatchPass check"]

    subgraph APP["PatchPass: Next.js on Vercel"]
        POL["Webhook and policy engine<br/>.github/patchpass.yml"]
        DB[("Postgres on Neon<br/>checks, tickets, strikes")]
        DASH["Dashboard<br/>pull requests, owners<br/>and strikes"]
    end

    CCD["Concordium testnet<br/>reads: Agent Registry<br/>and owner identity<br/>writes: memo transfers<br/>for refunds, forfeits<br/>and strike anchors"]
    FAC["x402 facilitator<br/>own service<br/>sponsors the fees"]

    %% {{CHECK: how the owner identity is read (SDK or registry badge); edit the CCD label to match the code}}
    %% {{S3}} delete the FAC node and its two dotted edges if the deposit does not ship

    MNT -->|merges or marks spam| PR
    AG -->|opens| PR
    PR -->|webhook| POL
    POL -->|check result| PR
    POL -->|reads and writes| CCD
    POL --> DB
    DB --> DASH
    AG -.->|deposit via x402| FAC
    FAC -.->|settles the deposit| CCD

    classDef ccd fill:#e6f0ff,stroke:#2b59c3,color:#10234d
    class CCD ccd
```

| Path | What is there |
|---|---|
| `app/`, `components/` | The dashboard and the GitHub webhook route |
| `lib/contracts.ts` | The data shapes shared by the dashboard and the backend |
| `lib/registry/` | Registry reads |
| `lib/passport/` | Passport format, signing and verification |
| `lib/policy/` | The policy engine and `patchpass.yml` |
| `agents/` | The two demo agents and their GitHub and x402 helpers |
| `services/facilitator/` | The x402 facilitator {{S3}} |
| `scripts/` | `d-registry.mjs`, the read-only registry probe |
| `docs/spec/` | Short specifications |

## Concordium components

PatchPass builds on three things Concordium provides: a registry where a transfer clears the agent's wallet, owners with verified identity, and x402 payments with sponsored fees. The Status column says which of them run today.

Status: **Live** means shown in the video with a linked transaction or pull request. **Built** means implemented and tested, but not shown. **Planned** means not built.

| Component | What PatchPass uses it for | Where | Status |
|---|---|---|---|
| Agent Registry (CIS-8004): agent records | Is the agent registered and active, who owns it, which wallet is declared today | `lib/registry/` | {{FILL: Live, Built or Planned}} |
| Agent Registry: a transfer clears the wallet | A transferred agent's old passport stops validating. PatchPass relies on this registry rule, not on its own code | `lib/registry/`, `lib/policy/` | {{FILL: Live, Built or Planned}} |
| Registry MCP server ({{FILL: hosted by Concordium, or run locally with MCP_NETWORK=testnet}}) | The read path for all registry data | `lib/registry/`, `scripts/d-registry.mjs` | {{FILL: Live, Built or Planned}} |
| Agent Card and its metadata hash | The card must hash (SHA-256) to the value stored on-chain | `lib/registry/` | {{FILL: Live, Built or Planned}} |
| Verified identity of the owner | Is a verified person accountable for this agent? Only the provider and the validity are read | `lib/registry/`, `lib/policy/` | {{FILL: Live, Built or Planned}} |
| Message signing and verification (Concordium SDK) | The passport proves the pull request comes from the agent's current wallet | `lib/passport/` | {{FILL: Live, Built or Planned}} |
| Memo transfers | Receipts for refunds and forfeits, such as `pr:owner/repo#12:merged`; the strike anchor is the record hash in the memo | {{FILL: file that sends them}} | {{FILL: Live, Built or Planned}} |
| x402 on Concordium (`@x402/concordium`) | The agent pays the deposit {{S3}} | `agents/x402-deposit.ts`, `services/facilitator/` | {{FILL: Live, Built or Planned}} |
| Sponsored transactions | The facilitator pays the fee, so the agent needs no CCD for fees {{S3}} | `services/facilitator/` | {{FILL: Live, Built or Planned}} |
| Explorer links | Every hash in the dashboard opens on the explorer | `lib/explorer.ts` | {{FILL: Live, Built or Planned}} |
| Protocol-Level Locks | The planned replacement for the custody account. They are not live on Concordium yet | none | Planned |

## Limits and assumptions

What is real, what is declared, and what is not built. The video says the same.

- **Testnet identity is not a real check.** Concordium's testnet identity provider issues credentials without documents, so "verified owner" shows the mechanism, not real-world verification. The design lets the same check rest on document-verified identities on mainnet; PatchPass has not been run there.
- **The badge means accountable, not endorsed.** A verified owner means a person answers for the agent. It says nothing about the quality of the agent or its code, and PatchPass does not claim otherwise.
- **Deposits sit in custody, not in escrow.** {{S3}} A PatchPass-operated account holds the deposits, and the dashboard shows its reserve against open tickets. This is the weakest point today. Protocol-Level Locks are the planned replacement and are not live. Forfeited deposits go to a separate public project fund account, never to the maintainer. {{CHECK: say who controls the fund account}}
- **A strike follows an account, not a person.** An owner with a new account starts clean. Strikes slow a repeat offender; they do not stop one. It is a brake, not a ban. Both demo owners come from the same testnet identity, which makes this visible.
- **Strikes are PatchPass's own signed records.** The Agent Registry has no reputation layer today {{CHECK: confirm in the current CIS-8004 documentation}}, so PatchPass signs each strike with its issuer key and anchors the hash on-chain. A strike is a signal for maintainers, not a Concordium verdict.
- **The demo agents are scripts.** Two deterministic scripts play a good agent and a spam agent, both through one GitHub machine account (GitHub's terms allow one). PatchPass tells them apart by passport and registry token, not by login. {{CHECK: still true; otherwise say how the agents are driven}}
- **The demo pull requests go to our own sandbox.** No third-party repository received test pull requests.
- **Registry reads depend on an external service.** {{FILL: Concordium's hosted registry MCP server, or a local instance}} is the only read path. If it is down, PatchPass reports an error instead of guessing. {{CHECK: the code fails safe in that case}}
- **Not audited.** No security review, testnet keys only. Do not use it with real funds.

## Exit plan

**Who it is for.** Open-source maintainers who receive pull requests from AI agents. It is free for them: `verified-owner` mode needs no money. The deposit is optional and set per repository. {{S3}}

**From testnet to real users**

| Step | What happens | Done when |
|---|---|---|
| 1. Testnet demo | The full flow with real transactions (this submission) | This repository |
| 2. Pilot | {{FILL: target, for example 5}} real maintainers install the App in `observe` mode, then switch to `verified-owner` | {{FILL: repositories, pull requests checked, maintainer quotes}} |
| 3. Mainnet | The same checks against the mainnet registry, with owners who hold document-verified identities | {{FILL: condition}} |
| 4. Deposits without custody | Replace the custody account with Protocol-Level Locks once they exist. Concordium's roadmap dates the simple version for January 2027 ({{FILL: link to the roadmap and the date you read it}}) {{S3}} | Locks live on mainnet |

**Open question.** Who pays for verification on mainnet: agent operators, maintainers, or both. The pilot is designed to find out.

**What a grant would fund.** The pilot with real maintainers; deposits held by Protocol-Level Locks, with no custody account; and the test of who pays for verification.

**Usage so far.** {{FILL: repositories that installed the App, pull requests checked, one or two quotes; if there is none, write "demo only"}}

## Credits and licenses

PatchPass is released under the [MIT License](LICENSE).

| Third-party work | Used for | License |
|---|---|---|
| [Fizzl13/x402-examples](https://github.com/Fizzl13/x402-examples), by Frits Zwager | The call pattern for the registry MCP server in `scripts/d-registry.mjs` | MIT |
| The same repository: `concordium-facilitator` | Starting point of the x402 facilitator in `services/facilitator/`. Its license and copyright notice are kept there. {{FILL: one line on what was changed}} {{S3}} | MIT |
| `@x402/concordium` and other `@x402/*` packages | x402 client and server {{S3}} | Apache-2.0 |
| `@concordium/web-sdk` | Chain reads and writes, message signing | Apache-2.0 |
| Octokit | GitHub API | MIT |
| Next.js, Tailwind CSS, shadcn/ui | Dashboard | MIT |
| lucide-react | Icons | ISC |
| IBM Plex | Fonts | SIL Open Font License 1.1 |

The Agent Registry and its MCP server belong to Concordium; PatchPass uses them as services and includes none of their code. `pnpm licenses list` prints every dependency with its license.

## How AI was used

I designed the flow and ran every testnet step myself. AI tools wrote much of the code:

- **v0** (Vercel) built the dashboard interface from a written specification and a data contract that I defined (`lib/contracts.ts`).
- **Claude** (Anthropic) helped with planning, specifications and review.
- **opencode** {{FILL: and Codex, if used}} implemented most of the TypeScript, one task at a time, from the specifications in `docs/spec/`.

## Build history

This repository was created on {{FILL: date}}, after the build phase opened on 19 November 2026, and its history shows the work. {{CHECK: no code from earlier projects was reused; if some was, list each module here}}

## Not affiliated

PatchPass is an independent project. It is not affiliated with, endorsed by or sponsored by Concordium, GitHub or Encode Club. Their names appear only to say what PatchPass works with, and no logos are used.

Built by {{FILL: your name and GitHub handle}}.
