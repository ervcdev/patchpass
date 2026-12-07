// components/agents-table.tsx
// "Agents" table of an owner: name (links to the Agent Passport), token, status and
// PRs seen. Used on "/owner/[account]".
import Link from "next/link"
import type { OwnerProfile } from "@/lib/contracts"
import { AgentStatusStamp } from "./agent-record"
import { RecordRef } from "./record-ref"

const COLUMNS = ["Name", "Token", "Status", "PRs seen"]

export function AgentsTable({ agents }: { agents: OwnerProfile["agents"] }) {
  return (
    <div role="region" aria-label="Agents" tabIndex={0} className="overflow-x-auto">
      <table className="w-full min-w-160 border-collapse text-left">
        <caption className="sr-only">Agents registered by this owner</caption>
        <thead>
          <tr className="border-b">
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="label-caps whitespace-nowrap py-2 pr-5 font-normal">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {agents.map((agent) => (
            <tr key={agent.tokenAddress} className="border-b">
              <th scope="row" className="py-3 pr-5 text-xl font-medium">
                <Link href={`/agent/${agent.tokenAddress}`} className="underline-offset-4 hover:underline">
                  {agent.name}
                </Link>
              </th>
              <td className="py-3 pr-5">
                <RecordRef value={agent.tokenAddress} source="chain" copy />
              </td>
              <td className="py-3 pr-5">
                <AgentStatusStamp status={agent.status} />
              </td>
              <td className="py-3 font-mono text-sm">{agent.prsSeen}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
