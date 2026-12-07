// components/site-header.tsx
// Masthead: wordmark and the main links over a bookkeeping double rule.
// Rendered by app/layout.tsx on every screen.
import Link from "next/link"
import { MainNav } from "./main-nav"

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-6xl px-5 pt-6 md:px-8">
      <div className="rule-double-b flex flex-wrap items-end justify-between gap-x-10 gap-y-2 pb-2">
        <Link href="/" className="flex flex-col gap-0.5 pb-1">
          <span className="label-caps">The Trust Ledger</span>
          <span className="text-4xl font-medium leading-none tracking-tight">PatchPass</span>
        </Link>
        <MainNav />
      </div>
    </header>
  )
}
