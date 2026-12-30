import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Nav from './components/layout/Nav.tsx'
import Footer from './components/layout/Footer.tsx'
import MobileBookButton from './components/layout/MobileBookButton.tsx'
import ShutterTransition from './components/layout/ShutterTransition.tsx'
import PreviewBadge from './components/layout/PreviewBadge.tsx'
import Home from './pages/Home.tsx'

const Portfolio = lazy(() => import('./pages/Portfolio.tsx'))
const CollectionPage = lazy(() => import('./pages/CollectionPage.tsx'))
const About = lazy(() => import('./pages/About.tsx'))
const ServicesPage = lazy(() => import('./pages/ServicesPage.tsx'))
const Book = lazy(() => import('./pages/Book.tsx'))
const Contact = lazy(() => import('./pages/Contact.tsx'))
const Privacy = lazy(() => import('./pages/Privacy.tsx'))
const Terms = lazy(() => import('./pages/Terms.tsx'))
const NotFound = lazy(() => import('./pages/NotFound.tsx'))

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grain flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-volt focus:px-4 focus:py-3 focus:text-ink focus:font-semibold"
        >
          Skip to content
        </a>
        <ScrollManager />
        <ShutterTransition />
        <Nav />
        <main id="main" className="flex-1" tabIndex={-1}>
          <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/portfolio/:id" element={<CollectionPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/book" element={<Book />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <MobileBookButton />
        <PreviewBadge />
      </div>
    </MotionConfig>
  )
}
