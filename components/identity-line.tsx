// components/identity-line.tsx
// Says whether an owner holds a valid identity credential (provider and validity only,
// never attributes). `compact` is the short form for a record row.
// Used by OwnerRecord and the header of "/owner/[account]".
import type { IdentityInfo } from "@/lib/contracts"
import { formatDate } from "@/lib/format"
import { Stamp } from "./stamp"

export function IdentityLine({ identity, compact = false }: { identity: IdentityInfo | null; compact?: boolean }) {
  if (!identity || !identity.valid) return <Stamp tone="stop">No valid identity credential</Stamp>
  const provider = identity.providerName ?? `provider #${identity.providerId}`
  if (compact) {
    return (
      <span>
        <span className="on-chain">{provider}</span>, to {formatDate(identity.validTo)}
      </span>
    )
  }
  return (
    <p className="text-pretty">
      Holds an identity credential from <span className="on-chain">{provider}</span>, valid until{" "}
      {formatDate(identity.validTo)}.
    </p>
  )
}
