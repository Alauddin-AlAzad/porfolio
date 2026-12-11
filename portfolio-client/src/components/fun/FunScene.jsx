import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import { useStreams } from '../../hooks/useStreams'
import { useProjects } from '../../hooks/useProjects'
import { useSkills } from '../../hooks/useSkills'
import { useCareer } from '../../hooks/useCareer'
import { useCertifications } from '../../hooks/useCertifications'
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon } from '../ui/icons'
import { useSound } from '../../hooks/useSound'
import { playClick } from '../../lib/sound'
import { downloadFile, fileBaseName } from '../../lib/download'
import { cn } from '../../lib/cn'
import { createParkScene } from './createParkScene'
import { BOARD_TABS } from './billboardScreen'

// Keys at the résumé stand, shown on the hint under its roof
const STAND_KEYS = [
  ['R', 'Résumé'],
  ['E', 'Education'],
  ['C', 'Certifications'],
]

const isLink = (url) => typeof url === 'string' && url !== '#' && url.length > 1

function openLink(url) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

// Opened with E or C at the résumé stand, like the document viewer in the reference
function StandLightbox({ view, education, certifications, onClose }) {
  const items =
    view === 'education'
      ? education.map((item) => ({ key: item.id, title: item.organization, detail: [item.role, [item.start, item.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · ') }))
      : certifications.map((cert) => ({ key: cert.id, title: cert.title, detail: [cert.issuer && `@ ${cert.issuer}`, cert.date].filter(Boolean).join(' · '), url: cert.url }))
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-scene-screen/60 p-4 backdrop-blur-sm" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={view === 'education' ? 'Education' : 'Certifications'}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[80vh] w-[min(34rem,92vw)] overflow-y-auto rounded-lg border-8 border-scene-paper bg-scene-paper p-6 text-scene-kiosk-ink shadow-2xl"
      >
        <h2 className="font-heading text-section font-extrabold tracking-wide uppercase">{view === 'education' ? 'Education' : 'Certifications'}</h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.key} className="border-b border-scene-kiosk-ink/20 pb-3 last:border-0">
              {isLink(item.url) ? (
                <a href={item.url} target="_blank" rel="noreferrer" className="font-heading text-body-lg font-bold underline">
                  {item.title}
                </a>
              ) : (
                <p className="font-heading text-body-lg font-bold">{item.title}</p>
              )}
              {item.detail && <p className="text-label opacity-80">{item.detail}</p>}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-16 right-4 flex size-10 items-center justify-center rounded-full font-heading text-section text-scene-paper hover:bg-scene-screen/60"
      >
        ×
      </button>
    </div>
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
  const [standView, setStandView] = useState(null)
  const { soundEnabled, toggleSound } = useSound()
  const [fontsReady, setFontsReady] = useState(false)

  const { data: profile } = useProfile()
  const socialsQuery = useSocials()
  const streamsQuery = useStreams()
  const projectsQuery = useProjects()
  const skillsQuery = useSkills()
  const careerQuery = useCareer()
  const certificationsQuery = useCertifications()
  const socials = socialsQuery.data
  const streams = streamsQuery.data
  const projects = projectsQuery.data
  const skills = skillsQuery.data
  const career = careerQuery.data
  const certifications = certificationsQuery.data
  const waiting = !profile || [socialsQuery, streamsQuery, projectsQuery, skillsQuery, careerQuery, certificationsQuery].some((q) => q.isPending)
  const education = useMemo(() => (career ?? []).filter((item) => item.type === 'education'), [career])

  const content = useMemo(() => {
    if (waiting) return null
    return {
      name: (profile.name || '').toUpperCase(),
      headline: profile.headline ?? [],
      socials: (socials ?? []).map(({ id, label, url }) => ({ id, label, url })),
      videos: (streams?.videos ?? []).map(({ title, duration, url }) => ({ title, duration, url })),
      board: {
        projects: (projects ?? []).slice(0, 5).map((project) => ({ title: project.title, url: project.links?.live || project.links?.source })),
        skills: [...(skills?.web ?? []), ...(skills?.ml ?? [])].map((skill) => skill.name),
        experience: (career ?? [])
          .filter((item) => item.type !== 'education')
          .map((item) => ({ organization: item.organization, role: item.role, dates: [item.start, item.end].filter(Boolean).join(' – ') })),
        moreLabel: '…more',
      },
      billboardTitle: 'CLICK ME',
      billboardSubtitle: 'FOR MORE DETAILS',
      stand: {
        title: 'RESUMÉ STAND',
        sideTitle: 'RESUMÉ',
        hint: 'Press keyboard button for',
        keys: STAND_KEYS,
        exitLabel: 'EXIT',
        certificates: (certifications ?? []).map((cert) => ({ title: cert.title, issuer: cert.issuer })),
        education: education.map((item) => ({ organization: item.organization, role: item.role })),
        poster: {
          name: (profile.firstName || profile.name || '').toUpperCase(),
          initials: (profile.name || '')
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join(''),
          lines: profile.headline ?? [],
        },
      },
      minimalLabel: 'Minimal (2D)',
    }
  }, [waiting, profile, socials, streams, projects, skills, career, certifications, education])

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
      if (action === 'stand:r') return isLink(profile?.resumeUrl) ? downloadFile(profile.resumeUrl, fileBaseName(profile.name)) : showCaption('Add your résumé link in the admin panel')
      if (action === 'stand:e') return setStandView('education')
      if (action === 'stand:c') return setStandView('certifications')
      if (action === 'minimal') return navigate('/')
      if (action === 'exit') return setFocus(null)
      if (action === 'projects-more') return navigate('/projects')
      if (action.startsWith('project:')) {
        const project = content?.board.projects[Number(action.slice(8))]
        return isLink(project?.url) ? openLink(project.url) : navigate('/projects')
      }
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
        onSelect: (action) => {
          playClick()
          selectRef.current(action)
        },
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

  // Escape closes the open document first, then leaves the focused object.
  // At the résumé stand the letter keys work like the hint under its roof.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') return standView ? setStandView(null) : setFocus(null)
      if (focus !== 'resume' || event.metaKey || event.ctrlKey || event.altKey) return
      const key = STAND_KEYS.find(([letter]) => letter.toLowerCase() === event.key.toLowerCase())
      if (key) selectRef.current(`stand:${key[0].toLowerCase()}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, standView])
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    if (focus !== 'resume') setStandView(null)
  }, [focus])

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
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
        aria-pressed={soundEnabled}
        className="absolute top-4 right-16 flex size-10 items-center justify-center rounded-full bg-scene-screen/70 text-scene-paper shadow-lg backdrop-blur transition-transform hover:scale-105"
      >
        {soundEnabled ? <SoundOnIcon className="size-5" /> : <SoundOffIcon className="size-5" />}
      </button>

      {focus === 'resume' && content && (
        <>
          <nav aria-label="Résumé stand" className="sr-only">
            {content.stand.keys.map(([key, label]) => (
              <button key={key} type="button" onClick={() => selectRef.current(`stand:${key.toLowerCase()}`)}>
                {key} → {label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setFocus(null)}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-scene-screen/70 px-4 py-1.5 font-heading text-label font-bold tracking-widest text-scene-paper uppercase backdrop-blur hover:bg-scene-screen"
          >
            Exit
          </button>
          {standView && <StandLightbox view={standView} education={education} certifications={certifications ?? []} onClose={() => setStandView(null)} />}
        </>
      )}

      {focus === 'billboard' && content && (
        <>
          <nav aria-label="Billboard menu" className="sr-only">
            {BOARD_TABS.map((tab) => (
              <button key={tab} type="button" onClick={() => sceneRef.current?.setBoardTab(tab)}>
                {tab}
              </button>
            ))}
            {content.board.projects.map((project, i) => (
              <button key={project.title} type="button" onClick={() => selectRef.current(`project:${i}`)}>
                {project.title}
              </button>
            ))}
            <Link to="/projects">{content.board.moreLabel}</Link>
          </nav>
          <button
            type="button"
            onClick={() => setFocus(null)}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-scene-screen/70 px-4 py-1.5 font-heading text-label font-bold tracking-widest text-scene-paper uppercase backdrop-blur hover:bg-scene-screen"
          >
            Exit
          </button>
        </>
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
