import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

type Variant = 'primary' | 'outline' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-volt text-ink hover:bg-paper',
  outline: 'border-2 border-paper/80 text-paper hover:bg-paper hover:text-ink',
  ghost: 'text-paper hover:text-volt px-0',
}

const base =
  'group relative inline-flex min-h-12 items-center justify-center gap-3 px-6 py-3 font-display text-[0.95rem] font-bold uppercase tracking-[0.16em] transition-colors duration-300 ease-snap disabled:cursor-not-allowed disabled:opacity-50'

interface Common {
  children: ReactNode
  variant?: Variant
  className?: string
  icon?: boolean
}

export function ButtonLink({ to, children, variant = 'primary', className = '', icon = true, ...rest }: Common & { to: string; onClick?: () => void }) {
  return (
    <Link to={to} className={`${base} ${styles[variant]} ${className}`} {...rest}>
      <span>{children}</span>
      {icon && <ArrowUpRight aria-hidden className="size-5 transition-transform duration-300 ease-snap group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
    </Link>
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  icon = false,
  ...rest
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...rest}>
      {children}
      {icon && <ArrowUpRight aria-hidden className="size-5" />}
    </button>
  )
}
