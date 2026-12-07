// components/section-head.tsx
// Italic section title over an ink rule, with an optional mono note on the right
// ("7 checks, in order"). Used to open every list on every screen.
interface SectionHeadProps {
  title: string
  note?: string
  as?: "h2" | "h3"
}

export function SectionHead({ title, note, as: Heading = "h2" }: SectionHeadProps) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-foreground pb-1">
      <Heading className="text-2xl font-medium italic leading-snug">{title}</Heading>
      {note && <p className="label-caps">{note}</p>}
    </div>
  )
}
