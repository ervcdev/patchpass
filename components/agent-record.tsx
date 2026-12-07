// components/agent-record.tsx
// What the registry says about an agent today: status, token, registry, wallet, card
// hash and badge. AgentRecordSection (with the name and a link to the Agent Passport) is
// used on "/pr/[id]"; AgentIdentityFields is reused on "/agent/[token]".
import Link from "next/link"
import type { AgentRecord, AgentStatus } from "@/lib/contracts"
import { accountUrl } from "@/lib/explorer"
import { AGENT_STATUS_LABEL } from "@/lib/format"
import { Field } from "./field"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"
import { AGENT_TONE } from "./status-meta"
import { TriState } from "./tri-state"

export function AgentStatusStamp({ status }: { status: AgentStatus }) {
  return (
    <Stamp tone={AGENT_TONE[status]}>
      {status === "active" ? "Active in registry" : AGENT_STATUS_LABEL[status]}
    </Stamp>
  )
}

export function AgentIdentityFields({ agent }: { agent: AgentRecord }) {
  return (
    <>
      <Field label="Token">
        <RecordRef value={agent.tokenAddress} source="chain" copy />
      </Field>
      <Field label="Registry">
        <span className="on-chain font-mono text-sm">{agent.registry}</span>
      </Field>
      <Field label="Agent wallet">
        {agent.agentWallet ? (
          <RecordRef value={agent.agentWallet} source="chain" href={accountUrl(agent.agentWallet)} copy />
        ) : (
          <Stamp tone="stop">None: cleared by the registry</Stamp>
        )}
      </Field>
      <Field label="Card hash">
        <RecordRef value={agent.metadataHashHex} source="chain" head={8} tail={7} copy />
      </Field>
      <Field label="Card matches hash">
        <TriState value={agent.cardMatchesHash} />
      </Field>
      <Field label="Registry badge">
        <TriState value={agent.hasBadge} labels={["present", "absent", "unknown"]} noTone="void" />
      </Field>
    </>
  )
}

export function AgentRecordSection({ agent }: { agent: AgentRecord | null }) {
  if (!agent) {
    return (
      <section className="flex flex-col gap-2">
        <h2 className="label-caps">Agent</h2>
        <p className="border-t pt-2 text-muted-foreground">No agent identified</p>
      </section>
    )
  }
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="label-caps">Agent</h2>
        <AgentStatusStamp status={agent.status} />
      </div>
      <Link
        href={`/agent/${agent.tokenAddress}`}
        className="w-fit text-3xl font-medium leading-tight tracking-tight underline-offset-4 hover:underline"
      >
        {agent.name}
        <span className="sr-only">: open the agent passport</span>
      </Link>
      <dl>
        <AgentIdentityFields agent={agent} />
      </dl>
    </section>
  )
}
