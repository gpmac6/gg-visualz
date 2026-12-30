import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import Logo from '../brand/Logo.tsx'
import { site } from '../../config/site.ts'
import { socials } from '../../lib/content.ts'
import { trapFocus, useScrolled, useScrollLock } from '../../lib/hooks.ts'

export const navItems = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/about', label: 'About Me' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled(40)
  const { pathname } = useLocation()
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useScrollLock(open)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
      trapFocus(e, menuRef.current)
    }
    document.addEventListener('keydown', onKey)
    requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>('a')?.focus())
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const solid = scrolled || pathname !== '/'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        solid && !open ? 'border-b border-paper/10 bg-ink/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Main" className="container-x flex h-16 items-center justify-between gap-6 lg:h-20">
        <Link to="/" className="relative z-10 -my-2 flex items-center py-2" aria-label={`${site.brand.name} — home`}>
          <Logo className="h-5 w-auto sm:h-6" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative block px-4 py-2 font-display text-[0.95rem] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    isActive ? 'text-paper' : 'text-paper/65 hover:text-paper'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-left bg-volt transition-transform duration-300 ease-snap ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            </li>
          ))}
          <li className="ml-4">
            <NavLink
              to="/book"
              className={({ isActive }) =>
                `inline-flex h-11 items-center gap-2 px-5 font-display text-[0.95rem] font-bold uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isActive ? 'bg-paper text-ink' : 'bg-volt text-ink hover:bg-paper'
                }`
              }
            >
              Book Me <ArrowUpRight aria-hidden className="size-4" />
            </NavLink>
          </li>
        </ul>

        <button
          ref={toggleRef}
          type="button"
          className="relative z-10 -mr-2 grid size-12 place-items-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-7" /> : <Menu className="size-7" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-0 flex flex-col bg-ink px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-24 sm:px-8 lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
          >
            <ul className="flex flex-1 flex-col justify-center gap-1">
              {[...navItems, { to: '/book', label: 'Book Me' }].map((item, i) => (
                <motion.li
                  key={item.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.2, 0.9, 0.1, 1] }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 py-1.5 display-italic text-[clamp(2.75rem,12vw,4.5rem)] ${
                        item.to === '/book' ? 'text-volt' : isActive ? 'text-paper' : 'text-paper/55'
                      }`
                    }
                  >
                    <span className="font-display text-sm font-semibold not-italic tracking-[0.2em] text-mute">0{i + 1}</span>
                    {item.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t border-paper/15 pt-6">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="eyebrow text-paper/70 hover:text-volt">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
