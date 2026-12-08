import { useEffect, useId, useRef, useState } from 'react'
import { LazyMotion, domAnimation, m } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useProjects } from '../../hooks/useProjects'
import { cn } from '../../lib/cn'
import OutlineButton from '../ui/OutlineButton'
import SectionHeader from '../ui/SectionHeader'
import Tag from '../ui/Tag'
import { GithubIcon, WebsiteIcon } from '../ui/icons'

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

function buildRingSegments(width, height) {
  if (width < 40 || height < 40) return null

  const compact = width < 640
  const strokeW = compact ? 18.4 : 40
  const borderW = compact ? 1 : 1.5
  const innerW = strokeW - borderW * 2
  const c = strokeW / 2
  const r = compact ? 16 : 26
  const gap = compact ? 4 : 8
  const delta = strokeW + gap

  const armX = compact ? 38 : Math.min(84, Math.max(40, (width - 2 * (c + r)) * 0.095))
  const armY = compact ? 24 : Math.min(44, Math.max(20, (height - 2 * (c + r)) * 0.088))

  const xL = c
  const xR = width - c
  const yT = c
  const yB = height - c

  const topStart = xL + r + armX
  const topEnd = xR - r - armX
  const sideTop = yT + r + armY
  const sideBot = yB - r - armY

  const tx0 = topStart + delta
  const tx1 = topEnd - delta
  const tPillLen = Math.max(10, (tx1 - tx0 - 2 * delta) / 3)

  const sy0 = sideTop + delta
  const sy1 = sideBot - delta
  const sPillLen = Math.max(10, (sy1 - sy0 - delta) / 2)

  const cornerLen = armY + (Math.PI * r) / 2 + armX
  const straightTopLen = tPillLen + strokeW * 0.3
  const straightSideLen = sPillLen + strokeW * 0.3

  const paths = [
    // Top-left corner -> Top-right corner
    { d: `M ${xL} ${sideTop} L ${xL} ${yT + r} A ${r} ${r} 0 0 1 ${xL + r} ${yT} L ${topStart} ${yT}`, maxLen: cornerLen },
    { d: `M ${tx0} ${yT} L ${tx0 + tPillLen} ${yT}`, maxLen: straightTopLen },
    { d: `M ${tx0 + tPillLen + delta} ${yT} L ${tx0 + 2 * tPillLen + delta} ${yT}`, maxLen: straightTopLen },
    { d: `M ${tx0 + 2 * tPillLen + 2 * delta} ${yT} L ${tx1} ${yT}`, maxLen: straightTopLen },
    { d: `M ${topEnd} ${yT} L ${xR - r} ${yT} A ${r} ${r} 0 0 1 ${xR} ${yT + r} L ${xR} ${sideTop}`, maxLen: cornerLen },
    // Right edge (top-to-bottom)
    { d: `M ${xR} ${sy0} L ${xR} ${sy0 + sPillLen}`, maxLen: straightSideLen },
    { d: `M ${xR} ${sy0 + sPillLen + delta} L ${xR} ${sy1}`, maxLen: straightSideLen },
    // Bottom edge (right-to-left slot order, left-to-right text paths)
    { d: `M ${topEnd} ${yB} L ${xR - r} ${yB} A ${r} ${r} 0 0 0 ${xR} ${yB - r} L ${xR} ${sideBot}`, maxLen: cornerLen },
    { d: `M ${tx0 + 2 * tPillLen + 2 * delta} ${yB} L ${tx1} ${yB}`, maxLen: straightTopLen },
    { d: `M ${tx0 + tPillLen + delta} ${yB} L ${tx0 + 2 * tPillLen + delta} ${yB}`, maxLen: straightTopLen },
    { d: `M ${tx0} ${yB} L ${tx0 + tPillLen} ${yB}`, maxLen: straightTopLen },
    { d: `M ${xL} ${sideBot} L ${xL} ${yB - r} A ${r} ${r} 0 0 0 ${xL + r} ${yB} L ${topStart} ${yB}`, maxLen: cornerLen },
    // Left edge (bottom-to-top)
    { d: `M ${xL} ${sy1} L ${xL} ${sy0 + sPillLen + delta}`, maxLen: straightSideLen },
    { d: `M ${xL} ${sy0 + sPillLen} L ${xL} ${sy0}`, maxLen: straightSideLen },
  ]

  return { compact, strokeW, innerW, paths }
}

