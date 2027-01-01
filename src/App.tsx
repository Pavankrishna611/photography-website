import { Suspense, lazy, useEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { OpeningOverlay } from './components/OpeningOverlay'
import { FramesChapter } from './components/FramesChapter'
import { Portfolio } from './components/Portfolio'
import { FilmsChapter } from './components/Films'
import { PreWeddingChapter } from './components/PreWedding'
import { ServicesChapter } from './components/Services'
import { AboutChapter } from './components/About'
import { EnquiryChapter } from './components/Enquiry'
import { StaticHero } from './components/StaticHero'
import { WhatsAppFloat } from './components/WhatsAppFloat'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useDeviceTier } from './hooks/useDeviceTier'
import { journey } from './experience/journey'

gsap.registerPlugin(ScrollTrigger)

// The 3D code loads after the first HTML paint.
const Experience = lazy(() => import('./experience/Experience'))

export default function App() {
  const reduced = useReducedMotion()
  const tier = useDeviceTier()
  const [degraded, setDegraded] = useState(false)

  const use3D = !reduced && tier !== 'fallback' && !degraded

  // Always begin the opening from the top.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
  }, [])

  // Web fonts can shift the layout after the scroll triggers are placed.
  // Refresh once the fonts and the page have settled.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    if (document.fonts?.ready) document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  // Map native scroll position (0 → 1) to the 3D camera. No state updates here.
  useEffect(() => {
    if (!use3D) return
    const track = document.getElementById('scroll-track')
    if (!track) return

    journey.target = 0
    journey.value = 0

    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        journey.target = self.progress
      },
    })

    return () => {
      st.kill()
    }
  }, [use3D])

  if (!use3D) return <StaticHero />

  return (
    <main className="opening">
      <div className="stage" aria-hidden="true">
        <Suspense fallback={null}>
          <Experience
            tier={tier === 'high' ? 'high' : 'low'}
            onSlow={() => setDegraded(true)}
          />
        </Suspense>
      </div>
      <OpeningOverlay />
      <div id="scroll-track" aria-hidden="true" />
      <FramesChapter />
      <Portfolio />
      <FilmsChapter />
      <PreWeddingChapter />
      <ServicesChapter />
      <AboutChapter />
      <EnquiryChapter />
      <WhatsAppFloat />
    </main>
  )
}
