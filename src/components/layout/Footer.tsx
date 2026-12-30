import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Logo from '../brand/Logo.tsx'
import { site } from '../../config/site.ts'
import { photographerCredit, socials } from '../../lib/content.ts'
import { navItems } from './Nav.tsx'
import { Accented } from '../ui/Reveal.tsx'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative border-t border-paper/10 bg-ink pb-28 pt-20 lg:pb-12">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Logo className="h-7 w-auto sm:h-8" />
            <p className="display-italic mt-8 text-[clamp(3rem,7vw,6.5rem)]">
              <Accented text={site.brand.slogan} />
            </p>
            {site.serviceArea && <p className="mt-4 text-mute">Sports photography · {site.serviceArea}</p>}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6">
            <div>
              <h2 className="eyebrow mb-5 text-mute">Explore</h2>
              <ul className="space-y-3">
                {navItems.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to} className="text-paper/80 transition-colors hover:text-volt">
                      {n.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/book" className="font-semibold text-volt hover:text-paper">
                    Book a shoot
                  </Link>
                </li>
              </ul>
            </div>

            {socials.length > 0 && (
              <div>
                <h2 className="eyebrow mb-5 text-mute">Follow</h2>
                <ul className="space-y-3">
                  {socials.map((s) => (
                    <li key={s.key}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-paper/80 hover:text-volt">
                        {s.label} <ArrowUpRight aria-hidden className="size-3.5" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="eyebrow mb-5 text-mute">Legal</h2>
              <ul className="space-y-3">
                <li>
                  <Link to="/privacy" className="text-paper/80 hover:text-volt">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="text-paper/80 hover:text-volt">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link to="/contact?topic=removal" className="text-paper/80 hover:text-volt">
                    Photo removal request
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-3 border-t border-paper/10 pt-8 text-sm text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.brand.name}. All photographs © {photographerCredit}. All rights reserved.
          </p>
          <p>No photos may be copied, reposted, or used without written permission.</p>
        </div>
      </div>
    </footer>
  )
}
