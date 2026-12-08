import { useEffect, useRef, useState } from 'react'
import { LazyMotion, domAnimation, m } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useProjects } from '../../hooks/useProjects'
import OutlineButton from '../ui/OutlineButton'
import SectionHeader from '../ui/SectionHeader'
import Tag from '../ui/Tag'

const RING_LAYOUT = [
  { edge: 'top', slot: 'top-left', corner: 'top-left' },
  { edge: 'top', slot: null },
  { edge: 'top', slot: 'top-middle' },
  { edge: 'top', slot: null },
  { edge: 'top', slot: 'top-right', corner: 'top-right' },
  { edge: 'right', slot: null },
  { edge: 'right', slot: 'right-bottom' },
  { edge: 'bottom', slot: null, corner: 'bottom-right' },
  { edge: 'bottom', slot: 'bottom-second' },
  { edge: 'bottom', slot: null },
  { edge: 'bottom', slot: 'bottom-fourth' },
  { edge: 'bottom', slot: null, corner: 'bottom-left' },
  { edge: 'left', slot: 'left-bottom' },
  { edge: 'left', slot: null },
]

function CurvedBlockText({ id, corner, children }) {
  const paths = {
    'top-left': 'M8 40 C8 22 22 8 40 8 H116',
    'top-right': 'M4 8 H80 C98 8 112 22 112 40',
    'bottom-right': 'M112 8 C112 26 98 40 80 40 H4',
    'bottom-left': 'M116 40 H40 C22 40 8 26 8 8',
  }
  return (
    <svg viewBox="0 0 120 48" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
      <defs><path id={id} d={paths[corner]} /></defs>
      <text className="fill-current font-heading text-caption font-semibold">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{children}</textPath>
      </text>
    </svg>
  )
}

function ProjectBlock({ block, project, active, onSelect }) {
  const disabled = !project
  const side = block.edge === 'left' || block.edge === 'right'
  const colors = disabled
    ? 'cursor-default border-border-subtle bg-bg-page/40 text-text-muted/50'
    : active
      ? 'border-text-secondary bg-text-secondary text-text-on-inverse'
      : 'border-border-subtle bg-bg-page text-text-body hover:bg-bg-muted'
  const shape = block.corner ? 'rounded-[18px]' : 'rounded-full'
  const orientation = side ? 'w-6 flex-col sm:w-10' : 'h-6 sm:h-10'
  const common = `relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden border ${shape} ${orientation} ${colors}`
  const label = project?.title ?? 'Coming soon'
  const content = block.corner
    ? <CurvedBlockText id={`featured-${block.corner}`} corner={block.corner}>{label}</CurvedBlockText>
    : <span className={`px-1 text-center font-heading text-caption font-semibold leading-tight ${side ? 'w-max max-w-[160px] rotate-90 truncate whitespace-nowrap' : 'max-w-full truncate'}`}>{label}</span>

  if (disabled) return <button type="button" disabled tabIndex={-1} aria-label="Coming soon" className={common}>{content}</button>
  return <button type="button" onClick={onSelect} aria-label={`Show ${project.title}`} aria-pressed={active} className={common}>{content}</button>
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
  const selectProject = (project) => {
    const index = featured.findIndex((item) => item.id === project?.id)
    if (index >= 0) {
      setImageFailed(false)
      setActiveIndex(index)
    }
  }

  useEffect(() => {
    if (paused || featured.length < 2) return undefined
    const timer = window.setInterval(() => {
      setImageFailed(false)
      setActiveIndex((index) => (index + 1) % featured.length)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [featured.length, paused])

  if (!activeProject) return null

  const projectForSlot = (slot) => featured.find((project) => project.framePosition === slot)
  const renderBlocks = (edge) => RING_LAYOUT.filter((block) => block.edge === edge).map((block, index) => {
    const project = projectForSlot(block.slot)
    return <ProjectBlock key={`${edge}-${index}`} block={block} project={project} active={project?.id === activeProject.id} onSelect={() => selectProject(project)} />
  })
  const onTouchStart = (event) => { touchStart.current = event.touches[0]?.clientX ?? null }
  const onTouchEnd = (event) => {
    if (touchStart.current === null) return
    const endX = event.changedTouches[0]?.clientX
    if (endX !== undefined && endX - touchStart.current > 45) move(-1)
    if (endX !== undefined && endX - touchStart.current < -45) move(1)
    touchStart.current = null
  }
  const onKeyDown = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-3">
      <SectionHeader eyebrow="Featured" title="Projects" className="pt-10" action={<Link to="/projects"><OutlineButton>Show All Projects</OutlineButton></Link>} />
      <div className="mt-6" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onKeyDown={onKeyDown} tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Featured projects. Use frame buttons, swipe, or arrow keys to change project.">
        <div className="flex h-6 gap-2 sm:h-10">{renderBlocks('top')}</div>
        <div className="my-2 flex items-stretch gap-2">
          <div className="flex w-6 flex-col-reverse gap-2 sm:w-10">{renderBlocks('left')}</div>
          <div className="group relative aspect-[1.78] min-h-[220px] min-w-0 flex-1 overflow-hidden rounded-xl border border-border-default bg-bg-muted">
            <LazyMotion features={domAnimation}>
              <m.div key={activeProject.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
                {activeProject.image && !imageFailed ? (
                  <img src={activeProject.image} alt={`${activeProject.title} preview`} onError={() => setImageFailed(true)} className="absolute inset-0 size-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-bg-muted bg-project-hatch px-6 text-center"><span className="font-heading text-section font-semibold text-text-muted">{activeProject.title}</span></div>
                )}
                {activeProject.comingSoon && <Tag className="absolute right-4 top-4 z-20 border-border-subtle bg-bg-page/90 text-text-body">Coming soon</Tag>}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bg-inverse via-bg-inverse/85 to-transparent px-4 pb-8 pt-12 text-text-on-inverse sm:px-8 sm:pb-10 sm:pt-14">
                  <h3 className="font-heading text-card font-bold">{activeProject.title}</h3>
                  {activeProject.description && <p className="mt-1 line-clamp-1 font-body text-body text-text-on-inverse/90">{activeProject.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">{(activeProject.tags ?? []).map((tag) => <Tag key={tag} className="border-border-subtle bg-bg-page/90 text-text-body">{tag}</Tag>)}</div>
                  <a href={activeProject.links?.live || '#'} aria-label={`${activeProject.title} website`} className="absolute bottom-3 left-4 inline-flex size-5 items-center justify-center rounded-full text-text-on-inverse hover:bg-bg-page/20 sm:left-8">
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2c1.6 1.7 2.4 3.7 2.4 6S9.6 12.3 8 14M8 2C6.4 3.7 5.6 5.7 5.6 8S6.4 12.3 8 14" /></svg>
                  </a>
                </div>
              </m.div>
            </LazyMotion>
          </div>
          <div className="flex w-6 flex-col gap-2 sm:w-10">{renderBlocks('right')}</div>
        </div>
        <div className="flex h-6 flex-row-reverse gap-2 sm:h-10">{renderBlocks('bottom')}</div>
      </div>
    </section>
  )
}
