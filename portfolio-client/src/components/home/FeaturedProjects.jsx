import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, m } from 'framer-motion'
import { loadMotionFeatures } from '../../lib/loadMotion'
import { useProjects } from '../../hooks/useProjects'
import PrefetchLink from '../layout/PrefetchLink'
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

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}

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

  // Closed clockwise perimeter starting at (xL + r, yT)
  const topW = xR - r - (xL + r)
  const sideH = yB - r - (yT + r)
  const arcLen = (Math.PI * r) / 2
  const perimeter = 2 * topW + 2 * sideH + 4 * arcLen
  const perimeterPath = [
    `M ${xL + r} ${yT}`,
    `H ${xR - r}`,
    `A ${r} ${r} 0 0 1 ${xR} ${yT + r}`,
    `V ${yB - r}`,
    `A ${r} ${r} 0 0 1 ${xR - r} ${yB}`,
    `H ${xL + r}`,
    `A ${r} ${r} 0 0 1 ${xL} ${yB - r}`,
    `V ${yT + r}`,
    `A ${r} ${r} 0 0 1 ${xL + r} ${yT}`,
    'Z',
  ].join(' ')

  const sRight0 = topW + arcLen
  const sBotRight0 = sRight0 + sideH
  const sBot0 = sBotRight0 + arcLen
  const sBotLeft0 = sBot0 + topW
  const sLeft0 = sBotLeft0 + arcLen

  const paths = [
    // 0: top-left corner (wraps across perimeter seam 0/L)
    {
      d: `M ${xL} ${sideTop} L ${xL} ${yT + r} A ${r} ${r} 0 0 1 ${xL + r} ${yT} L ${topStart} ${yT}`,
      maxLen: cornerLen,
      spanStart: perimeter - armY - arcLen - c,
      spanEnd: perimeter + armX + c,
    },
    // 1..3: top straight pills
    {
      d: `M ${tx0} ${yT} L ${tx0 + tPillLen} ${yT}`,
      maxLen: straightTopLen,
      spanStart: armX + delta - c,
      spanEnd: armX + delta + tPillLen + c,
    },
    {
      d: `M ${tx0 + tPillLen + delta} ${yT} L ${tx0 + 2 * tPillLen + delta} ${yT}`,
      maxLen: straightTopLen,
      spanStart: armX + 2 * delta + tPillLen - c,
      spanEnd: armX + 2 * delta + 2 * tPillLen + c,
    },
    {
      d: `M ${tx0 + 2 * tPillLen + 2 * delta} ${yT} L ${tx1} ${yT}`,
      maxLen: straightTopLen,
      spanStart: armX + 3 * delta + 2 * tPillLen - c,
      spanEnd: armX + 3 * delta + 3 * tPillLen + c,
    },
    // 4: top-right corner
    {
      d: `M ${topEnd} ${yT} L ${xR - r} ${yT} A ${r} ${r} 0 0 1 ${xR} ${yT + r} L ${xR} ${sideTop}`,
      maxLen: cornerLen,
      spanStart: topW - armX - c,
      spanEnd: topW + arcLen + armY + c,
    },
    // 5..6: right edge pills (top-to-bottom)
    {
      d: `M ${xR} ${sy0} L ${xR} ${sy0 + sPillLen}`,
      maxLen: straightSideLen,
      spanStart: sRight0 + armY + delta - c,
      spanEnd: sRight0 + armY + delta + sPillLen + c,
    },
    {
      d: `M ${xR} ${sy0 + sPillLen + delta} L ${xR} ${sy1}`,
      maxLen: straightSideLen,
      spanStart: sRight0 + armY + 2 * delta + sPillLen - c,
      spanEnd: sRight0 + armY + 2 * delta + 2 * sPillLen + c,
    },
    // 7..11: bottom edge (clockwise right-to-left spans, left-to-right text paths)
    {
      d: `M ${topEnd} ${yB} L ${xR - r} ${yB} A ${r} ${r} 0 0 0 ${xR} ${yB - r} L ${xR} ${sideBot}`,
      maxLen: cornerLen,
      spanStart: sBotRight0 - armY - c,
      spanEnd: sBotRight0 + arcLen + armX + c,
    },
    {
      d: `M ${tx0 + 2 * tPillLen + 2 * delta} ${yB} L ${tx1} ${yB}`,
      maxLen: straightTopLen,
      spanStart: sBot0 + armX + delta - c,
      spanEnd: sBot0 + armX + delta + tPillLen + c,
    },
    {
      d: `M ${tx0 + tPillLen + delta} ${yB} L ${tx0 + 2 * tPillLen + delta} ${yB}`,
      maxLen: straightTopLen,
      spanStart: sBot0 + armX + 2 * delta + tPillLen - c,
      spanEnd: sBot0 + armX + 2 * delta + 2 * tPillLen + c,
    },
    {
      d: `M ${tx0} ${yB} L ${tx0 + tPillLen} ${yB}`,
      maxLen: straightTopLen,
      spanStart: sBot0 + armX + 3 * delta + 2 * tPillLen - c,
      spanEnd: sBot0 + armX + 3 * delta + 3 * tPillLen + c,
    },
    {
      d: `M ${xL} ${sideBot} L ${xL} ${yB - r} A ${r} ${r} 0 0 0 ${xL + r} ${yB} L ${topStart} ${yB}`,
      maxLen: cornerLen,
      spanStart: sBotLeft0 - armX - c,
      spanEnd: sBotLeft0 + arcLen + armY + c,
    },
    // 12..13: left edge (clockwise bottom-to-top)
    {
      d: `M ${xL} ${sy1} L ${xL} ${sy0 + sPillLen + delta}`,
      maxLen: straightSideLen,
      spanStart: sLeft0 + armY + delta - c,
      spanEnd: sLeft0 + armY + delta + sPillLen + c,
    },
    {
      d: `M ${xL} ${sy0 + sPillLen} L ${xL} ${sy0}`,
      maxLen: straightSideLen,
      spanStart: sLeft0 + armY + 2 * delta + sPillLen - c,
      spanEnd: sLeft0 + armY + 2 * delta + 2 * sPillLen + c,
    },
  ]

  return { compact, strokeW, innerW, perimeter, perimeterPath, paths }
}

