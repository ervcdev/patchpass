// components/main-nav.tsx
// Client component: the masthead links, with the current section underlined.
// Rendered by SiteHeader on every screen.
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Ledger" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/install", label: "Install" },
]

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/" || pathname.startsWith("/pr/")
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function MainNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main" className="max-w-full overflow-x-auto">
      <ul className="flex items-center gap-6">
        {LINKS.map((link) => {
          const active = isActive(link.href, pathname)
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center whitespace-nowrap border-b-2 font-mono text-sm uppercase tracking-[0.06em]",
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
