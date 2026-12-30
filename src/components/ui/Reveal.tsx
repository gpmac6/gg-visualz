import type { ReactNode } from 'react'
import { motion } from 'motion/react'

/** Fades/slides content in once as it scrolls into view. */
export function Reveal({ children, delay = 0, className = '', y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.9, 0.1, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Athletic headline: each line slides up from behind a mask. */
export function MaskedHeadline({
  lines,
  as: Tag = 'h2',
  className = '',
  accentLast = false,
  delay = 0,
  immediate = false,
  id,
}: {
  id?: string
  lines: string[]
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  accentLast?: boolean
  delay?: number
  immediate?: boolean
}) {
  const anim = immediate
    ? { animate: { y: '0%' } }
    : { whileInView: { y: '0%' }, viewport: { once: true, margin: '0px 0px -8% 0px' } }
  return (
    <Tag id={id} className={className} aria-label={lines.join(" ")}>
      {lines.map((line, i) => {
        const isLast = i === lines.length - 1
        const endsWithDot = accentLast && isLast && line.endsWith('.')
        return (
          <span key={i} className="block overflow-hidden pb-[0.06em]" aria-hidden>
            <motion.span
              className="block"
              initial={{ y: '105%' }}
              {...anim}
              transition={{ duration: 0.9, delay: delay + i * 0.09, ease: [0.2, 0.9, 0.1, 1] }}
            >
              {endsWithDot ? (
                <>
                  {line.slice(0, -1)}
                  <span className="text-volt">.</span>
                </>
              ) : (
                line
              )}
            </motion.span>
          </span>
        )
      })}
    </Tag>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-3 text-mute ${className}`}>
      <span aria-hidden className="inline-block size-2.5 bg-volt" />
      {children}
    </p>
  )
}

/** Renders a string, colouring a trailing period in the accent colour. */
export function Accented({ text }: { text: string }) {
  if (!text.endsWith('.')) return <>{text}</>
  return (
    <>
      {text.slice(0, -1)}
      <span className="text-volt">.</span>
    </>
  )
}
