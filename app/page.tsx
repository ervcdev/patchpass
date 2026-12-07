// app/page.tsx
// Screen 1 ("/"): the ledger. A one-sentence summary, the entries waiting for a person
// first, then everything policy decided on its own, closed by the custody balance.
// Server Component: reads ?outcome= and filters on the server.
import { CustodyBalance } from "@/components/custody-balance"
import { LedgerEmpty, LedgerSection } from "@/components/ledger"
import { OutcomeFilter } from "@/components/outcome-filter"
import { OUTCOMES } from "@/components/status-meta"
import type { Outcome, Overview } from "@/lib/contracts"
import { getOverview, listLedgerEntries } from "@/lib/data"
import { awaitsMaintainer } from "@/lib/views"

function parseOutcome(raw: string | string[] | undefined): Outcome | null {
  const value = Array.isArray(raw) ? raw[0] : raw
  return OUTCOMES.find((outcome) => outcome === value) ?? null
}

function Lead({ overview }: { overview: Overview }) {
  const waiting = overview.needsReview
  return (
    <p className="max-w-4xl text-2xl leading-snug text-pretty md:text-[1.75rem]">
      Of <b className="font-semibold">{overview.prsChecked}</b> pull requests checked,{" "}
      <b className="font-semibold">{overview.accepted}</b> were accepted and{" "}
      <b className="font-semibold">{overview.blocked}</b> blocked.{" "}
      {waiting > 0 ? (
        <span className="needs-person font-medium">
          {waiting} {waiting === 1 ? "is" : "are"} waiting for a maintainer.
        </span>
      ) : (
        "None are waiting for a maintainer."
      )}
    </p>
  )
}

export default async function LedgerPage({
  searchParams,
}: {
  searchParams: Promise<{ outcome?: string | string[] }>
}) {
  const [query, overview, entries] = await Promise.all([searchParams, getOverview(), listLedgerEntries()])
  const active = parseOutcome(query.outcome)
  const visible = active ? entries.filter((entry) => entry.pr.outcome === active) : entries
  const awaiting = visible.filter((entry) => awaitsMaintainer(entry.pr))
  const decided = visible.filter((entry) => !awaitsMaintainer(entry.pr))

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="label-caps">Pull requests checked against the Concordium Agent Registry</h1>
        <Lead overview={overview} />
      </header>

      <section aria-label="Ledger entries" className="flex flex-col gap-6">
        <OutcomeFilter prs={entries.map((entry) => entry.pr)} active={active} />
        {visible.length === 0 ? (
          <LedgerEmpty />
        ) : (
          <>
            {(awaiting.length > 0 || !active) && (
              <LedgerSection
                title="Awaiting you"
                entries={awaiting}
                emptyText="Nothing is waiting for a maintainer."
              />
            )}
            {decided.length > 0 && <LedgerSection title="Decided by policy" entries={decided} />}
          </>
        )}
      </section>

      <CustodyBalance overview={overview} />
    </div>
  )
}