function fitLabel(text, maxLen, compact, isCorner = false) {
  const baseFont = compact ? (isCorner ? 6.5 : 7.2) : 11
  const charWidth = baseFont * 0.58
  const padAllowance = compact ? (isCorner ? 22 : 8) : 16
  const maxChars = Math.max(4, Math.floor((maxLen - padAllowance) / charWidth))
  if (text.length <= maxChars) return { label: text, fontSize: baseFont }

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
  const featured = projects
    .filter((project) => project.featured)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
  const [activeIndex, setActiveIndex] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [ringSize, setRingSize] = useState({ width: 0, height: 0 })
  const ringRef = useRef(null)
  const highlightRef = useRef(null)
  const spanRef = useRef(null)
  const animRef = useRef(0)
  const directionHintRef = useRef(0)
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

  const ring = useMemo(
    () => buildRingSegments(ringSize.width, ringSize.height),
    [ringSize.width, ringSize.height],
  )
  const activeSlotIndex = activeProject
    ? RING_LAYOUT.findIndex((block) => block.slot === activeProject.framePosition)
    : -1

  // Slide the highlight along the continuous perimeter path (clockwise forward / counter-clockwise backward).
  useEffect(() => {
    const pathEl = highlightRef.current
    if (!ring || !pathEl || activeSlotIndex < 0) return undefined

    const targetSeg = ring.paths[activeSlotIndex]
    const L = ring.perimeter
    const targetLen = targetSeg.spanEnd - targetSeg.spanStart

    const applyDash = (start, end) => {
      const len = Math.max(1, end - start)
      const wrappedStart = ((start % L) + L) % L
      pathEl.setAttribute('stroke-dasharray', `${len.toFixed(2)} ${Math.max(0, L - len).toFixed(2)}`)
      pathEl.setAttribute('stroke-dashoffset', `${(-wrappedStart).toFixed(2)}`)
    }

    if (!spanRef.current || spanRef.current.perimeter !== L) {
      spanRef.current = { start: targetSeg.spanStart, end: targetSeg.spanEnd, perimeter: L }
      applyDash(targetSeg.spanStart, targetSeg.spanEnd)
      return undefined
    }

    const fromStart = spanRef.current.start
    const fromEnd = spanRef.current.end
    let delta = (((targetSeg.spanStart - fromStart) % L) + L) % L
    if (delta > L / 2) delta -= L

    // Respect explicit arrow/swipe direction if provided and opposite.
    const hint = directionHintRef.current
    directionHintRef.current = 0
    if (hint > 0 && delta < 0) delta += L
    if (hint < 0 && delta > 0) delta -= L

    const toStart = fromStart + delta
    const toEnd = toStart + targetLen

    if (Math.abs(delta) < 0.5 && Math.abs(toEnd - fromEnd) < 0.5) {
      spanRef.current = { start: toStart, end: toEnd, perimeter: L }
      applyDash(toStart, toEnd)
      return undefined
    }

    window.cancelAnimationFrame(animRef.current)
    const forward = delta >= 0
    const startDuration = forward ? 200 : 150
    const endDuration = forward ? 150 : 200
    const t0 = performance.now()

    const tick = (now) => {
      const elapsed = now - t0
      const pStart = Math.min(1, elapsed / startDuration)
      const pEnd = Math.min(1, elapsed / endDuration)
      const curStart = fromStart + (toStart - fromStart) * easeOutCubic(pStart)
      const curEnd = fromEnd + (toEnd - fromEnd) * easeOutCubic(pEnd)

      spanRef.current = { start: curStart, end: curEnd, perimeter: L }
      applyDash(curStart, curEnd)

      if (pStart < 1 || pEnd < 1) {
        animRef.current = window.requestAnimationFrame(tick)
      } else {
        spanRef.current = { start: targetSeg.spanStart, end: targetSeg.spanEnd, perimeter: L }
        applyDash(targetSeg.spanStart, targetSeg.spanEnd)
      }
    }

    animRef.current = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(animRef.current)
  }, [activeSlotIndex, ring])

  if (!activeProject) return null

  const move = (direction) => {
    if (!featured.length) return
    directionHintRef.current = direction
    setImageFailed(false)
    setActiveIndex((index) => (index + direction + featured.length) % featured.length)
  }

  const selectProject = (project) => {
    const index = featured.findIndex((item) => item.id === project?.id)
    if (index >= 0 && index !== activeIndex) {
      directionHintRef.current = 0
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

  const projectForSlot = (slot) => featured.find((project) => project.framePosition === slot)
  const maskId = `${ringId}-pills-mask`

  return (
    <section className="mt-10 w-full border-x border-transparent pb-4 [border-image:linear-gradient(to_bottom,transparent,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,transparent,var(--color-banner-radial-dark),transparent)_1]">
      <SectionHeader
        eyebrow="Featured"
        title="Projects"
        className="px-3 pt-0"
        action={
          <PrefetchLink to="/projects">
            <OutlineButton>Show All Projects</OutlineButton>
          </PrefetchLink>
        }
      />

      <div
        ref={ringRef}
        className="relative mx-2 mt-4 p-[22px] sm:p-12"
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
              <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={ringSize.width} height={ringSize.height}>
                {ring.paths.map((_, index) => (
                  <use
                    key={index}
                    href={`#${ringId}-seg-${index}`}
                    fill="none"
                    stroke="white"
                    strokeLinecap="round"
                    strokeWidth={ring.strokeW}
                  />
                ))}
              </mask>
            </defs>

            {/* Base outlined pills */}
            {RING_LAYOUT.map((block, index) => {
              const project = projectForSlot(block.slot)
              const disabled = !project
              const pathId = `${ringId}-seg-${index}`

              if (disabled) {
                return (
                  <g key={`base-empty-${index}`} opacity={0.3}>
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
                      className="stroke-frame-bg"
                    />
                  </g>
                )
              }

              return (
                <g
                  key={`base-proj-${project.id}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Show ${project.title}`}
                  aria-pressed={project.id === activeProject.id}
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
                    className="stroke-border-subtle transition-colors duration-300 hover:stroke-border-strong dark:stroke-text-subtle/40 dark:hover:stroke-text-subtle/80"
                  />
                  <use
                    href={`#${pathId}`}
                    fill="none"
                    strokeLinecap="round"
                    strokeWidth={ring.innerW}
                    className="stroke-frame-bg"
                  />
                </g>
              )
            })}

            {/* Sliding active pill highlight masked to the 14 rounded pill shapes */}
            <g mask={`url(#${maskId})`} className="pointer-events-none">
              <path
                ref={highlightRef}
                d={ring.perimeterPath}
                fill="none"
                strokeWidth={ring.strokeW}
                className="stroke-border-strong dark:stroke-text-subtle"
              />
            </g>

            {/* Pill labels rendered above the sliding highlight */}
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

              return (
                <text
                  key={`label-${index}`}
                  textAnchor="middle"
                  dy="0.35em"
                  fontSize={fontSize}
                  opacity={disabled ? 0.3 : 1}
                  className={cn(
                    'pointer-events-none select-none font-heading font-semibold transition-colors duration-300',
                    disabled
                      ? 'fill-text-muted dark:fill-text-subtle/60'
                      : isActive
                        ? 'fill-text-primary dark:fill-bg-inverse'
                        : 'fill-text-strong dark:fill-text-subtle',
                  )}
                >
                  <textPath href={`#${pathId}`} startOffset="50%">
                    {label}
                  </textPath>
                </text>
              )
            })}
          </svg>
        )}

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-border-default bg-bg-inverse shadow-lg md:aspect-video dark:border-text-subtle/70">
          <LazyMotion features={loadMotionFeatures}>
            <AnimatePresence mode="wait">
              <m.div
                key={activeProject.id}
                className="absolute inset-0 will-change-transform"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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

                <div className="absolute inset-x-0 bottom-0 bg-linear-to-b from-black/10 to-black p-3 text-text-on-inverse sm:p-6">
                  <h3 className="font-heading text-body-lg font-bold text-text-on-inverse sm:text-section">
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
                          className="rounded-[2px] border-border-strong bg-bg-muted px-1 py-0 font-semibold text-text-strong dark:border-transparent dark:bg-bg-page/60 dark:text-text-subtle"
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
            </AnimatePresence>
          </LazyMotion>
        </div>
      </div>
    </section>
  )
}
