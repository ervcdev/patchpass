// components/countdown.tsx
// Client component: time left until `endsAt`, ticking every second. Renders "-" on the
// server and on first paint so both agree. Used wherever a dispute window is shown.
"use client"

import { useEffect, useState } from "react"
import { timeLeft } from "@/lib/format"

export function Countdown({ endsAt }: { endsAt: string }) {
  const [text, setText] = useState("-")

  useEffect(() => {
    const tick = () => setText(timeLeft(endsAt))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endsAt])

  return <span className="whitespace-nowrap font-mono text-sm font-medium">{text}</span>
}
