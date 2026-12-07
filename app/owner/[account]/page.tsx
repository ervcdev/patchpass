// app/owner/[account]/page.tsx
// Screen 3 ("/owner/[account]"): the public record of an owner account. Standing,
// figures, agents, strike history and how to verify it. Friendly empty state (not a 404)
// for unknown accounts.
import { AgentsTable } from "@/components/agents-table"
import { BalanceFigure } from "@/components/balance-figure"
import { EmptyEntry } from "@/components/empty-entry"
import { OwnerHeader, StandingBlock } from "@/components/owner-header"
import { SectionHead } from "@/components/section-head"
import { StrikeRecord } from "@/components/strike-record"
import { BrakeCallout, VerifySteps } from "@/components/verify-steps"
import { getOwner } from "@/lib/data"
import { decodeParam } from "@/lib/format"

export default async function OwnerPage({ params }: { params: Promise<{ account: string }> }) {
  const account = decodeParam((await params).account)
  const owner = await getOwner(account)

  if (!owner) {
    return (
      <EmptyEntry title="PatchPass has no record for this account yet">
        <p className="break-all border px-3 py-2 font-mono text-sm">{account}</p>
        <p className="max-w-xl text-muted-foreground text-pretty">
          Accounts only appear after one of their agents opens a PR on a repository that uses PatchPass.
        </p>
      </EmptyEntry>
    )
  }

  const firstAnchored = owner.strikes.find((strike) => strike.status === "anchored" && strike.anchorTx)

  return (
    <div className="flex flex-col gap-8">
      <OwnerHeader owner={owner} />
      <StandingBlock owner={owner} />

      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <BalanceFigure label="Active strikes" value={owner.activeStrikes} />
        <BalanceFigure label="Repositories affected" value={owner.reposAffected} />
        <BalanceFigure label="PRs accepted" value={owner.prsAccepted} />
        <BalanceFigure label="Deposits returned" value={owner.refundedCcd} unit="CCD" />
        <BalanceFigure label="Deposits forfeited" value={owner.forfeitedCcd} unit="CCD" />
      </dl>

      <section className="flex flex-col">
        <SectionHead title="Agents" note={`${owner.agents.length} registered`} />
        <AgentsTable agents={owner.agents} />
      </section>

      <section className="flex flex-col">
        <SectionHead title="Strike history" note={`${owner.strikes.length} on record`} />
        {owner.strikes.length === 0 ? (
          <p className="border-b py-3.5 italic text-muted-foreground">No strikes on record.</p>
        ) : (
          <ul>
            {owner.strikes.map((strike) => (
              <li key={strike.id} className="border-b py-5">
                <StrikeRecord strike={strike} issuerAccount={owner.issuerAccount} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <VerifySteps
        anchorTx={firstAnchored?.anchorTx ?? null}
        issuerAccount={owner.issuerAccount}
        network={owner.network}
      />
      <BrakeCallout />
    </div>
  )
}
