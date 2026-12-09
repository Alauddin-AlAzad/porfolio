import { useEffect, useRef, useState } from 'react'
import { useCareer } from '../../hooks/useCareer'
import { useProfile } from '../../hooks/useProfile'
import Container from '../layout/Container'
import SectionHeader from '../ui/SectionHeader'
import OutlineButton from '../ui/OutlineButton'
import { CurvedArrowIcon, FileDownloadIcon, LinkedInIcon, RecordIcon, TwitterIcon, WebsiteIcon } from '../ui/icons'
import mountains from '../../assets/images/mountains.svg?url'

const PLOT = { width: 1022, height: 276, containerHeight: 572 }
const PEAKS = [
  { x: 127.86, y: 14.05, cardTop: 110 },
  { x: 316.92, y: 25, cardTop: 221 },
  { x: 393.58, y: 27.75, cardTop: 253.75 },
  { x: 572.42, y: 103.66, cardTop: 329.66 },
  { x: 700.17, y: 59.48, cardTop: 285.48 },
  { x: 827.92, y: 27.44, cardTop: 238.56 },
]

function formatDates(item) {
  return [item.start, item.end].filter(Boolean).join(' - ')
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function CareerCard({ item }) {
  const links = [
    { key: 'website', href: item.links?.website, Icon: WebsiteIcon, label: 'Website' },
    { key: 'twitter', href: item.links?.twitter, Icon: TwitterIcon, label: 'X' },
    { key: 'linkedin', href: item.links?.linkedin, Icon: LinkedInIcon, label: 'LinkedIn' },
  ]
  const dates = formatDates(item)

  return (
    <article className="relative z-10 w-full max-w-[316px] rounded bg-bg-page p-2 text-text-body shadow-lg dark:bg-bg-inverse">
      <div className="flex items-start gap-4">
        <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-bg-muted text-caption font-bold text-text-strong">
          {item.logo ? <img src={item.logo} alt="" className="size-full object-cover" /> : item.organization?.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-2">
            <h3 className="min-w-0 flex-1 whitespace-normal break-words font-heading text-label font-bold leading-4 text-text-strong dark:text-text-subtle">{item.organization}</h3>
            <div className="hidden shrink-0 items-center gap-2 text-text-muted sm:flex">
              {links.map(({ key, href, Icon, label }) => (
                href ? (
                  <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={`${item.organization} ${label}`} className="rounded-sm focus-visible:outline-2 focus-visible:outline-border-strong">
                    <Icon className="size-4" />
                  </a>
                ) : (
                  <span key={key} aria-hidden="true" className="text-text-muted/50"><Icon className="size-4" /></span>
                )
              ))}
            </div>
          </div>
          {item.role && <p className="font-body text-label font-medium text-text-secondary sm:text-body">{item.role}</p>}
        </div>
      </div>
      {(dates || item.location) && <div className="mt-1 flex flex-wrap items-center gap-x-1 font-body text-label font-medium text-text-secondary sm:text-body">
        {dates && <span>{dates}</span>}
        {item.location && <span className="hidden sm:inline">{dates ? '• ' : ''}{item.location}</span>}
      </div>}
    </article>
  )
}

export default function Career() {
  const { data: career = [] } = useCareer()
  const { data: profile } = useProfile()
  const [selectedId, setSelectedId] = useState(null)
  const [plotSize, setPlotSize] = useState({ width: PLOT.width, height: PLOT.containerHeight })
  const plotRef = useRef(null)
  const selected = career.find((item) => item.id === selectedId) ?? career[0]
  const plotTop = plotSize.height - PLOT.height * plotSize.height / PLOT.containerHeight
  const cardWidth = Math.min(316, Math.max(0, plotSize.width - 16))
  const selectedPeak = PEAKS[career.findIndex((item) => item.id === selected?.id)] ?? PEAKS[0]
  const selectedCardLeft = selectedPeak
    ? clamp(selectedPeak.x * plotSize.width / PLOT.width - cardWidth / 2, 8, plotSize.width - cardWidth - 8)
    : 8

  useEffect(() => {
    const plot = plotRef.current
    if (!plot) return undefined
    const observer = new ResizeObserver(([entry]) => setPlotSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(plot)
    return () => observer.disconnect()
  }, [])

  return (
    <Container as="section" className="w-full">
      <header className="flex min-h-[92px] flex-wrap items-center justify-between gap-4 px-3 pt-10 sm:flex-nowrap">
        <div className="flex min-w-0 items-center gap-4">
          <SectionHeader eyebrow="So Far" title="Career" className="shrink-0 pt-0" />
          <a href={profile?.careerVideoUrl || undefined} aria-disabled={!profile?.careerVideoUrl || undefined} aria-label="Hear me talk about it" className="group flex items-center gap-2 text-text-danger dark:text-text-danger/80">
            <span className="inline-flex size-9 items-center justify-center rounded-md transition-colors group-hover:bg-text-danger/20">
              <RecordIcon className="h-7 w-5 shrink-0" />
            </span>
            <span className="hidden items-start gap-1 md:flex">
              <CurvedArrowIcon className="mt-2 h-7 w-14 shrink-0 opacity-75" />
              <span className="-mt-1 font-body text-body font-thin">Hear me talk about it</span>
            </span>
          </a>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-body text-body text-text-subtle dark:text-text-secondary/70">Need a copy?</span>
          <OutlineButton href={profile?.resumeUrl || undefined} className="h-9 w-20 gap-2 rounded-md border-border-strong bg-bg-muted px-2 font-body text-body font-normal text-text-muted shadow-none hover:bg-bg-muted/80 dark:border-text-subtle dark:bg-bg-page dark:text-text-subtle dark:hover:bg-bg-muted">
            <FileDownloadIcon className="size-3" />
            Resume
          </OutlineButton>
        </div>
      </header>


      <div ref={plotRef} className="relative isolate mt-1 h-[572px] overflow-visible border-x border-transparent sm:mt-4 [border-image:linear-gradient(to_bottom,transparent,transparent,transparent,var(--color-border-default))_1] dark:[border-image:linear-gradient(to_bottom,transparent,transparent,transparent,var(--color-banner-radial-dark))_1]">
        <div className="absolute inset-x-0 bottom-0 h-[276px] bg-text-muted dark:bg-text-subtle" style={{ maskImage: `url(${mountains})`, WebkitMaskImage: `url(${mountains})`, maskPosition: 'center bottom', WebkitMaskPosition: 'center bottom', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }} aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-hero-lines" aria-hidden="true" />

        <div className="relative z-10 px-2 pt-2 sm:hidden">
          {selected && <CareerCard item={selected} />}
          <div className="mt-3 grid grid-cols-2 gap-2">
            {career.map((item) => (
              <button key={item.id} type="button" aria-pressed={selected?.id === item.id} onClick={() => setSelectedId(item.id)} className="flex min-w-0 items-center gap-2 rounded-full border border-border-default bg-bg-page px-2 py-1 text-left font-heading text-label text-text-strong">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-bg-muted text-caption font-bold">{item.logo ? <img src={item.logo} alt="" className="size-full rounded-full object-cover" /> : item.organization?.charAt(0)}</span>
                <span className="truncate">{item.organization}</span>
              </button>
            ))}
          </div>
        </div>

        {career.map((item, index) => {
          const peak = PEAKS[index] ?? { x: 12 + index * 12, y: 120, cardTop: 300 }
          const active = selected?.id === item.id
          const dates = formatDates(item)
          const x = peak.x * plotSize.width / PLOT.width
          const renderedPlotHeight = PLOT.height * plotSize.height / PLOT.containerHeight
          const tipY = plotTop + peak.y * renderedPlotHeight / PLOT.height
          const labelHeight = 36
          const lineTop = active ? peak.cardTop : peak.cardTop + labelHeight
          const lineHeight = Math.max(0, tipY - lineTop)
          const labelWidth = Math.min(242, plotSize.width - 16)
          const labelLeft = clamp(x - labelWidth / 2, 8, plotSize.width - labelWidth - 8)

          return (
            <div key={item.id} className="absolute hidden sm:block" style={{ left: x, top: 0 }}>
              <span className={`absolute left-0 top-0 w-px ${active ? 'bg-career-selected' : 'bg-career-line'}`} style={{ top: lineTop, height: lineHeight }} aria-hidden="true" />
              {!active && (
                <button type="button" aria-pressed="false" onClick={() => setSelectedId(item.id)} className="absolute z-10 inline-flex h-9 items-center gap-2 rounded border border-border-default bg-bg-page px-2 font-heading text-label font-medium text-text-strong shadow-sm opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-border-strong" style={{ top: peak.cardTop, left: labelLeft - x, width: labelWidth }}>
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-bg-muted text-caption font-bold">{item.logo ? <img src={item.logo} alt="" className="size-full rounded-md object-cover" /> : item.organization?.charAt(0)}</span>
                  <span className="min-w-0 flex-1 whitespace-normal text-left leading-4">{item.organization}</span>
                </button>
              )}
              {!active && (dates || item.location) && <span className="sr-only">{dates} {item.location}</span>}
            </div>
          )
        })}
        {selected && selectedPeak && (
          <div className="absolute z-20 hidden sm:block" style={{ top: selectedPeak.cardTop, left: selectedCardLeft, width: cardWidth }}>
            <CareerCard item={selected} />
          </div>
        )}
      </div>
    </Container>
  )
}
