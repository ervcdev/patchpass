// app/agent/[token]/page.tsx
// Screen 4 ("/agent/[token]"): the Agent Passport. One register entry per agent: its
// reputation timeline in the reading column, its registry identity and its accountable
// owner on the sheet beside it. Friendly empty state (not a 404) for unknown tokens.
import { AgentIdentityFields, AgentStatusStamp } from "@/components/agent-record"
import { EmptyEntry } from "@/components/empty-entry"
import { Field } from "@/components/field"
import { OwnerRecordSection } from "@/components/owner-record"
import { RecordRef } from "@/components/record-ref"
import { RecordSheet } from "@/components/record-sheet"
import { ReputationTimeline } from "@/components/reputation-timeline"
import { SectionHead } from "@/components/section-head"
import { getAgentPassport } from "@/lib/data"
import { decodeParam } from "@/lib/format"

export default async function AgentPage({ params }: { params: Promise<{ token: string }> }) {
  const token = decodeParam((await params).token)
  const passport = await getAgentPassport(token)

  if (!passport) {
    return (
      <EmptyEntry title="The register has no entry for this agent yet">
        <p className="break-all border px-3 py-2 font-mono text-sm">{token}</p>
        <p className="max-w-xl text-muted-foreground text-pretty">
          Agents only appear after they open a pull request on a repository that uses PatchPass.
        </p>
      </EmptyEntry>
    )
  }

  const prsOnRecord = passport.events.filter((event) => event.kind === "check").length

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="label-caps">Agent register · entry</p>
          <h1 className="break-words text-5xl font-medium leading-none tracking-tight md:text-6xl">
            {passport.name}
          </h1>
        </div>
        <AgentStatusStamp status={passport.status} />
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col">
          <SectionHead
            title="Reputation timeline"
            note={`${passport.prsSeen} PRs seen · ${prsOnRecord} in this ledger`}
          />
          <ReputationTimeline events={passport.events} />
        </section>

        <RecordSheet as="aside" aria-label="Records" className="gap-7">
          <section className="flex flex-col gap-2">
            <h2 className="label-caps">Identity of the agent</h2>
            <dl>
              {passport.record ? (
                <AgentIdentityFields agent={passport.record} />
              ) : (
                <Field label="Token">
                  <RecordRef value={passport.tokenAddress} source="chain" copy />
                </Field>
              )}
            </dl>
            {!passport.record && (
              <p className="text-muted-foreground text-pretty">
                No registry reading on record yet: none of this agent&apos;s pull requests are in this ledger.
              </p>
            )}
          </section>
          <OwnerRecordSection owner={passport.owner} />
          <p className="border-l-[3px] border-signal pl-3 italic text-pretty">
            A named, accountable owner. Not a statement about code quality.
          </p>
        </RecordSheet>
      </div>
    </div>
  )
}
