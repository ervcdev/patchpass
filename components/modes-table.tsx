// components/modes-table.tsx
// Static table comparing the three repository modes. Mode names come from MODE_LABEL
// so they match the wording on the other screens. Used on "/install".
import type { Mode } from "@/lib/contracts"
import { MODE_LABEL } from "@/lib/format"

const COLUMNS = ["Mode", "What it does", "Who it suits"]
const CELL = "py-3 pr-5 align-top"

const ROWS: { mode: Mode; does: string; suits: string }[] = [
  {
    mode: "observe",
    does: "Checks every PR and reports what it would do. Never blocks.",
    suits: "Trying it out.",
  },
  {
    mode: "verified-owner",
    does: "Blocks agents that are unregistered, or whose owner has no valid identity.",
    suits: "Repos with agent traffic.",
  },
  {
    mode: "ticket",
    does: "Everything above plus a refundable deposit per PR.",
    suits: "Repos hit by spam.",
  },
]

export function ModesTable() {
  return (
    <div role="region" aria-label="Modes" tabIndex={0} className="overflow-x-auto">
      <table className="w-full min-w-160 border-collapse text-left">
        <caption className="sr-only">The three PatchPass modes, from least to most strict</caption>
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
          {ROWS.map((row) => (
            <tr key={row.mode} className="border-b">
              <th scope="row" className={`${CELL} whitespace-nowrap text-xl font-medium`}>
                {MODE_LABEL[row.mode]}
              </th>
              <td className={CELL}>{row.does}</td>
              <td className={`${CELL} text-muted-foreground`}>{row.suits}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
