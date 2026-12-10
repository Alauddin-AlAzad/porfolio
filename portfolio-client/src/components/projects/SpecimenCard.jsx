import { useState } from 'react'
import { cn } from '../../lib/cn'

// The live site tilts the cards in a repeating -0.5° / 0.4° / -0.3° pattern.
const TILTS = ['-rotate-[0.5deg]', 'rotate-[0.4deg]', '-rotate-[0.3deg]']

function LinkIcon({ kind }) {
  return kind === 'live' ? (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
    </svg>
  )
}

/** One project, styled as a pinned specimen label. */
export default function SpecimenCard({ project, index }) {
  const [imageFailed, setImageFailed] = useState(false)
  const isLive = project.status === 'live'
  const links = [
    project.links?.live && { kind: 'live', href: project.links.live },
    project.links?.source && { kind: 'source', href: project.links.source },
  ].filter(Boolean)

  return (
    <article
      className={cn(
        'fj-card group relative flex flex-col gap-2.5 border-[1.5px] border-fj-ink bg-fj-card p-4 transition-all hover:-translate-y-0.5 hover:rotate-0',
        TILTS[index % TILTS.length],
      )}
    >
      <span className="fj-tape absolute -top-2 left-1/2 h-4 w-11 -translate-x-1/2 -rotate-2" aria-hidden="true" />

      <div className="flex items-center justify-between font-mono text-[10.5px] text-fj-ink/40">
        <span>{project.number}</span>
        <span className="flex items-center gap-1.5">
          <span className={cn('h-1.5 w-1.5 rounded-full', isLive ? 'bg-fj-live' : 'bg-fj-ink/30')} />
          {project.status}
        </span>
      </div>

      <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden border border-fj-rule bg-fj-bg">
        {project.image && !imageFailed ? (
          <img
            src={project.image}
            alt={`${project.title} preview`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="px-4 text-center font-serif text-lg italic text-fj-ink/35">{project.title}</span>
        )}
      </div>

      <h3 className="font-serif text-[19px] font-semibold leading-tight text-fj-ink">{project.title}</h3>

      <div className="flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span key={tag} className="border border-fj-rule px-1.5 py-0.5 font-mono text-[10.5px] text-fj-ink/60">
            {tag}
          </span>
        ))}
      </div>

      {links.length > 0 && (
        <div className="mt-auto flex gap-4 border-t border-dashed border-fj-rule pt-2.5">
          {links.map((link) => (
            <a
              key={link.kind}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.title} ${link.kind}`}
              className="flex items-center gap-1.5 font-mono text-xs text-fj-ink/60 transition-colors hover:text-fj-accent"
            >
              <LinkIcon kind={link.kind} />
              {link.kind}
            </a>
          ))}
        </div>
      )}
    </article>
  )
}
