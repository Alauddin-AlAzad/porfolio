import { lazy, Suspense, useState } from 'react'
import { useProfile } from '../hooks/useProfile'
import Container from '../components/layout/Container'
import { usePageMeta } from '../hooks/usePageMeta'

// three.js only downloads once the visitor presses Enter (or hovers it).
const loadFunScene = () => import('../components/fun/FunScene.jsx')
const FunScene = lazy(loadFunScene)

export default function FunSide() {
  usePageMeta({ title: 'Fun side', description: 'An interactive 3D version of the Alauddin Al Azad portfolio.' })
  const { data: profile } = useProfile()
  const [entered, setEntered] = useState(false)

  return (
    <Container
      as="section"
      className="bg-fun-grid relative flex min-h-[75vh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,var(--color-bg-page)_78%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col items-center">
        <h1 className="sr-only">Fun side: a 3D version of this portfolio</h1>
        <button
          type="button"
          onClick={() => setEntered(true)}
          onPointerEnter={loadFunScene}
          onFocus={loadFunScene}
          className="font-heading text-display tracking-wide text-text-strong transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-border-strong"
        >
          {entered ? 'Loading…' : 'Enter'}
        </button>
        {profile?.funSideDisclaimer && (
          <p className="mt-4 max-w-xl font-body text-body text-text-danger">
            {profile.funSideDisclaimer}
          </p>
        )}
      </div>
      {entered && (
        <Suspense fallback={null}>
          <FunScene />
        </Suspense>
      )}
    </Container>
  )
}
