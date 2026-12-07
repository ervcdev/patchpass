// components/site-footer.tsx
// Fixed reading legend: what blue, dotted, orange and the four check cells mean, plus the
// standing caveat that identity is not code safety. Rendered by app/layout.tsx.
import type { StepStatus } from "@/lib/contracts"
import { STEP_STATUS_LABEL } from "@/lib/format"
import { ChainCell } from "./chain-glyph"

const CELLS: StepStatus[] = ["pass", "warn", "fail", "skipped"]

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pb-12 md:px-8">
      <div className="flex flex-col gap-3 border-t border-foreground pt-4">
        <h2 className="label-caps">How to read this ledger</h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
          <li>
            <span className="on-chain">Blue, solid underline</span> read from Concordium
          </li>
          <li>
            <span className="local-record">Dotted underline</span> PatchPass local record
          </li>
          <li>
            <span className="needs-person">Orange</span> a person needs to look
          </li>
        </ul>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
          {CELLS.map((status) => (
            <li key={status} className="flex items-center gap-2">
              <ChainCell status={status} />
              {STEP_STATUS_LABEL[status]}
            </li>
          ))}
        </ul>
        <p className="italic text-muted-foreground text-pretty">
          A verified identity says who is accountable for a contribution. It never says the code is safe.
        </p>
      </div>
    </footer>
  )
}
