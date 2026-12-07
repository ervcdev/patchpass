// components/running-head.tsx
// Ink bar at the very top of every page: says the ledger is sample data while
// USING_SAMPLE_DATA (lib/data.ts) is true, and always names the network.
// Rendered by app/layout.tsx.
import { getOverview, USING_SAMPLE_DATA } from "@/lib/data"

export async function RunningHead() {
  const { network } = await getOverview()
  return (
    <div role="note" className="bg-foreground text-background">
      <p className="mx-auto w-full max-w-6xl px-5 py-1.5 font-mono text-sm uppercase tracking-[0.06em] md:px-8">
        {USING_SAMPLE_DATA && (
          <>
            Sample ledger <span aria-hidden>·</span> not connected to the Concordium registry{" "}
            <span aria-hidden>·</span>{" "}
          </>
        )}
        <span className="sr-only">Network: </span>
        {network}
      </p>
    </div>
  )
}
