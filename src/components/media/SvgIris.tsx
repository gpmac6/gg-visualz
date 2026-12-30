import { useId } from 'react'

/** A 9-blade camera aperture drawn in SVG. `open` runs from 0 (closed) to 1 (wide open). */
export function SvgIris({ open, className = '' }: { open: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const N = 9
  const seg = (Math.PI * 2) / N
  const R = 0.12 + open * 0.86
  const rot = open * 0.85
  const verts = Array.from({ length: N }, (_, k) => {
    const a = k * seg - rot
    return [Math.cos(a) * R, Math.sin(a) * R]
  })
  const hole = verts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(4)} ${y.toFixed(4)}`).join('') + 'Z'
  const seams = verts.map(([x, y], i) => {
    const [nx, ny] = verts[(i + 1) % N]
    const dx = nx - x
    const dy = ny - y
    const len = Math.hypot(dx, dy)
    return `M${nx.toFixed(4)} ${ny.toFixed(4)}L${(nx + (dx / len) * 2).toFixed(4)} ${(ny + (dy / len) * 2).toFixed(4)}`
  })
  return (
    <svg viewBox="-1.05 -1.05 2.1 2.1" className={className} aria-hidden>
      <defs>
        <clipPath id={`disc-${uid}`}>
          <circle r="1" />
        </clipPath>
        <radialGradient id={`sheen-${uid}`} cx="30%" cy="20%" r="90%">
          <stop offset="0" stopColor="#2e2e2e" />
          <stop offset="1" stopColor="#0c0c0c" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#disc-${uid})`}>
        <path d={`M-1.2 -1.2H1.2V1.2H-1.2Z${hole}`} fillRule="evenodd" fill={`url(#sheen-${uid})`} />
        {seams.map((d, i) => (
          <path key={i} d={d} stroke="#4a4a4a" strokeWidth="0.008" />
        ))}
      </g>
      <circle r="1" fill="none" stroke="var(--gg-accent)" strokeWidth="0.012" />
      <circle r="1.03" fill="none" stroke="#2a2a2a" strokeWidth="0.02" />
    </svg>
  )
}
