// app/pr/[id]/page.tsx
// Screen 2 ("/pr/[id]"): the evidence of one contribution. Verdict, decision record and
// exhibits in the reading column; transaction, agent, owner and strike records on the
// sheet beside it. Server Component.
import { notFound } from "next/navigation"
import { AgentRecordSection } from "@/components/agent-record"
import { Exhibits } from "@/components/exhibits"
import { OwnerRecordSection } from "@/components/owner-record"
import { PassportDetails } from "@/components/passport-details"
import { PrHeader } from "@/components/pr-header"
import { RecordSheet } from "@/components/record-sheet"
import { StrikeRecord } from "@/components/strike-record"
import { TransactionRecord } from "@/components/transaction-record"
import { Verdict } from "@/components/verdict"
import { getPullRequest } from "@/lib/data"

export default async function PullRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pr = await getPullRequest(id)
  if (!pr) notFound()

  return (
    <div className="flex flex-col gap-8">
      <PrHeader pr={pr} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-8">
          <Verdict pr={pr} />
          <Exhibits steps={pr.steps} />
          <PassportDetails passport={pr.passport} />
        </div>
        <RecordSheet as="aside" aria-label="Records" className="gap-7">
          <TransactionRecord ticket={pr.ticket} mode={pr.mode} />
          <AgentRecordSection agent={pr.agent} />
          <OwnerRecordSection owner={pr.owner} />
          {pr.strike && <StrikeRecord strike={pr.strike} as="h2" />}
        </RecordSheet>
      </div>
    </div>
  )
}
