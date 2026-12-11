import { useEffect, useRef, useState } from 'react'
import { LazyMotion, m } from 'framer-motion'
import { loadMotionFeatures } from '../../lib/loadMotion'
import { useCareer } from '../../hooks/useCareer'
import { useProfile } from '../../hooks/useProfile'
import { cn } from '../../lib/cn'
import { downloadFile, fileBaseName } from '../../lib/download'
import Container from '../layout/Container'
import SectionHeader from '../ui/SectionHeader'
import OutlineButton from '../ui/OutlineButton'
import { CurvedArrowIcon, FileDownloadIcon, LinkedInIcon, RecordIcon, TwitterIcon, WebsiteIcon } from '../ui/icons'
import mountains from '../../assets/images/mountains.svg?url'

const PLOT = { width: 1022, height: 276 }
const PEAKS = [
  { x: 168.31, y: 18.69, inactiveStem: 30, mobileInactiveStem: 14, activeStem: 196, mobileActiveStem: 112 },
  { x: 353.9, y: 18.77, inactiveStem: 62, mobileInactiveStem: 64, activeStem: 204, mobileActiveStem: 112 },
  { x: 430.5, y: 24.1, inactiveStem: 28, mobileInactiveStem: 22, activeStem: 208, mobileActiveStem: 114 },
  { x: 605.25, y: 105.93, inactiveStem: 30, mobileInactiveStem: 12, activeStem: 248, mobileActiveStem: 138 },
  { x: 739.79, y: 52.94, inactiveStem: 30, mobileInactiveStem: 24, activeStem: 226, mobileActiveStem: 122 },
  { x: 861.26, y: 15.61, inactiveStem: 30, mobileInactiveStem: 48, activeStem: 204, mobileActiveStem: 110 },
]

function formatDates(item) {
  return [item.start, item.end].filter(Boolean).join(' - ')
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function CareerLinks({ item }) {
  const links = [
    { key: 'website', href: item.links?.website, Icon: WebsiteIcon, label: 'Website' },
    { key: 'twitter', href: item.links?.twitter, Icon: TwitterIcon, label: 'X' },
    { key: 'linkedin', href: item.links?.linkedin, Icon: LinkedInIcon, label: 'LinkedIn' },
  ]

  return (
    <m.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="hidden shrink-0 items-center gap-2 text-text-muted sm:flex"
    >
      {links.map(({ key, href, Icon, label }) =>
        href ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`${item.organization} ${label}`}
            className="rounded-sm transition-colors hover:text-text-strong focus-visible:outline-2 focus-visible:outline-border-strong"
          >
            <Icon className="size-4" />
          </a>
        ) : (
          <span key={key} aria-hidden="true" className="text-text-muted/60">
            <Icon className="size-4" />
          </span>
        ),
      )}
    </m.div>
  )
}

function CareerCard({ item }) {
  const dates = formatDates(item)

  return (
    <article className="relative z-10 w-full rounded bg-bg-page p-2 text-text-body shadow-lg dark:bg-bg-inverse">
      <div className="flex items-start gap-2.5 sm:gap-3">
        <div className="flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-md bg-bg-muted text-caption font-bold text-text-strong sm:size-5">
          {item.logo ? (
            <img
              src={item.logo}
              alt=""
              className={cn('size-full object-cover', item.logo.endsWith('.svg') && 'dark:invert')}
            />
          ) : (
            item.organization?.charAt(0)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 flex-1 whitespace-normal break-words font-heading text-label font-bold leading-4 text-text-strong dark:text-text-subtle">
              {item.organization}
            </h3>
            <CareerLinks item={item} />
          </div>
          {item.role && (
            <m.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="mt-0.5 font-body text-label font-medium text-text-secondary sm:text-body"
            >
              {item.role}
            </m.p>
          )}
        </div>
      </div>
      {(dates || item.location) && (
        <m.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1 flex flex-wrap items-center gap-x-1 font-body text-label font-medium text-text-secondary sm:text-body"
        >
          {dates && <span>{dates}</span>}
          {item.location && <span className="hidden sm:inline">{dates ? '• ' : ''}{item.location}</span>}
        </m.div>
      )}
    </article>
  )
}

function parseSeconds(value) {
  if (!value) return 0
  if (/^\d+$/.test(value)) return Number(value)
  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  return match ? Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0) : 0
}

function youtubeEmbedUrl(url) {
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  const host = parsed.hostname.replace(/^(www\.|m\.)/, '')
  let id = null
  if (host === 'youtu.be') id = parsed.pathname.split('/')[1]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind, value] = parsed.pathname.split('/')
    id = kind === 'watch' ? parsed.searchParams.get('v') : ['embed', 'shorts', 'live', 'v'].includes(kind) ? value : null
  }
  if (!id || !/^[\w-]{6,}$/.test(id)) return null
  const start = parseSeconds(parsed.searchParams.get('t') ?? parsed.searchParams.get('start'))
  return `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ''}`
}

