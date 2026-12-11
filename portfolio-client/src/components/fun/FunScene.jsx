import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import { useStreams } from '../../hooks/useStreams'
import { useProjects } from '../../hooks/useProjects'
import { useSkills } from '../../hooks/useSkills'
import { useCareer } from '../../hooks/useCareer'
import { useCertifications } from '../../hooks/useCertifications'
import { MoonIcon, SunIcon } from '../ui/icons'
import { cn } from '../../lib/cn'
import { createParkScene } from './createParkScene'

const isLink = (url) => typeof url === 'string' && url !== '#' && url.length > 1

function openLink(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

function Panel({ title, onExit, children, aside }) {
  return (
    <div className="pointer-events-auto relative flex max-h-[80vh] w-[min(56rem,92vw)] gap-4 overflow-hidden rounded-xl border-4 border-scene-billboard-frame bg-scene-screen p-5 text-scene-paper shadow-2xl sm:p-8">
      <div className="min-w-0 flex-1 overflow-y-auto">
        <h2 className="font-heading text-section font-extrabold tracking-wide uppercase">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
      {aside}
      <button
        type="button"
        onClick={onExit}
        className="absolute top-3 right-3 rounded-md border border-scene-neon-pink px-3 py-1 font-heading text-label font-bold tracking-widest text-scene-neon-pink uppercase transition-colors hover:bg-scene-neon-pink hover:text-scene-screen"
      >
        Exit
      </button>
    </div>
  )
}

const BILLBOARD_TABS = ['Projects', 'Skills', 'Experience']

function BillboardPanel({ onExit }) {
  const [tab, setTab] = useState('Projects')
  const { data: projects = [] } = useProjects()
  const { data: skills } = useSkills()
  const { data: career = [] } = useCareer()
  const skillNames = [...(skills?.web ?? []), ...(skills?.ml ?? [])].map((s) => s.name)

  const tabs = (
    <nav className="mt-10 flex flex-col gap-4 [writing-mode:vertical-rl]" aria-label="Billboard sections">
      {BILLBOARD_TABS.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => setTab(name)}
          aria-pressed={tab === name}
          className={cn('font-heading text-body-lg font-bold transition-colors', tab === name ? 'text-scene-neon-pink' : 'text-scene-paper hover:text-scene-neon-green')}
        >
          {name}
        </button>
      ))}
    </nav>
  )

  return (
    <Panel title={tab === 'Experience' ? 'Work exp' : tab} onExit={onExit} aside={tabs}>
      {tab === 'Projects' && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {projects.slice(0, 5).map((project) => {
            const url = project.links?.live || project.links?.source
            return (
              <li key={project.id} className="flex min-h-24 flex-col justify-center rounded-lg bg-scene-card p-3 text-center">
                <p className="font-heading text-body font-bold">{project.title}</p>
                {project.description && <p className="mt-1 text-label opacity-80">{project.description}</p>}
                {isLink(url) && (
                  <a href={url} target="_blank" rel="noreferrer" className="mt-2 text-label text-scene-neon-green underline">
                    Open
                  </a>
                )}
              </li>
            )
          })}
          <li className="flex min-h-24 items-center justify-center rounded-lg bg-scene-card p-3">
            <Link to="/projects" className="font-heading text-body font-bold">
              …more
            </Link>
          </li>
        </ul>
      )}
      {tab === 'Skills' && (
        <ul className="flex flex-wrap gap-2">
          {skillNames.map((name) => (
            <li key={name} className="rounded-md bg-scene-card px-3 py-2 font-heading text-body font-semibold">
              {name}
            </li>
          ))}
        </ul>
      )}
      {tab === 'Experience' && (
        <ol className="space-y-4 border-l-2 border-scene-paper/60 pl-4">
          {career.map((item) => (
            <li key={item.id}>
              <p className="font-heading text-body-lg font-bold text-scene-water-light">
                {item.organization}
                <span className="ml-2 text-label font-semibold text-scene-neon-pink">
                  ( {item.start} – {item.end} )
                </span>
              </p>
              <p className="text-label">{item.role}</p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}

function ResumePanel({ onExit, resumeUrl, showCaption }) {
  const [view, setView] = useState(null)
  const { data: career = [] } = useCareer()
  const { data: certifications = [] } = useCertifications()
  const education = career.filter((item) => item.type === 'education')

  const actions = useMemo(
    () => ({
      r: () => (isLink(resumeUrl) ? openLink(resumeUrl) : showCaption('Add your résumé link in the admin panel')),
      e: () => setView('education'),
      c: () => setView('certifications'),
    }),
    [resumeUrl, showCaption],
  )

  useEffect(() => {
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      actions[event.key.toLowerCase()]?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [actions])

  const keys = [
    ['R', 'Résumé', actions.r],
    ['E', 'Education', actions.e],
    ['C', 'Certifications', actions.c],
  ]

  return (
    <Panel title="Résumé stand" onExit={onExit}>
      <p className="text-body opacity-80">Press a key on your keyboard, or tap one below.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {keys.map(([key, label, run]) => (
          <button key={key} type="button" onClick={run} className="rounded-md bg-scene-card px-3 py-2 font-heading text-body font-semibold hover:bg-scene-neon-pink hover:text-scene-screen">
            <kbd className="mr-2 font-mono">{key}</kbd>→ {label}
          </button>
        ))}
      </div>
      {view === 'education' && (
        <ul className="mt-5 space-y-3">
          {education.map((item) => (
            <li key={item.id}>
              <p className="font-heading text-body-lg font-bold">{item.organization}</p>
              <p className="text-label opacity-80">
                {item.role} · {item.start} – {item.end}
              </p>
            </li>
          ))}
        </ul>
      )}
      {view === 'certifications' && (
        <ul className="mt-5 space-y-3">
          {certifications.map((cert) => (
            <li key={cert.id}>
              {isLink(cert.url) ? (
                <a href={cert.url} target="_blank" rel="noreferrer" className="font-heading text-body-lg font-bold underline">
                  {cert.title}
                </a>
              ) : (
                <p className="font-heading text-body-lg font-bold">{cert.title}</p>
              )}
              <p className="text-label opacity-80">
                @ {cert.issuer} · {cert.date}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

export default function FunScene() {
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const selectRef = useRef(null)
  const [night, setNight] = useState(() => document.documentElement.classList.contains('dark'))
  const [focus, setFocus] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [caption, setCaption] = useState(null)
  const [failed, setFailed] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)

  const { data: profile } = useProfile()
  const socialsQuery = useSocials()
  const streamsQuery = useStreams()
  const socials = socialsQuery.data
  const streams = streamsQuery.data
  const waiting = !profile || socialsQuery.isPending || streamsQuery.isPending

  const content = useMemo(() => {
    if (waiting) return null
    return {
      name: (profile.name || '').toUpperCase(),
      headline: profile.headline ?? [],
      flagText: profile.firstName || profile.name || '',
      socials: (socials ?? []).map(({ id, label, url }) => ({ id, label, url })),
      videos: (streams?.videos ?? []).map(({ title, duration, url }) => ({ title, duration, url })),
      billboardTitle: 'CLICK ME',
      billboardSubtitle: 'FOR MORE DETAILS',
      kioskTitle: 'RESUMÉ STAND',
      minimalLabel: 'Minimal (2D)',
    }
  }, [waiting, profile, socials, streams])

  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const captionTimer = useRef(0)
  const showCaption = useCallback((text) => {
    setCaption(text)
    clearTimeout(captionTimer.current)
    captionTimer.current = setTimeout(() => setCaption(null), 3000)
  }, [])
  useEffect(() => () => clearTimeout(captionTimer.current), [])

  useEffect(() => {
    selectRef.current = (action) => {
      if (action === 'billboard' || action === 'resume') return setFocus(action)
      if (action === 'minimal') return navigate('/')
      if (action.startsWith('social:')) {
        const social = content?.socials.find((s) => `social:${s.id}` === action)
        return isLink(social?.url) ? openLink(social.url) : showCaption(`Add your ${social?.label ?? ''} link in the admin panel`)
      }
      if (action.startsWith('video:')) {
        const video = content?.videos[Number(action.slice(6))]
        return isLink(video?.url) ? openLink(video.url) : showCaption('Add this video link in the admin panel')
      }
    }
  })

  useEffect(() => {
    let alive = true
    document.fonts.ready.then(() => alive && setFontsReady(true))
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      alive = false
      document.body.style.overflow = overflow
    }
  }, [])

  useEffect(() => {
    if (!content || !fontsReady || !containerRef.current) return
    let controller
    try {
      controller = createParkScene(containerRef.current, {
        content,
        night: document.documentElement.classList.contains('dark'),
        reducedMotion,
        onSelect: (action) => selectRef.current(action),
        onHover: setHovered,
      })
    } catch {
      // WebGL is an outside system: a failed renderer can only be found out here
      // oxlint-disable-next-line react/set-state-in-effect
      setFailed(true)
      return
    }
    sceneRef.current = controller
    return () => {
      controller.dispose()
      sceneRef.current = null
    }
  }, [content, fontsReady, reducedMotion])

  useEffect(() => {
    sceneRef.current?.setNight(night)
  }, [night, content, fontsReady])
  useEffect(() => {
    sceneRef.current?.setFocus(focus)
  }, [focus, content, fontsReady])

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setFocus(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const explore = content
    ? [
        ['billboard', 'Billboard'],
        ['resume', 'Résumé stand'],
        ...content.socials.slice(0, 3).map((s) => [`social:${s.id}`, s.label]),
        ...content.videos.slice(0, 2).map((v, i) => [`video:${i}`, v.title]),
        ['minimal', content.minimalLabel],
      ]
    : []

  return (
    <div className="fixed inset-0 z-50 bg-[linear-gradient(to_bottom,var(--color-scene-sky-top),var(--color-scene-sky-middle),var(--color-scene-sky-top))]">
      <div ref={containerRef} className="absolute inset-0" />

      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="font-heading text-section text-scene-paper">This browser can't show the 3D scene.</p>
          <Link to="/" className="rounded-md border border-scene-paper px-5 py-2 font-heading text-body font-medium text-scene-paper">
            Back to Minimal Portfolio
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={() => setNight((n) => !n)}
        aria-label={night ? 'Switch to day' : 'Switch to night'}
        className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-scene-lamp-glow text-scene-screen shadow-lg transition-transform hover:scale-105"
      >
        {night ? <SunIcon /> : <MoonIcon />}
      </button>

      {focus && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          {focus === 'billboard' && <BillboardPanel onExit={() => setFocus(null)} />}
          {focus === 'resume' && <ResumePanel onExit={() => setFocus(null)} resumeUrl={profile?.resumeUrl} showCaption={showCaption} />}
        </div>
      )}

      {caption && (
        <p role="status" className="absolute top-16 left-1/2 -translate-x-1/2 rounded-md bg-scene-screen px-4 py-2 text-body text-scene-paper shadow-lg">
          {caption}
        </p>
      )}

      {!focus && !failed && content && (
        <nav aria-label="Explore the scene" className="absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-2 px-4">
          {explore.map(([action, label]) => (
            <button
              key={action}
              type="button"
              onClick={() => selectRef.current(action)}
              className={cn(
                'rounded-full bg-scene-screen/70 px-3 py-1 text-label font-medium text-scene-paper backdrop-blur transition-colors hover:bg-scene-screen',
                hovered === action && 'bg-scene-screen ring-2 ring-scene-marker',
              )}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
