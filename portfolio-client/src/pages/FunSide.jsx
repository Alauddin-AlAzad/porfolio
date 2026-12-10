import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProfile } from '../hooks/useProfile'
import { useProjects } from '../hooks/useProjects'
import { useSocials } from '../hooks/useSocials'
import { isUsableUrl } from '../lib/isUsableUrl'
import { resumeDownloadUrl, resumeDownloadsInPlace } from '../lib/resume'

const FunScene = lazy(() => import('../components/fun/FunScene.jsx'))

/** /interesting: the full-screen "fun side". "Enter" loads the 3D park, which links back into the portfolio. */
export default function FunSide() {
  const { data: profile } = useProfile()
  const { data: projects = [] } = useProjects()
  const { data: socials = [] } = useSocials()
  const navigate = useNavigate()
  const [entered, setEntered] = useState(false)

  const open = (url) => {
    if (url === resumeUrl && resumeDownloadsInPlace(url)) {
      const link = document.createElement('a')
      link.href = resumeDownloadUrl(url)
      link.download = ''
      link.click()
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }
  const links = socials.map((s) => ({ ...s, url: isUsableUrl(s.url) ? s.url : null }))
  const resumeUrl = isUsableUrl(profile?.resumeUrl) ? profile.resumeUrl : null

  const intro = (
    <div className="relative z-10 flex flex-col items-center">
      {entered ? (
        <p className="font-heading text-section text-fun-text" role="status">
          Loading the park…
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setEntered(true)}
          className="font-heading text-[2.25rem] font-medium tracking-wide text-fun-text transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-fun-text sm:text-5xl"
        >
          Enter
        </button>
      )}
      {profile?.funSideDisclaimer && (
        <p className="mt-4 max-w-xl font-body text-body-lg text-fun-disclaimer sm:text-section">{profile.funSideDisclaimer}</p>
      )}
    </div>
  )

  if (profile?.funSideEnabled === false) {
    return (
      <section className="bg-fun-grid relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-fun-bg px-4 py-16 text-center">
        <div className="fun-tape absolute inset-x-[-10%] top-[18%] h-9 -rotate-6 opacity-90" aria-hidden="true" />
        <div className="fun-tape absolute inset-x-[-10%] bottom-[18%] h-9 rotate-3 opacity-90" aria-hidden="true" />
        <div className="relative z-10 flex max-w-xl flex-col items-center gap-4">
          <span className="font-heading text-[2.25rem] font-medium tracking-wide text-fun-text sm:text-5xl">
            {profile.funSideSoonCta || 'Under construction'}
          </span>
          {profile.funSideSoon && <p className="font-body text-body-lg text-fun-disclaimer sm:text-section">{profile.funSideSoon}</p>}
          <Link
            to="/"
            className="mt-2 inline-flex h-10 items-center justify-center rounded-md border border-fun-text/30 px-5 font-heading text-body font-medium text-fun-text transition-colors duration-150 hover:bg-fun-text/10"
          >
            Back to the portfolio
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-fun-grid relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-fun-bg px-4 py-16 text-center">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,var(--color-fun-bg)_75%)]"
        aria-hidden="true"
      />
      {entered ? (
        <Suspense fallback={intro}>
          <FunScene
            profile={{ ...profile, resumeUrl }}
            socials={links}
            projectCount={projects.length}
            onNavigate={navigate}
            onOpen={open}
          />
          <nav
            aria-label="Fun side"
            className="absolute inset-x-0 bottom-4 z-10 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center justify-center gap-2 rounded-xl bg-fun-bg/70 px-3 py-2 backdrop-blur-sm"
          >
            <span className="hidden px-1 font-body text-label text-fun-text/70 sm:inline">Drag to look around · click things</span>
            <Link to="/projects" className="fun-chip">Projects</Link>
            <Link to="/blogs" className="fun-chip">Blogs</Link>
            {resumeUrl && (
              <a
                href={resumeDownloadUrl(resumeUrl)}
                {...(resumeDownloadsInPlace(resumeUrl) ? { download: '' } : { target: '_blank', rel: 'noreferrer' })}
                className="fun-chip"
              >
                Resume
              </a>
            )}
            <Link to="/" className="fun-chip">Minimal (2D)</Link>
          </nav>
        </Suspense>
      ) : (
        intro
      )}
      <Link
        to="/"
        className="absolute left-4 top-4 z-10 rounded-md bg-fun-bg/60 px-2 py-1 font-body text-label text-fun-text/80 transition-colors duration-150 hover:text-fun-text"
      >
        ← Back to portfolio
      </Link>
    </section>
  )
}