function fitLabel(text, maxLen, compact, isCorner = false) {
  const baseFont = compact ? (isCorner ? 6.5 : 7.2) : 11
  const charWidth = baseFont * 0.58
  const padAllowance = compact ? (isCorner ? 22 : 8) : 16
  const maxChars = Math.max(4, Math.floor((maxLen - padAllowance) / charWidth))
  if (text.length <= maxChars) return { label: text, fontSize: baseFont }

  // Slightly tighten font for longer desktop titles before truncating.
  if (!compact && text.length <= maxChars + 4) {
    return { label: text, fontSize: 9.5 }
  }
  return {
    label: `${text.slice(0, Math.max(3, maxChars - 1)).trimEnd()}…`,
    fontSize: compact ? baseFont : 9.5,
  }
}

export default function FeaturedProjects() {
  const { data: projects = [] } = useProjects()
  const featured = projects.filter((project) => project.featured)
  const [activeIndex, setActiveIndex] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [ringSize, setRingSize] = useState({ width: 0, height: 0 })
  const ringRef = useRef(null)
  const touchStart = useRef(null)
  const ringId = useId()
  const activeProject = featured[activeIndex % Math.max(featured.length, 1)]

  useEffect(() => {
    const el = ringRef.current
    if (!el) return undefined

    const updateSize = () => {
      setRingSize({ width: el.clientWidth, height: el.clientHeight })
    }
    updateSize()

    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [activeProject?.id])

  if (!activeProject) return null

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

  const onTouchStart = (event) => {
    touchStart.current = event.touches[0]?.clientX ?? null
  }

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

  const ring = buildRingSegments(ringSize.width, ringSize.height)
  const projectForSlot = (slot) => featured.find((project) => project.framePosition === slot)

  return (
    <section className="mx-auto w-full max-w-5xl px-3">
      <SectionHeader
        eyebrow="Featured"
        title="Projects"
        className="pt-10"
        action={
          <Link to="/projects">
            <OutlineButton>Show All Projects</OutlineButton>
          </Link>
        }
      />

      <div
        ref={ringRef}
        className="relative mt-6 p-[22px] sm:p-12"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured projects. Use frame buttons, swipe, or arrow keys to change project."
      >
        {ring && (
          <svg
            viewBox={`0 0 ${ringSize.width} ${ringSize.height}`}
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
            aria-label="Project ring navigation"
          >
            <defs>
              {ring.paths.map((segment, index) => (
                <path key={index} id={`${ringId}-seg-${index}`} d={segment.d} />
              ))}
            </defs>

            {RING_LAYOUT.map((block, index) => {
              const project = projectForSlot(block.slot)
              const disabled = !project
              const isActive = Boolean(project && project.id === activeProject.id)
              const segment = ring.paths[index]
              const pathId = `${ringId}-seg-${index}`
              const { label, fontSize } = fitLabel(
                project?.title ?? 'Coming soon',
                segment.maxLen,
                ring.compact,
                Boolean(block.corner),
              )

              if (disabled) {
                return (
                  <g key={`empty-${index}`} opacity={0.3}>
                    <use
                      href={`#${pathId}`}
                      fill="none"
                      strokeLinecap="round"
                      strokeWidth={ring.strokeW}
                      className="stroke-border-subtle dark:stroke-text-subtle/40"
                    />
                    <use
                      href={`#${pathId}`}
                      fill="none"
                      strokeLinecap="round"
                      strokeWidth={ring.innerW}
                      className="stroke-bg-page"
                    />
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      fontSize={fontSize}
                      className="select-none fill-text-muted font-heading font-semibold dark:fill-text-subtle/60"
                    >
                      <textPath href={`#${pathId}`} startOffset="50%">
                        {label}
                      </textPath>
                    </text>
                  </g>
                )
              }

              return (
                <g
                  key={`proj-${project.id}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Show ${project.title}`}
                  aria-pressed={isActive}
                  onClick={() => selectProject(project)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      selectProject(project)
                    }
                  }}
                  className="pointer-events-auto cursor-pointer outline-none"
                >
                  <use
                    href={`#${pathId}`}
                    fill="none"
                    strokeLinecap="round"
                    strokeWidth={ring.strokeW}
                    className={cn(
                      'transition-colors duration-300',
                      isActive
                        ? 'stroke-text-muted dark:stroke-text-subtle'
                        : 'stroke-border-subtle hover:stroke-border-strong dark:stroke-text-subtle/40 dark:hover:stroke-text-subtle/80',
                    )}
                  />
                  {!isActive && (
                    <use
                      href={`#${pathId}`}
                      fill="none"
                      strokeLinecap="round"
                      strokeWidth={ring.innerW}
                      className="stroke-bg-page"
                    />
                  )}
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fontSize={fontSize}
                    className={cn(
                      'select-none font-heading font-semibold transition-colors duration-300',
                      isActive
                        ? 'fill-text-button-fixed'
                        : 'fill-text-body dark:fill-text-subtle',
                    )}
                  >
                    <textPath href={`#${pathId}`} startOffset="50%">
                      {label}
                    </textPath>
                  </text>
                </g>
              )
            })}
          </svg>
        )}

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-border-default bg-bg-muted shadow-lg md:aspect-video dark:border-text-subtle/70">
          <LazyMotion features={domAnimation}>
            <m.div
              key={activeProject.id}
              className="absolute inset-0"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.35 }}
            >
              {activeProject.image && !imageFailed ? (
                <img
                  src={activeProject.image}
                  alt={`${activeProject.title} preview`}
                  draggable={false}
                  onError={() => setImageFailed(true)}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-bg-muted bg-project-hatch px-6 pb-20 text-center sm:pb-28">
                  <span className="font-heading text-section font-semibold text-text-muted">
                    {activeProject.title}
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-bg-inverse via-bg-inverse/80 to-transparent p-3 text-text-on-inverse sm:p-6">
                <h3 className="font-heading text-base font-bold text-text-on-inverse sm:text-section">
                  {activeProject.title}
                </h3>
                {activeProject.description && (
                  <p className="mt-1 hidden line-clamp-1 font-body text-body text-text-on-inverse/90 sm:block">
                    {activeProject.description}
                  </p>
                )}
                {(activeProject.tags ?? []).length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {activeProject.tags.map((tag) => (
                      <Tag
                        key={tag}
                        className="rounded-sm border-border-subtle bg-bg-page/75 px-1.5 py-0 font-semibold text-text-body dark:text-text-subtle"
                      >
                        {tag}
                      </Tag>
                    ))}
                  </div>
                )}
                {(activeProject.links?.live || activeProject.links?.source) && (
                  <div className="mt-2 flex items-center gap-3 text-text-on-inverse/90 dark:text-text-subtle">
                    {activeProject.links?.live && (
                      <a
                        href={activeProject.links.live}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${activeProject.title} website`}
                        className="inline-flex size-5 items-center justify-center rounded-full transition-colors hover:text-text-on-inverse"
                      >
                        <WebsiteIcon className="size-4" />
                      </a>
                    )}
                    {activeProject.links?.source && (
                      <a
                        href={activeProject.links.source}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${activeProject.title} source code`}
                        className="inline-flex size-5 items-center justify-center rounded-full transition-colors hover:text-text-on-inverse"
                      >
                        <GithubIcon className="size-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </m.div>
          </LazyMotion>
        </div>
      </div>
    </section>
  )
}
