import { site } from '../../config/site.ts'
import { asset } from '../../lib/images.ts'
import { monogram, wordmark } from './brandPaths.ts'

interface Props {
  variant?: 'wordmark' | 'monogram'
  /** light = for dark backgrounds (default), dark = for light backgrounds */
  tone?: 'light' | 'dark'
  className?: string
  title?: string
}

/**
 * GG Visualz logo. Uses the official logo from site.ts when provided,
 * otherwise the temporary generated wordmark.
 */
export default function Logo({ variant = 'wordmark', tone = 'light', className = '', title = site.brand.name }: Props) {
  if (site.brand.officialLogo) {
    return <img src={asset(site.brand.officialLogo)} alt={title} className={className} />
  }
  const ink = tone === 'light' ? 'var(--gg-white)' : 'var(--gg-black)'
  const accent = tone === 'light' ? 'var(--gg-accent)' : '#4F6400'
  if (variant === 'monogram') {
    return (
      <svg viewBox={monogram.viewBox} className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
        <path fill={ink} d={monogram.gg} />
        <path fill={accent} d={monogram.accent} />
      </svg>
    )
  }
  return (
    <svg viewBox={wordmark.viewBox} className={className} role="img" aria-label={title}>
      <path fill={ink} d={wordmark.gg} />
      <path fill={accent} d={wordmark.accent} />
      <path fill={ink} d={wordmark.visualz} />
    </svg>
  )
}
