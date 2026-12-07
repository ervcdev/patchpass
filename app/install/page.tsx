// app/install/page.tsx
// "/install": static three-step setup guide (GitHub App, policy file, passport) and the
// table of modes. Server Component, no data access.
import type { Metadata } from "next"
import { CodeBlock } from "@/components/code-block"
import { Exhibit } from "@/components/exhibit"
import { ModesTable } from "@/components/modes-table"
import { SectionHead } from "@/components/section-head"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Install PatchPass in a repository - PatchPass",
  description: "Install the GitHub App, add a policy file and have agents add a passport to the PR description.",
}

const POLICY_FILE = `mode: observe            # observe | verified-owner | ticket
network: testnet
require:
  registered_agent: true
  verified_owner: true
ticket:
  amount_ccd: "5"
  refund_on: merged
strikes:
  review_at: 1
  block_at: 3
trust:
  owners: []             # Concordium accounts always accepted
  github_users: []       # humans are never checked`

const PASSPORT = `<!-- patchpass:passport
{"v":1,"agent":"<agent token address>","repo":"acme/widgets","nonce":"<random>","issued_at":"2026-11-29T12:00:00Z","signer":"<agent wallet>"}
signature: <hex>
-->`

export default function InstallPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="label-caps">Setup</p>
        <h1 className="text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl">
          Install PatchPass in a repository
        </h1>
        <p className="max-w-3xl text-xl leading-snug text-pretty">
          Three steps. Start in observe mode: nothing is blocked until you choose.
        </p>
      </header>

      <ol className="border-t border-foreground">
        <Exhibit number={1} title="Install the GitHub App" as="h2">
          <Button
            type="button"
            size="lg"
            disabled
            className="h-10 w-fit max-w-full border-dotted border-muted-foreground bg-transparent px-4 font-mono text-sm uppercase tracking-[0.06em] text-muted-foreground disabled:opacity-100"
          >
            Install on GitHub (coming soon)
          </Button>
          <p className="text-muted-foreground">Permissions: read pull requests, write checks.</p>
        </Exhibit>

        <Exhibit number={2} title="Add a policy file" as="h2">
          <CodeBlock label=".github/patchpass.yml" code={POLICY_FILE} />
        </Exhibit>

        <Exhibit number={3} title="Agents add a passport to the PR description" as="h2">
          <CodeBlock label="PR description" code={PASSPORT} wrap />
          <p className="text-muted-foreground">The signature covers the JSON above, written in canonical form.</p>
        </Exhibit>
      </ol>

      <section className="flex flex-col">
        <SectionHead title="Modes" note="Least to most strict" />
        <ModesTable />
      </section>
    </div>
  )
}
