import type { ReactNode } from 'react'
import { Eyebrow, MaskedHeadline, Reveal } from './Reveal.tsx'

export default function PageHeader({ eyebrow, lines, intro, children }: { eyebrow: string; lines: string[]; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="container-x pb-12 pt-32 sm:pb-16 sm:pt-40 lg:pt-48">
      <Eyebrow>{eyebrow}</Eyebrow>
      <MaskedHeadline as="h1" immediate accentLast lines={lines} className="display-italic mt-5 text-[clamp(3.75rem,12vw,11rem)]" />
      {intro && (
        <Reveal delay={0.25}>
          <div className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/75 sm:text-xl">{intro}</div>
        </Reveal>
      )}
      {children}
    </header>
  )
}
