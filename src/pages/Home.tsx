import Hero from '../components/home/Hero.tsx'
import LensReveal from '../components/home/LensReveal.tsx'
import { AboutIntro, BookingBand, FaqSection, FeaturedWork, FollowSection, ServicesList } from '../components/home/Sections.tsx'
import { usePageMeta } from '../lib/hooks.ts'

export default function Home() {
  usePageMeta()
  return (
    <>
      <Hero />
      <LensReveal />
      <FeaturedWork />
      <AboutIntro />
      <ServicesList />
      <BookingBand />
      <FaqSection />
      <FollowSection />
    </>
  )
}
