// app/layout.tsx
// Root layout: Newsreader + Geist Mono, ivory paper theme, running head, masthead and
// the reading legend. Wraps every screen and the not-found page.
import type { Metadata, Viewport } from "next"
import { Geist_Mono, Newsreader } from "next/font/google"
import { RunningHead } from "@/components/running-head"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import "./globals.css"

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "PatchPass - The Trust Ledger",
  description:
    "PatchPass checks every pull request opened by an AI agent against the Concordium Agent Registry.",
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F2EEE3",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`bg-background ${newsreader.variable} ${geistMono.variable}`}>
      <body className="min-h-screen font-serif text-[1.0625rem] leading-relaxed antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-card focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <RunningHead />
        <SiteHeader />
        <main id="content" className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
