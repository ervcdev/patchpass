// components/transaction-record.tsx
// The money trail of one pull request: deposit in, refund or forfeit out, what is still
// held, each with its status and its transaction. Says so plainly when no deposit exists.
// Used on "/pr/[id]".
import type { Mode, TicketRecord } from "@/lib/contracts"
import { accountUrl, txUrl } from "@/lib/explorer"
import { MODE_LABEL, TICKET_LABEL } from "@/lib/format"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"
import { TICKET_TONE } from "./status-meta"

function Movement({ label, amount, tx }: { label: string; amount: string; tx?: string | null }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-t py-2">
      <dt>{label}</dt>
      <dd className="whitespace-nowrap font-mono text-sm">{amount}</dd>
      {tx && (
        <dd className="col-span-2">
          <RecordRef value={tx} source="chain" href={txUrl(tx)} copy />
        </dd>
      )}
    </div>
  )
}

export function TransactionRecord({ ticket, mode }: { ticket: TicketRecord | null; mode: Mode }) {
  if (!ticket) {
    return (
      <section className="flex flex-col gap-2">
        <h2 className="label-caps">Transaction record</h2>
        <p className="border-t pt-2 text-muted-foreground">
          {mode === "ticket"
            ? "No deposit was received for this pull request."
            : `${MODE_LABEL[mode]} mode: no deposit is required, so no money moved.`}
        </p>
      </section>
    )
  }

  const settled = ticket.status !== "held"
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="label-caps">Transaction record</h2>
        <Stamp tone={TICKET_TONE[ticket.status]}>{TICKET_LABEL[ticket.status]}</Stamp>
      </div>
      <dl>
        <Movement label="Deposit received" amount={`+ ${ticket.amountCcd} CCD`} tx={ticket.depositTx} />
        {settled && (
          <Movement
            label={ticket.status === "forfeited" ? "Forfeited to the project fund" : "Returned"}
            amount={`− ${ticket.amountCcd} CCD`}
            tx={ticket.settleTx}
          />
        )}
        <Movement label="Held for this pull request" amount={`${settled ? "0.00" : ticket.amountCcd} CCD`} />
        {ticket.settleTx && ticket.memo && (
          <div className="flex flex-col gap-1 border-t py-2">
            <dt>Memo on the transfer</dt>
            <dd>
              <code className="on-chain break-all font-mono text-sm">{ticket.memo}</code>
            </dd>
          </div>
        )}
      </dl>
      {ticket.status === "forfeited" && ticket.forfeitedTo && (
        <p className="italic text-pretty">
          Paid to <RecordRef value={ticket.forfeitedTo} source="chain" href={accountUrl(ticket.forfeitedTo)} />. Never
          to the maintainer, never to PatchPass.
        </p>
      )}
    </section>
  )
}
