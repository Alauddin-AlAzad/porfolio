import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProfile } from '../hooks/useProfile'

/** /interesting: the full-screen "fun side" entry, always dark like the live site. */
export default function FunSide() {
  const { data: profile } = useProfile()
  const [entered, setEntered] = useState(false)

  return (
    <section className="bg-fun-grid relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-fun-bg px-4 py-16 text-center">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,var(--color-fun-bg)_75%)]"
        aria-hidden="true"
      />
      <Link
        to="/"
        className="absolute left-4 top-4 z-10 rounded-md px-2 py-1 font-body text-label text-fun-text/60 transition-colors duration-150 hover:text-fun-text"
      >
        ← Back to portfolio
      </Link>
      <div className="relative z-10 flex flex-col items-center">
        {!entered ? (
          <button
            type="button"
            onClick={() => setEntered(true)}
            className="font-heading text-[2.25rem] font-medium tracking-wide text-fun-text transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-fun-text sm:text-5xl"
          >
            Enter
          </button>
        ) : (
          <div className="space-y-4">
            <p className="font-heading text-section text-fun-text">Interactive 3D scene coming soon</p>
            <Link
              to="/"
              className="inline-flex h-10 items-center justify-center rounded-md border border-fun-text/30 px-5 font-heading text-body font-medium text-fun-text transition-colors duration-150 hover:bg-fun-text/10"
            >
              Back to Minimal Portfolio
            </Link>
          </div>
        )}
        {profile?.funSideDisclaimer && (
          <p className="mt-4 max-w-xl font-body text-body-lg text-fun-disclaimer sm:text-section">{profile.funSideDisclaimer}</p>
        )}
      </div>
    </section>
  )
}
