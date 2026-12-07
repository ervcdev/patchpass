// components/owner-record.tsx
// "Owner identity record": the accountable account, its credential and its standing,
// with a link to the public owner page. Used on "/pr/[id]" and "/agent/[token]".
import Link from "next/link"
import type { PullRequestDetail } from "@/lib/contracts"
import { accountUrl } from "@/lib/explorer"
import { STANDING_LABEL } from "@/lib/format"
import { Field } from "./field"
import { IdentityLine } from "./identity-line"
import { RecordRef } from "./record-ref"
import { Stamp } from "./stamp"
import { STANDING_TONE } from "./status-meta"

export function OwnerRecordSection({ owner }: { owner: PullRequestDetail["owner"] }) {
  if (!owner) {
    return (
      <section className="flex flex-col gap-2">
        <h2 className="label-caps">Owner identity record</h2>
        <p className="border-t pt-2 text-muted-foreground">No owner identified</p>
      </section>
    )
  }
  return (
    <section className="flex flex-col gap-2">
      <h2 className="label-caps">Owner identity record</h2>
      <dl>
        <Field label="Account">
          <RecordRef value={owner.account} source="chain" href={accountUrl(owner.account)} copy />
        </Field>
        <Field label="Credential">
          <IdentityLine identity={owner.identity} compact />
        </Field>
        <Field label="Standing">
          <Stamp tone={STANDING_TONE[owner.standing]}>{STANDING_LABEL[owner.standing]}</Stamp>
        </Field>
        <Field label="Active strikes">
          <span className="font-mono text-sm">{owner.activeStrikes}</span>
        </Field>
      </dl>
      <Link href={`/owner/${owner.account}`} className="w-fit underline underline-offset-4 hover:decoration-2">
        Open the owner record
      </Link>
    </section>
  )
}
