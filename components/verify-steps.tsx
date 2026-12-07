// components/verify-steps.tsx
// "Verify it yourself": four numbered steps to check a strike without trusting PatchPass,
// and the "A brake, not a ban" note. Used at the bottom of "/owner/[account]".
import { ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import type { Network } from "@/lib/contracts"
import { accountUrl, txUrl } from "@/lib/explorer"
import { Exhibit } from "./exhibit"
import { RecordRef } from "./record-ref"
import { RecordSheet } from "./record-sheet"
import { SectionHead } from "./section-head"

interface VerifyStepsProps {
  anchorTx: string | null
  issuerAccount: string
  network: Network
}

export function VerifySteps({ anchorTx, issuerAccount, network }: VerifyStepsProps) {
  const steps: ReactNode[] = [
    anchorTx ? (
      <a
        href={txUrl(anchorTx, network)}
        target="_blank"
        rel="noopener noreferrer"
        className="on-chain inline-flex w-fit items-center gap-0.5 hover:decoration-2"
      >
        Open the anchor transaction in the explorer
        <ArrowUpRight className="size-4" aria-hidden />
        <span className="sr-only">(new tab)</span>
      </a>
    ) : (
      <span className="text-muted-foreground">Open the anchor transaction in the explorer</span>
    ),
    "Check that its memo equals the record hash shown above",
    "Hash the signed record with SHA-256 (any tool) and compare it with the record hash",
    <>
      Verify the signature with the issuer account{" "}
      <RecordRef value={issuerAccount} source="chain" href={accountUrl(issuerAccount, network)} copy />: the key that
      signs records, separate from the custody account
    </>,
  ]
  return (
    <section className="flex flex-col">
      <SectionHead title="Verify it yourself" note="No trust in PatchPass needed" />
      <ol>
        {steps.map((step, index) => (
          <Exhibit key={index} number={index + 1}>
            <p className="text-pretty">{step}</p>
          </Exhibit>
        ))}
      </ol>
    </section>
  )
}

export function BrakeCallout() {
  return (
    <RecordSheet as="aside" className="gap-2">
      <h2 className="text-2xl font-medium italic leading-snug">A brake, not a ban</h2>
      <p className="max-w-4xl text-pretty">
        {
          "A strike is a public, signed record. It can be disputed during the window, it expires after 180 days, and it never touches the owner's funds or account. PatchPass signals; maintainers decide."
        }
      </p>
    </RecordSheet>
  )
}