function CareerVideoBack({ videoUrl, onFlipBack }) {
  const hasUrl = Boolean(videoUrl && videoUrl !== '#')
  const isYoutubeLink = hasUrl && /youtube\.com|youtu\.be|youtube-nocookie\.com/i.test(videoUrl)
  const embedUrl = isYoutubeLink ? youtubeEmbedUrl(videoUrl) : null
  const hasRealVideo = hasUrl && (!isYoutubeLink || Boolean(embedUrl))
  const isYoutube = Boolean(embedUrl)

  return (
    <div className="flex aspect-video w-full max-h-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border-default bg-bg-inverse text-text-on-inverse shadow-lg dark:border-banner-radial-dark">
      {hasRealVideo && !isYoutube ? (
        <video src={videoUrl} controls className="size-full object-cover" />
      ) : hasRealVideo && isYoutube ? (
        <iframe
          src={embedUrl}
          title="Career story video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="size-full border-0"
        />
      ) : (
        <div className="relative flex size-full flex-col items-center justify-center bg-linear-to-b from-bg-muted/20 via-bg-muted/10 to-bg-inverse px-4 py-3 text-center sm:px-6">
          <div className="relative flex size-16 items-center justify-center rounded-full border-2 border-text-on-inverse/30 sm:size-36 md:size-44">
            <div className="absolute inset-1.5 rounded-full border border-text-on-inverse/20 sm:inset-3" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-text-on-inverse/25" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-text-on-inverse/25" />
            <span className="font-heading text-2xl font-bold text-text-on-inverse/80 sm:text-5xl md:text-6xl">3</span>
          </div>
          <p className="mt-2.5 font-heading text-body font-medium text-text-on-inverse/90 sm:mt-5 sm:text-body-lg">
            Hear me talk about my career journey
          </p>
          <p className="mt-0.5 font-body text-caption text-text-on-inverse/60 sm:mt-1 sm:text-body">
            Video introduction will play here once a video URL is configured.
          </p>
          <button
            type="button"
            onClick={onFlipBack}
            className="mt-2.5 rounded-md border border-text-on-inverse/30 px-3 py-1 font-heading text-caption font-medium text-text-on-inverse transition-colors hover:bg-text-on-inverse/10 sm:mt-5 sm:px-4 sm:py-1.5 sm:text-label"
          >
            Back to Career Mountain
          </button>
        </div>
      )}
    </div>
  )
}

