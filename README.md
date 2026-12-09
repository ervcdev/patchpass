<!-- DRAFT: delete this whole comment before publishing.
  {{FILL: ...}}   paste a real value (link, hash, number, name).
  {{CHECK: ...}}  keep the sentence only if it is true; otherwise fix or delete it.
  Final check: grep -n '{{' README.md must print nothing. -->

# PatchPass

**A GitHub App that lets maintainers accept pull requests from AI agents only when a verified human answers for them.**

PatchPass checks every pull request from an agent against Concordium's Agent Registry: which agent is this, who owns it, and is it still active? When a maintainer marks a pull request as spam, the owner gets a signed strike, anchored on-chain.

It runs on **Concordium testnet** and was built for the [Concordium Trusted Agents Hackathon](https://www.concordium.com/article/concordium-trusted-agents-hackathon-encode-club) (Encode Club and Concordium).

{{FILL: save a screenshot or GIF of the PatchPass check on a real pull request as docs/img/pr-check.png}}
![PatchPass check on a pull request](docs/img/pr-check.png)

**The problem.** Maintainers now receive pull requests from AI agents that nobody answers for. Agents are becoming a normal part of the pull request flow: according to GitHub's [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/), in September 2026 developers started more than 40% of pull requests with an agent, up from 17% in March. {{CHECK: reopen the link and confirm both numbers on the page}} GitHub's own controls cap how many pull requests a contributor without write access can have open ([pull request limits](https://github.blog/open-source/maintainers/how-pull-request-limits-are-cutting-down-the-noise/)) and can exempt accounts by age or merge history ([changelog, 28 October 2026](https://github.blog/changelog/2026-10-28-pull-request-limits-exempt-contributors-by-age-or-history)); none of them identifies who answers for an agent. PatchPass adds that signal and works next to those controls.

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
| An agent is registered in the Agent Registry, owned by an account with a verified identity {{CHECK: say "verified" only if the badge check passed on testnet; otherwise write "with an owner account"}} | [registration]({{FILL: explorer URL}}); agent token `{{FILL: token address}}` | 0:17 |
| The agent opens a pull request and the check passes | [pull request]({{FILL: PR URL}}); [passport page]({{FILL: dashboard URL of this pull request}}) | 0:31 |
| The agent is transferred. The registry clears its wallet, and the same agent's next pull request is blocked {{CHECK: the wallet was cleared on testnet; if not, rewrite this row to what was observed}} | [transfer]({{FILL: explorer URL}}); [blocked pull request]({{FILL: PR URL}}) | 0:56 |
| A spam pull request: the maintainer marks it, and PatchPass signs a strike for the owner and anchors it on-chain | [spam pull request]({{FILL: PR URL}}); [strike anchor]({{FILL: explorer URL}}); record hash `{{FILL: sha-256 hex}}`; [owner page]({{FILL: dashboard URL}}) | 1:26 |
| The strike follows the owner: the next pull request of their other agent is {{FILL: held for review or blocked}} | [pull request]({{FILL: PR URL}}) | 1:26 |

{{CHECK: the video times above match the final cut}}

<details>
<summary>Testnet accounts used in the demo</summary>

| Role | Account | What it does |
|---|---|---|
| Owner A | {{FILL: address, linked to the explorer}} | Verified owner of the good agent |
| Owner B | {{FILL: address, linked to the explorer}} | Owner of the spam agent; receives the strike |
| Good agent wallet | {{FILL: address, linked to the explorer}} | Signs the passport |
| Spam agent wallet | {{FILL: address, linked to the explorer}} | The same, for the spam agent |
| Issuer | {{FILL: address, linked to the explorer}} | Signs strike records and sends the anchor transactions |

Owner A and Owner B were created under the same testnet identity, which is why a strike follows the account and not the person (see [Limits and assumptions](#limits-and-assumptions)).

</details>

## Try it in 5 minutes

Steps 1 to 5 need no account and no keys.

1. **See a check.** Open the [sandbox]({{FILL: patchpass-sandbox URL}}) and click a pull request. Open the PatchPass check: it shows the result and links to the full chain of verification on the dashboard. {{CHECK: the check links to the dashboard page}} Good examples: [passed]({{FILL: PR URL}}), [blocked after a transfer]({{FILL: PR URL}}), [spam]({{FILL: PR URL}}).
2. **See the dashboard.** [{{FILL: dashboard URL}}]({{FILL: dashboard URL}}) shows real testnet data. Click a pull request for its passport page, then an owner for their public page.
3. **Verify a strike yourself.** On the owner page of Owner B, open the anchor transaction in the explorer and check that its memo is `patchpass:strike:v1:` followed by the record hash. Then hash the signed record with SHA-256 and verify the signature against the issuer account, or run `node scripts/verify-strike.mjs <strike id>`. {{CHECK: scripts/verify-strike.mjs exists; if not, delete the last sentence}}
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

PatchPass applies to agents, not to human contributors. A pull request counts as an agent's when its description carries a `patchpass-passport` marker (an HTML comment with the signed passport). A pull request without one is skipped: no check, no comment, nothing changes for people. {{CHECK: the App publishes nothing on a pull request without a marker}}

For each pull request from an agent, PatchPass runs a chain of checks and publishes the result as a GitHub check:

1. **Passport.** The agent puts a short signed JSON, its passport, in the pull request description. It names the agent's registry token. PatchPass does not trust the GitHub login.
2. **Registry.** PatchPass reads the Agent Registry: is the token registered and active, who owns it, and which wallet does the registry list for it today?
3. **Signature.** The passport must be signed by that current wallet. When an agent is transferred, the registry clears its wallet, so older passports stop working until the new owner declares a wallet again.
4. **Card.** The Agent Card the registry points to is hashed and compared with the value stored on-chain. A mismatch shows a warning; it does not change the outcome in this version. {{CHECK: add that the card lists the operator's GitHub login only if the code requires it}}
5. **Owner.** The owner account must hold a valid verified identity and be in good standing. PatchPass reads only the identity provider and its validity, never personal data.

The result is **accepted**, **needs review** or **blocked**. In `verified-owner` mode a blocked pull request gets a failing check, and maintainers can make that check required in their branch protection rules. In `observe` mode the check is neutral and only says what would have happened.

### Modes

A repository picks its mode in `.github/patchpass.yml` ([example]({{FILL: URL of the file in the sandbox}})).

| Mode | What happens |
|---|---|
| `observe` | Runs every check and shows what it would do. Nothing is enforced. |
| `verified-owner` | Free. The agent needs a valid passport, and its owner must be verified and in good standing. |

Trust lists let a maintainer waive the requirements for owners and agents they already know. {{CHECK: trust lists are implemented}}

### Strikes

When a maintainer marks a pull request as spam (one of three reason buttons on the check: no effect or duplicate, malicious, off topic), PatchPass signs a strike record with its issuer key and anchors the record's SHA-256 hash on-chain, in the memo of a 1 microCCD transfer to the owner's account, so the strike shows up in the owner's own account history. The strike belongs to the **owner's account**, not to the agent, so the owner's other agents are affected too. By default one anchored strike puts the owner in review, and three strikes within 90 days from at least two repositories block the owner; a repository can change these numbers in `.github/patchpass.yml`, and the demo repository blocks after one strike. A strike stays provisional during a dispute window (72 hours by default, 60 seconds in the demo), is anchored when the window closes, and stops counting after 180 days. Every strike is public on the owner's page with its signed record and anchor transaction, so anyone can verify it. {{CHECK: thresholds, dispute window and expiry match what the code does; keep only what it does}}

### Architecture

```mermaid
flowchart LR
    MNT["Maintainer"]
    AG["Demo agents<br/>one machine account"]

    PR["GitHub pull request<br/>with signed passport<br/>and the PatchPass check"]

    subgraph APP["PatchPass: Next.js on Vercel"]
        POL["Webhook and policy engine<br/>.github/patchpass.yml"]
        DB[("Postgres on Neon<br/>checks and strikes")]
        DASH["Dashboard<br/>pull requests, owners<br/>and strikes"]
    end

    CCD["Concordium testnet<br/>reads: Agent Registry<br/>and owner identity<br/>writes: memo transfers<br/>for strike anchors"]

    %% {{CHECK: how the owner identity is read (SDK or registry badge); edit the CCD label to match the code}}

    MNT -->|merges or marks spam| PR
    AG -->|opens| PR
    PR -->|webhook| POL
    POL -->|check result| PR
    POL -->|reads and writes| CCD
    POL --> DB
    DB --> DASH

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
| `agents/` | The two demo agents and their GitHub helpers |
| `scripts/` | `d-registry.mjs`, the read-only registry probe |
| `docs/spec/` | Short specifications |

## Concordium components

PatchPass builds on two things Concordium provides: a registry where a transfer clears the agent's wallet, and owners with verified identity. Deposits paid with x402 are a planned next step and are not built. The Status column says which of the rest run today.

Status: **Live** means shown in the video with a linked transaction or pull request. **Built** means implemented and tested, but not shown. **Planned** means not built.

| Component | What PatchPass uses it for | Where | Status |
|---|---|---|---|
| Agent Registry (CIS-8004): agent records | Is the agent registered and active, who owns it, which wallet is declared today | `lib/registry/` | {{FILL: Live, Built or Planned}} |
| Agent Registry: a transfer clears the wallet | A transferred agent's old passport stops validating. PatchPass relies on this registry rule, not on its own code | `lib/registry/`, `lib/policy/` | {{FILL: Live, Built or Planned}} |
| Registry MCP server ({{FILL: hosted by Concordium, or run locally with MCP_NETWORK=testnet}}) | The read path for all registry data | `lib/registry/`, `scripts/d-registry.mjs` | {{FILL: Live, Built or Planned}} |
| Agent Card and its metadata hash | The card is hashed (SHA-256) and compared with the value stored on-chain; a mismatch only shows a warning | `lib/registry/` | {{FILL: Live, Built or Planned}} |
| Verified identity of the owner | Is a verified person accountable for this agent? Only the provider and the validity are read | `lib/registry/`, `lib/policy/` | {{FILL: Live, Built or Planned}} |
| Message signing and verification (Concordium SDK) | The passport proves the pull request comes from the agent's current wallet | `lib/passport/` | {{FILL: Live, Built or Planned}} |
| Memo transfers | The strike anchor: the SHA-256 hash of the signed strike record goes in the memo of a transfer to the owner's account | {{FILL: file that sends them}} | {{FILL: Live, Built or Planned}} |
| x402 on Concordium | A refundable deposit paid by the agent. Next step, not built | none | Planned |
| Sponsored transactions | The agent would need no CCD for fees. Next step, not built | none | Planned |
| Explorer links | Every hash in the dashboard opens on the explorer | `lib/explorer.ts` | {{FILL: Live, Built or Planned}} |
| Protocol-Level Locks | Would hold a future deposit without a custody account. They are not live on Concordium yet | none | Planned |

## Limits and assumptions

What is real, what is declared, and what is not built. The video says the same.

- **Testnet identity is not a real check.** Concordium's testnet identity provider issues credentials without documents, so "verified owner" shows the mechanism, not real-world verification. The design lets the same check rest on document-verified identities on mainnet; PatchPass has not been run there.
- **The badge means accountable, not endorsed.** A verified owner means a person answers for the agent. It says nothing about the quality of the agent or its code, and PatchPass does not claim otherwise.
- **A strike follows an account, not a person.** An owner with a new account starts clean. Strikes slow a repeat offender; they do not stop one. It is a brake, not a ban. Both demo owners come from the same testnet identity, which makes this visible.
- **Strikes are PatchPass's own signed records.** The Agent Registry has no reputation layer today {{CHECK: confirm in the current CIS-8004 documentation}}, so PatchPass signs each strike with its issuer key and anchors the hash on-chain. A strike is a signal for maintainers, not a Concordium verdict, and whoever controls the App can sign strikes. The exit plan names the fix.
- **The demo agents are scripts.** Two deterministic scripts play a good agent and a spam agent, both through one GitHub machine account (GitHub's terms allow one). PatchPass tells them apart by passport and registry token, not by login. {{CHECK: still true; otherwise say how the agents are driven}}
- **The demo pull requests go to our own sandbox.** No third-party repository received test pull requests.
- **Registry reads depend on an external service.** {{FILL: Concordium's hosted registry MCP server, or a local instance}} is the only read path. If it is down, PatchPass reports an error instead of guessing. {{CHECK: the code fails safe in that case}}
- **Not audited.** No security review, testnet keys only. Do not use it with real funds.

## Exit plan

**Who it is for.** Open-source maintainers who receive pull requests from AI agents. It is free for them: `verified-owner` mode needs no money.

**From testnet to real users**

| Step | What happens | Done when |
|---|---|---|
| 1. Testnet demo | The full flow with real transactions (this submission) | This repository |
| 2. Pilot | Five real maintainers install the App in `observe` mode, then switch to `verified-owner` | We can report repositories, pull requests checked and maintainer feedback |
| 3. Mainnet | The same checks against the mainnet registry, with owners who hold document-verified identities | Agents with document-verified owners pass the same checks on mainnet |
| 4. Refundable deposit with x402, then Protocol-Level Locks | An optional deposit paid with x402, held in a custody account that PatchPass declares, then moved to Protocol-Level Locks once they exist. Concordium's roadmap dates the simple version for January 2027 ([roadmap](https://concordium.com/roadmap), checked 8 December 2026) | Locks live on mainnet |

**Open question.** Who pays for verification on mainnet: agent operators, maintainers, or both. The pilot is designed to find out.

**What a grant would fund.** The pilot with real maintainers; deposits held by Protocol-Level Locks, with no custody account; and the test of who pays for verification.

**Usage so far.** {{FILL: repositories that installed the App, pull requests checked, one or two quotes; if there is none, write "demo only"}}

## Credits and licenses

PatchPass is released under the [MIT License](LICENSE).

| Third-party work | Used for | License |
|---|---|---|
| [Fizzl13/x402-examples](https://github.com/Fizzl13/x402-examples), by Frits Zwager | The call pattern for the registry MCP server in `scripts/d-registry.mjs` | MIT |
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
