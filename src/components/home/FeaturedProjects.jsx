import { useEffect, useRef, useState } from 'react'
import { LazyMotion, domAnimation, m } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useProjects } from '../../hooks/useProjects'
import OutlineButton from '../ui/OutlineButton'
import SectionHeader from '../ui/SectionHeader'
import Tag from '../ui/Tag'

function FrameRail({ orientation = 'horizontal' }) {
  const horizontal = orientation === 'horizontal'
  return (
    <div aria-hidden="true" className={`flex shrink-0 ${horizontal ? 'h-6 gap-2 sm:h-10' : 'w-6 flex-col gap-2 sm:w-10'}`}>
      {[0, 1, 2, 3, 4].map((segment) => (
        <span key={segment} className={`min-h-0 min-w-0 flex-1 rounded-full border border-border-subtle ${segment % 2 ? 'bg-bg-page' : 'bg-bg-muted'}`} />
      ))}
    </div>
  )
}

function FrameCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      <span className="absolute left-0 top-0 h-6 w-24 rounded-full bg-text-secondary sm:h-10 sm:w-32" />
      <span className="absolute right-0 top-0 h-6 w-24 rounded-full bg-text-secondary sm:h-10 sm:w-32" />
      <span className="absolute bottom-0 left-0 h-6 w-24 rounded-full bg-text-secondary sm:h-10 sm:w-32" />
      <span className="absolute bottom-0 right-0 h-6 w-24 rounded-full bg-text-secondary sm:h-10 sm:w-32" />
      <span className="absolute left-0 top-0 h-16 w-6 rounded-full bg-text-secondary sm:h-20 sm:w-10" />
      <span className="absolute right-0 top-0 h-16 w-6 rounded-full bg-text-secondary sm:h-20 sm:w-10" />
      <span className="absolute bottom-0 left-0 h-16 w-6 rounded-full bg-text-secondary sm:h-20 sm:w-10" />
      <span className="absolute bottom-0 right-0 h-16 w-6 rounded-full bg-text-secondary sm:h-20 sm:w-10" />
    </div>
  )
}

export default function FeaturedProjects() {
  const { data: projects = [] } = useProjects()
  const featured = projects.filter((project) => project.featured)
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const touchStart = useRef(null)
  const activeProject = featured[activeIndex % Math.max(featured.length, 1)]

  const move = (direction) => {
    if (!featured.length) return
    setImageFailed(false)
    setActiveIndex((index) => (index + direction + featured.length) % featured.length)
  }

  useEffect(() => {
    if (paused || featured.length < 2) return undefined
    const timer = window.setInterval(() => {
      setImageFailed(false)
      setActiveIndex((index) => (index + 1) % featured.length)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [featured.length, paused])

  if (!featured.length) return null

  const onTouchStart = (event) => {
    touchStart.current = event.touches[0]?.clientX ?? null
  }
  const onTouchEnd = (event) => {
    if (touchStart.current === null) return
    const distance = event.changedTouches[0]?.clientX - touchStart.current
    if (distance > 45) move(-1)
    if (distance < -45) move(1)
    touchStart.current = null
  }
  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      move(-1)
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      move(1)
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-3">
      <SectionHeader
        eyebrow="Featured"
        title="Projects"
        className="pt-10"
        action={<Link to="/projects"><OutlineButton>Show All Projects</OutlineButton></Link>}
      />

      <div
        className="relative mt-6"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured projects. Use left and right arrow keys to change project."
      >
        <FrameCorners />
        <FrameRail />
        <div className="flex items-stretch gap-2">
          <FrameRail orientation="vertical" />
          <div className="group relative my-2 aspect-[1.78] min-h-[220px] min-w-0 flex-1 overflow-hidden rounded-xl border border-border-default bg-bg-muted">
          <LazyMotion features={domAnimation}>
            <m.div
              key={activeProject.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              {activeProject.image && !imageFailed ? (
                <img src={activeProject.image} alt={`${activeProject.title} preview`} onError={() => setImageFailed(true)} className="absolute inset-0 size-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-bg-muted bg-project-hatch px-6 text-center">
                  <span className="font-heading text-section font-semibold text-text-muted">{activeProject.title}</span>
                </div>
              )}
              {activeProject.comingSoon && <Tag className="absolute right-4 top-4 z-20 border-border-subtle bg-bg-page/90 text-text-body">Coming soon</Tag>}
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bg-inverse via-bg-inverse/85 to-transparent px-4 pb-8 pt-12 text-text-on-inverse sm:px-8 sm:pb-10 sm:pt-14">
                <h3 className="font-heading text-card font-bold">{activeProject.title}</h3>
                {activeProject.description && <p className="mt-1 line-clamp-1 font-body text-body text-text-on-inverse/90">{activeProject.description}</p>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(activeProject.tags ?? []).map((tag) => <Tag key={tag} className="border-border-subtle bg-bg-page/90 text-text-body">{tag}</Tag>)}
                </div>
              </div>
            </m.div>
          </LazyMotion>
          <button type="button" onClick={() => move(-1)} aria-label="Previous featured project" className="absolute inset-y-0 left-0 z-10 flex w-1/2 items-center justify-start p-3 text-text-on-inverse opacity-0 transition-opacity group-hover:opacity-70 focus-visible:opacity-100 sm:p-5">
            <span className="rounded-full bg-bg-inverse/40 p-2"><svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg></span>
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Next featured project" className="absolute inset-y-0 right-0 z-10 flex w-1/2 items-center justify-end p-3 text-text-on-inverse opacity-0 transition-opacity group-hover:opacity-70 focus-visible:opacity-100 sm:p-5">
            <span className="rounded-full bg-bg-inverse/40 p-2"><svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg></span>
          </button>
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 sm:left-6" role="group" aria-label={`Project ${activeIndex + 1} of ${featured.length}`}>
            {featured.map((project, index) => (
              <button key={project.id} type="button" aria-label={`Show ${project.title}`} aria-current={index === activeIndex ? 'true' : undefined} onClick={() => { setImageFailed(false); setActiveIndex(index) }} className={`size-2 rounded-full transition-colors ${index === activeIndex ? 'bg-text-on-inverse' : 'bg-text-on-inverse/45'}`} />
            ))}
          </div>
          </div>
          <FrameRail orientation="vertical" />
        </div>
        <FrameRail />
      </div>
    </section>
  )
}
