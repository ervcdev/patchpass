// components/custody-balance.tsx
// The closing balance of the ledger: reserve against open tickets, money returned and
// forfeited, strikes anchored, and an honest statement of who holds the deposits.
// Used at the foot of "/".
import type { Overview } from "@/lib/contracts"
import { accountUrl } from "@/lib/explorer"
import { BalanceFigure } from "./balance-figure"
import { RecordRef } from "./record-ref"

export function CustodyBalance({ overview }: { overview: Overview }) {
  const backed = parseFloat(overview.custodyBalanceCcd) >= parseFloat(overview.openTicketsCcd)
  return (
    <section aria-labelledby="custody-title" className="rule-double-t flex flex-col gap-4 pt-4">
      <h2 id="custody-title" className="text-2xl font-medium italic leading-snug">
        Custody balance
      </h2>
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <BalanceFigure label="Reserve" value={overview.custodyBalanceCcd} unit="CCD" source="chain" />
        <BalanceFigure label="In open tickets" value={overview.openTicketsCcd} unit="CCD" />
        <BalanceFigure label="Returned" value={overview.refundedCcd} unit="CCD" />
        <BalanceFigure label="Forfeited" value={overview.forfeitedCcd} unit="CCD" />
        <BalanceFigure label="Strikes anchored" value={overview.strikesAnchored} source="chain" />
      </dl>
      <p className="max-w-4xl text-pretty">
        {backed ? "Fully backed. " : <span className="needs-person">Under-collateralised.</span>}{" "}
        Deposits are held by a PatchPass-operated account{" "}
        <RecordRef
          value={overview.custodyAccount}
          source="chain"
          href={accountUrl(overview.custodyAccount, overview.network)}
          copy
        />{" "}
        (custody), not by a contract. See README.
      </p>
    </section>
  )
}
