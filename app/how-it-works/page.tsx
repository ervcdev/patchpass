// app/how-it-works/page.tsx
// "/how-it-works": static explanation of the seven checks, what is on Concordium versus
// off-chain, and what PatchPass does not do. Server Component, no data access.
import type { Metadata } from "next"
import { CheckTimeline } from "@/components/check-timeline"
import { RecordSheet } from "@/components/record-sheet"
import { SectionHead } from "@/components/section-head"

export const metadata: Metadata = {
  title: "How a pull request is checked - PatchPass",
  description: "The seven checks PatchPass runs on a pull request and the Concordium component behind each one.",
}

const ON_CHAIN = [
  "agent identity and owner",
  "the Agent Card hash",
  "the owner's identity credential",
  "deposits, refunds and forfeits as transfers with a memo",
  "strike anchors as memo transfers",
]

const OFF_CHAIN = [
  "the GitHub App and the policy decision",
  "the strike database before anchoring",
  "the custody account that holds deposits",
]

function PlaceColumn({ title, note, items, mark }: { title: string; note: string; items: string[]; mark: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xl font-medium leading-snug">
        <span className={mark}>{title}</span>
      </h3>
      <p className="label-caps">{note}</p>
      <ul>
        {items.map((item) => (
          <li key={item} className="border-t py-2 first-letter:uppercase">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function HowItWorksPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="label-caps">Method</p>
        <h1 className="text-4xl font-medium leading-none tracking-tight text-balance md:text-5xl">
          How a pull request is checked
        </h1>
        <p className="max-w-3xl text-xl leading-snug text-pretty">
          Every check reads public Concordium data. Nothing here needs trust in PatchPass, except where marked.
        </p>
      </header>

      <section aria-label="The seven checks">
        <CheckTimeline />
      </section>

      <section className="flex flex-col gap-4">
        <SectionHead title="What lives where" />
        <div className="grid gap-8 md:grid-cols-2">
          <PlaceColumn title="On Concordium" note="Verifiable by anyone" items={ON_CHAIN} mark="on-chain" />
          <PlaceColumn title="Off-chain" note="PatchPass operates it" items={OFF_CHAIN} mark="local-record" />
        </div>
      </section>

      <RecordSheet as="aside" className="gap-2">
        <h2 className="text-2xl font-medium italic leading-snug">What PatchPass does not do</h2>
        <p className="max-w-4xl text-pretty">
          It does not hold identity data. It does not decide who is human; Concordium ID does. The custody account is
          declared, not trustless. Strikes become public only after a dispute window, and they expire after 180 days.
        </p>
      </RecordSheet>
    </div>
  )
}