export default function Career() {
  const { data: career = [] } = useCareer()
  const { data: profile } = useProfile()
  const [selectedId, setSelectedId] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const [plotSize, setPlotSize] = useState({ width: PLOT.width, height: 572 })
  const plotRef = useRef(null)
  const selected = career.find((item) => item.id === selectedId) ?? career[0]

  useEffect(() => {
    const plot = plotRef.current
    if (!plot) return undefined
    const observer = new ResizeObserver(([entry]) => setPlotSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(plot)
    return () => observer.disconnect()
  }, [])

  const isCompact = plotSize.width < 640
  const renderedPlotHeight = plotSize.width * (PLOT.height / PLOT.width)
  const plotTop = plotSize.height - renderedPlotHeight

  return (
    <Container as="section" className="w-full">
      <header className="flex min-h-[92px] flex-wrap items-center justify-between gap-4 px-3 pt-10 sm:flex-nowrap">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <SectionHeader eyebrow="So Far" title="Career" className="shrink-0 pt-0" />
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            aria-pressed={flipped}
            aria-label={flipped ? 'Show career mountain' : 'Hear me talk about it'}
            className="group flex items-center text-left focus-visible:outline-2 focus-visible:outline-border-strong"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-lg p-1 text-text-danger transition-colors group-hover:bg-text-danger/20 dark:text-text-danger/80">
              <RecordIcon className="h-6 w-4.5 shrink-0 transition-transform duration-300 group-hover:scale-105" />
            </span>
            <span className="hidden items-start md:flex">
              <span className="pointer-events-none relative -top-6 -right-1 h-12 w-20 rotate-[160deg] text-text-danger/40 transition-colors group-hover:text-text-danger/70 dark:text-text-danger/60">
                <CurvedArrowIcon className="size-full" />
              </span>
              <span className="relative -top-7 -left-2.5 ml-2 font-body text-body font-thin text-text-danger dark:text-text-danger/80">
                {flipped ? 'Back to career path' : 'Hear me talk about it'}
              </span>
            </span>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-body text-body text-text-subtle dark:text-text-secondary/70">Need a copy?</span>
          <OutlineButton
            href={profile?.resumeUrl || undefined}
            download={profile?.resumeUrl ? '' : undefined}
            onClick={(event) => {
              if (!profile?.resumeUrl || event.metaKey || event.ctrlKey || event.shiftKey) return
              event.preventDefault()
              downloadFile(profile.resumeUrl, fileBaseName(profile.name))
            }}
            className="h-9 w-24 gap-2 rounded-md border-border-strong bg-bg-muted px-2 font-body text-body font-normal text-text-strong shadow-none hover:bg-bg-muted/80 dark:border-border-strong dark:bg-bg-page dark:text-text-subtle dark:hover:bg-bg-muted"
          >
            <FileDownloadIcon className="size-3" />
            Resume
          </OutlineButton>
        </div>
      </header>

      <LazyMotion features={loadMotionFeatures}>
        <div
          className={cn(
            'relative mt-1 w-full perspective-[1000px] sm:mt-4 sm:h-[420px] md:h-[576px]',
            flipped ? 'aspect-video sm:aspect-auto' : 'h-[310px]',
          )}
        >
          <m.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-full w-full"
          >
            {/* Front face: Mountain & interactive career peaks */}
            <div
              ref={plotRef}
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 overflow-visible border-x border-transparent [border-image:linear-gradient(to_bottom,transparent,transparent,transparent,var(--color-border-default))_1] dark:[border-image:linear-gradient(to_bottom,transparent,transparent,transparent,var(--color-banner-radial-dark))_1]"
            >
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-hero-lines" aria-hidden="true" />

              {/* Shared mountain + peak-markers wrapper so spires and stems share exact coordinates */}
              <div className="absolute inset-x-0 bottom-0 aspect-[1022/276] w-full">
                <div
                  className="pointer-events-none absolute inset-0 bg-text-muted dark:bg-text-subtle"
                  style={{
                    maskImage: `url(${mountains})`,
                    WebkitMaskImage: `url(${mountains})`,
                    maskPosition: 'center bottom',
                    WebkitMaskPosition: 'center bottom',
                    maskRepeat: 'no-repeat',
                    WebkitMaskRepeat: 'no-repeat',
                    maskSize: '100% 100%',
                    WebkitMaskSize: '100% 100%',
                  }}
                  aria-hidden="true"
                />

                {career.map((item, index) => {
                  const peak = PEAKS[index] ?? {
                    x: 168 + index * 130,
                    y: 40,
                    inactiveStem: 30,
                    mobileInactiveStem: 18,
                    activeStem: 200,
                    mobileActiveStem: 112,
                  }
                  const active = selected?.id === item.id
                  const dates = formatDates(item)
                  const x = peak.x * plotSize.width / PLOT.width
                  const tipY = plotTop + peak.y * renderedPlotHeight / PLOT.height
                  const targetActiveStem = isCompact ? peak.mobileActiveStem : peak.activeStem
                  const targetInactiveStem = isCompact ? peak.mobileInactiveStem : peak.inactiveStem
                  const minTopSpace = isCompact ? 80 : 94
                  const maxStem = Math.min(targetActiveStem, Math.max(56, tipY - minTopSpace))
                  const stemHeight = active ? maxStem : targetInactiveStem
                  const stemScale = stemHeight / maxStem

                  const activeWidth = isCompact
                    ? Math.min(248, Math.max(180, plotSize.width - 16))
                    : Math.min(330, Math.max(220, plotSize.width - 16))
                  const activeLeft = clamp(x - activeWidth / 2, 8, plotSize.width - activeWidth - 8) - x
                  const edgeMargin = isCompact ? 76 : 125
                  const inactiveAlign =
                    x < edgeMargin
                      ? { left: 8 - x }
                      : x > plotSize.width - edgeMargin
                        ? { right: x - plotSize.width + 8 }
                        : { left: 0, x: '-50%' }

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        'group/peak absolute',
                        active ? 'z-20' : 'z-10 hover:z-20',
                      )}
                      style={{
                        left: `${(peak.x / PLOT.width) * 100}%`,
                        top: `${(peak.y / PLOT.height) * 100}%`,
                      }}
                    >
                      {/* Native CSS scaleY from bottom center keeps the stem tip locked onto the mountain spire */}
                      <button
                        type="button"
                        aria-label={`Select ${item.organization}`}
                        aria-pressed={active}
                        onClick={() => setSelectedId(item.id)}
                        style={{
                          height: maxStem,
                          transform: `translateX(-50%) scaleY(${stemScale})`,
                          transformOrigin: 'bottom center',
                        }}
                        className={cn(
                          'absolute bottom-0 left-0 w-[2px] cursor-pointer transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform focus-visible:outline-2 focus-visible:outline-career-selected',
                          active
                            ? 'bg-career-selected'
                            : 'bg-career-line group-hover/peak:bg-career-selected',
                        )}
                      />

                      {/* Floating card/pill translated smoothly on GPU above the stem */}
                      <m.div
                        initial={false}
                        animate={{
                          opacity: active ? 1 : 0.35,
                          y: active ? -stemHeight : -(stemHeight + 3),
                          x: active ? 0 : (inactiveAlign.x ?? 0),
                        }}
                        whileHover={active ? undefined : { opacity: 0.9, y: -(stemHeight + 7) }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        style={
                          active
                            ? { bottom: 0, left: activeLeft, width: activeWidth }
                            : { bottom: 0, left: inactiveAlign.left, right: inactiveAlign.right }
                        }
                        className="absolute will-change-transform"
                      >
                        {active ? (
                          <CareerCard item={item} />
                        ) : (
                          <button
                            type="button"
                            aria-pressed="false"
                            onClick={() => setSelectedId(item.id)}
                            className="flex max-w-[100px] cursor-pointer items-center gap-1 whitespace-nowrap rounded bg-bg-page px-1.5 py-0.5 font-heading text-[10px] font-bold text-text-strong shadow-md transition-shadow focus-visible:outline-2 focus-visible:outline-border-strong sm:max-w-none sm:gap-2.5 sm:p-2 sm:text-label sm:shadow-lg dark:bg-bg-inverse dark:text-text-subtle"
                          >
                            <span className="flex size-3.5 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-bg-muted text-[9px] font-bold sm:size-5 sm:rounded-md sm:text-caption">
                              {item.logo ? (
                                <img
                                  src={item.logo}
                                  alt=""
                                  className={cn('size-full object-cover', item.logo.endsWith('.svg') && 'dark:invert')}
                                />
                              ) : (
                                item.organization?.charAt(0)
                              )}
                            </span>
                            <span className="truncate">{item.organization}</span>
                          </button>
                        )}
                      </m.div>

                      {!active && (dates || item.location) && <span className="sr-only">{dates} {item.location}</span>}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Back face: 16:9 Video player */}
            <div
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <CareerVideoBack videoUrl={profile?.careerVideoUrl} onFlipBack={() => setFlipped(false)} />
            </div>
          </m.div>
        </div>
      </LazyMotion>
    </Container>
  )
}
