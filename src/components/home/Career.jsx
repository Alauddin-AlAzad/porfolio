import { useState } from 'react'
import { useCareer } from '../../hooks/useCareer'
import { useProfile } from '../../hooks/useProfile'
import Container from '../layout/Container'
import SectionHeader from '../ui/SectionHeader'
import OutlineButton from '../ui/OutlineButton'
import { FileDownloadIcon, LinkedInIcon, RecordIcon, TwitterIcon, WebsiteIcon } from '../ui/icons'
import mountains from '../../assets/images/mountains.svg?url'

const PEAKS = [
  { x: 12.5, top: 110, guide: 200 },
  { x: 31, top: 221, guide: 60 },
  { x: 38.6, top: 253.75, guide: 30 },
  { x: 56, top: 329.66, guide: 30 },
  { x: 68.5, top: 285.48, guide: 30 },
  { x: 81, top: 238.56, guide: 30 },
]

function formatDates(item) {
  return [item.start, item.end].filter(Boolean).join(' - ')
}

function CareerCard({ item }) {
  const links = [
    { key: 'website', href: item.links?.website, Icon: WebsiteIcon, label: 'Website' },
    { key: 'twitter', href: item.links?.twitter, Icon: TwitterIcon, label: 'X' },
    { key: 'linkedin', href: item.links?.linkedin, Icon: LinkedInIcon, label: 'LinkedIn' },
  ]
  const dates = formatDates(item)

  return (
    <article className="relative z-10 w-full max-w-[316px] rounded bg-bg-page p-2 text-text-body shadow-lg sm:absolute sm:left-1/2 sm:top-0 sm:-translate-x-1/2">
      <div className="flex items-center gap-4">
        <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-bg-muted text-caption font-bold text-text-strong">
          {item.logo ? <img src={item.logo} alt="" className="size-full object-cover" /> : item.organization?.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-heading text-label font-bold leading-4 text-text-strong">{item.organization}</h3>
            <div className="flex shrink-0 items-center gap-2 text-text-muted">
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
          {item.role && <p className="font-body text-label leading-5 text-text-secondary">{item.role}</p>}
        </div>
      </div>
      {(dates || item.location) && <div className="mt-1 flex flex-wrap items-center gap-x-1 font-body text-label leading-5 text-text-secondary">
        {dates && <span>{dates}</span>}
        {item.location && <span>{dates ? '• ' : ''}{item.location}</span>}
      </div>}
    </article>
  )
}

export default function Career() {
  const { data: career = [] } = useCareer()
  const { data: profile } = useProfile()
  const [selectedId, setSelectedId] = useState(null)
  const selected = career.find((item) => item.id === selectedId) ?? career[0]

  return (
    <Container as="section" className="px-3">
      <header className="flex min-h-[92px] flex-wrap items-center justify-between gap-4 pt-6 sm:flex-nowrap sm:pt-10">
        <div className="flex min-w-0 items-center gap-6">
          <SectionHeader eyebrow="So Far" title="Career" className="shrink-0 pt-0" />
          <a href={profile?.careerVideoUrl || undefined} aria-disabled={!profile?.careerVideoUrl || undefined} className="flex items-center gap-2 text-text-danger">
            <RecordIcon className="h-[30px] w-20 shrink-0" />
            <span className="font-body text-label font-thin leading-5">Hear me talk about it</span>
          </a>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="font-body text-body text-text-subtle">Need a copy?</span>
          <OutlineButton href={profile?.resumeUrl || undefined} className="h-9 w-20 gap-2 rounded-md border-border-strong bg-bg-muted/50 px-2 font-body text-body font-normal text-text-muted shadow-none hover:bg-bg-muted">
            <FileDownloadIcon className="size-3" />
            Resume
          </OutlineButton>
        </div>
      </header>


      <div className="relative isolate mt-4 min-h-[572px] overflow-hidden border-x border-transparent [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1]">
        <div className="absolute inset-x-0 bottom-0 h-[276px] bg-text-strong dark:bg-mountain-dark" style={{ maskImage: `url(${mountains})`, WebkitMaskImage: `url(${mountains})`, maskPosition: 'center bottom', WebkitMaskPosition: 'center bottom', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }} aria-hidden="true" />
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
          const peak = PEAKS[index] ?? { x: 12 + index * 12, top: 300, guide: 30 }
          const active = selected?.id === item.id
          const dates = formatDates(item)

          return (
            <div key={item.id} className="absolute hidden sm:block" style={{ left: `${peak.x}%`, top: peak.top }}>
              <span className={`absolute left-1/2 top-0 w-px -translate-x-1/2 ${active ? 'bg-career-selected' : 'bg-career-line'}`} style={{ height: active ? 200 : peak.guide }} aria-hidden="true" />
              {active ? (
                <div className="absolute left-1/2 top-0 z-20 w-[316px] -translate-x-1/2">
                  <CareerCard item={item} />
                </div>
              ) : (
                <button type="button" aria-pressed="false" onClick={() => setSelectedId(item.id)} className="absolute left-1/2 top-[-40px] z-10 inline-flex max-w-[242px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded border border-border-default bg-bg-page px-2 py-2 font-heading text-label font-medium text-text-strong shadow-sm opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-border-strong">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-bg-muted text-caption font-bold">{item.logo ? <img src={item.logo} alt="" className="size-full rounded-md object-cover" /> : item.organization?.charAt(0)}</span>
                  <span className="truncate">{item.organization}</span>
                </button>
              )}
              {!active && (dates || item.location) && <span className="sr-only">{dates} {item.location}</span>}
            </div>
          )
        })}
      </div>
    </Container>
  )
}
