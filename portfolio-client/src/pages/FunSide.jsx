import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProfile } from '../hooks/useProfile'
import Container from '../components/layout/Container'

export default function FunSide() {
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
        {!entered ? (
          <button
            type="button"
            onClick={() => setEntered(true)}
            className="font-heading text-display tracking-wide text-text-strong transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-border-strong"
          >
            Enter
          </button>
        ) : (
          <div className="space-y-4">
            <p className="font-heading text-section text-text-strong">
              Interactive 3D scene coming soon
            </p>
            <Link
              to="/"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border-default bg-bg-page px-5 font-heading text-body font-medium text-text-strong transition-colors hover:bg-bg-muted"
            >
              Back to Minimal Portfolio
            </Link>
          </div>
        )}
        {profile?.funSideDisclaimer && (
          <p className="mt-4 max-w-xl font-body text-body text-text-danger">
            {profile.funSideDisclaimer}
          </p>
        )}
      </div>
    </Container>
  )
}
