import { useState } from 'react'
import { useCertifications } from '../../hooks/useCertifications'
import { cn } from '../../lib/cn'
import OutlineButton from '../ui/OutlineButton'
import SectionHeader from '../ui/SectionHeader'
import { ArrowUpRightIcon } from '../ui/icons'

const INITIAL_COUNT = 5

function formatCertDate(dateStr) {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-')
  if (year && month && day) return `${day}.${month}.${year}`
  return dateStr
}

function IssuerBadge({ issuer, logo }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt=""
        className="mx-4 size-6 shrink-0 rounded-sm object-contain select-none"
      />
    )
  }

  const label = (issuer ?? '?').slice(0, 2).toUpperCase()
  return (
    <span
      aria-hidden="true"
      className="mx-4 flex size-6 shrink-0 items-center justify-center rounded-sm border border-border-default bg-bg-muted font-heading text-caption font-bold text-text-strong select-none"
    >
      {label}
    </span>
  )
}

export default function Certifications() {
  const { data: certifications = [] } = useCertifications()
  const [expanded, setExpanded] = useState(false)

  if (!certifications.length) return null

  const hasMore = certifications.length > INITIAL_COUNT
  const visible = expanded ? certifications : certifications.slice(0, INITIAL_COUNT)
  const remaining = certifications.length - INITIAL_COUNT

  return (
    <section className="w-full px-3 pt-10">
      <SectionHeader eyebrow="Paper of" title="Certifications" className="pt-0" />

      <div className="mt-6 border-t border-border-default">
        {visible.map((cert) => {
          const formattedDate = formatCertDate(cert.date)
          const TagName = cert.url ? 'a' : 'div'
          const linkProps = cert.url
            ? { href: cert.url, target: '_blank', rel: 'noreferrer' }
            : {}

          return (
            <TagName
              key={cert.id}
              {...linkProps}
              className={cn(
                'group flex items-center border-b border-border-default pr-2 transition-[transform,background-color] duration-200 will-change-transform',
                'hover:-translate-y-0.5 hover:scale-[1.005] hover:bg-cert-hover',
              )}
            >
              <IssuerBadge issuer={cert.issuer} logo={cert.logo} />

              <div className="min-w-0 flex-1 space-y-1 border-l border-dashed border-border-default p-4 pr-2">
                <h3 className="font-heading text-body-lg font-medium leading-snug text-text-accent underline-offset-4 group-hover:underline">
                  {cert.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-body text-text-secondary">
                  <span>@ {cert.issuer}</span>
                  {formattedDate && (
                    <>
                      <span className="h-4 w-px bg-text-secondary/60" aria-hidden="true" />
                      <time dateTime={cert.date}>{formattedDate}</time>
                    </>
                  )}
                </div>
              </div>

              <ArrowUpRightIcon className="size-4 shrink-0 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-text-accent" />
            </TagName>
          )
        })}
      </div>

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <OutlineButton onClick={() => setExpanded((prev) => !prev)}>
            {expanded ? 'Show Less' : `+ ${remaining} More`}
          </OutlineButton>
        </div>
      )}
    </section>
  )
}
