// components/owner-header.tsx
// Header of the public owner record (full address, copy, explorer link, identity) and
// the standing block under it. Used on "/owner/[account]".
import { ArrowUpRight } from "lucide-react"
import type { OwnerProfile } from "@/lib/contracts"
import { accountUrl } from "@/lib/explorer"
import { STANDING_LABEL } from "@/lib/format"
import { CopyButton } from "./copy-button"
import { IdentityLine } from "./identity-line"
import { Stamp } from "./stamp"
import { STANDING_TONE } from "./status-meta"

export function OwnerHeader({ owner }: { owner: OwnerProfile }) {
  return (
    <header className="flex flex-col gap-3">
      <p className="label-caps">Owner identity record · {owner.network}</p>
      <h1 className="break-all font-mono text-xl font-medium leading-snug lg:text-[1.75rem]">{owner.account}</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm">
        <CopyButton value={owner.account} />
        <a
          href={accountUrl(owner.account, owner.network)}
          target="_blank"
          rel="noopener noreferrer"
          className="on-chain inline-flex items-center gap-0.5 hover:decoration-2"
        >
          Open in the explorer
          <ArrowUpRight className="size-3.5" aria-hidden />
          <span className="sr-only">(new tab)</span>
        </a>
      </div>
      <IdentityLine identity={owner.identity} />
    </header>
  )
}

export function StandingBlock({ owner }: { owner: OwnerProfile }) {
  return (
    <section
      aria-label="Standing"
      className="flex flex-col items-start gap-3 border-y border-foreground py-4 md:flex-row md:items-baseline md:gap-5"
    >
      <Stamp tone={STANDING_TONE[owner.standing]} className="shrink-0 px-2.5 py-1 text-base">
        {STANDING_LABEL[owner.standing]}
      </Stamp>
      <p className="text-xl leading-snug text-pretty">{owner.standingReason}</p>
    </section>
  )
}
