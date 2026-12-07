// components/passport-details.tsx
// The signed passport exactly as found in the PR description: signer, two
// yes/no/unknown answers and the raw JSON in a native <details>.
// Used on "/pr/[id]" below the exhibits.
import type { PassportCheck } from "@/lib/contracts"
import { Disclosure, MonoBlock } from "./disclosure"
import { Field } from "./field"
import { RecordRef } from "./record-ref"
import { SectionHead } from "./section-head"
import { TriState } from "./tri-state"

export function PassportDetails({ passport }: { passport: PassportCheck }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHead title="Passport as found" note="PR description" />
      <dl className="border-b [&>div:first-child]:border-t-0">
        <Field label="Signer named in the passport">
          {passport.signer ? (
            <RecordRef value={passport.signer} source="local" copy />
          ) : (
            <span className="text-muted-foreground">none</span>
          )}
        </Field>
        <Field label="Signature valid">
          <TriState value={passport.signatureValid} />
        </Field>
        <Field label="Signer is the registry's current wallet">
          <TriState value={passport.signerIsCurrentWallet} />
        </Field>
      </dl>
      <Disclosure summary="Raw passport">
        {passport.rawJson ? (
          <MonoBlock>{passport.rawJson}</MonoBlock>
        ) : (
          <p className="text-muted-foreground">No passport found</p>
        )}
      </Disclosure>
    </section>
  )
}
