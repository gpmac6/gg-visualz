import { ButtonLink } from '../components/ui/Button.tsx'
import { SvgIris } from '../components/home/LensReveal.tsx'
import { usePageMeta } from '../lib/hooks.ts'

export default function NotFound() {
  usePageMeta('Page not found')
  return (
    <section className="container-x flex min-h-svh flex-col items-start justify-center gap-8 py-32 lg:flex-row lg:items-center lg:gap-16">
      <SvgIris open={0.05} className="size-40 shrink-0 sm:size-56" />
      <div>
        <p className="eyebrow text-volt">404 — Out of frame</p>
        <h1 className="display-italic mt-5 text-[clamp(3.5rem,10vw,8rem)]">
          Missed the shot<span className="text-volt">.</span>
        </h1>
        <p className="mt-5 max-w-md text-lg text-paper/70">That page doesn't exist or has moved.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/">Back home</ButtonLink>
          <ButtonLink to="/portfolio" variant="outline">
            View portfolio
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
