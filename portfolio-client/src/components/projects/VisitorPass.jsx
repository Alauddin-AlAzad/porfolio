import { Link } from 'react-router-dom'

/** Hanging "visitor pass" badge on a lanyard; links back to the main portfolio. Hidden on mobile. */
export default function VisitorPass({ name }) {
  return (
    <Link
      to="/"
      aria-label={`Back to ${name}'s portfolio`}
      className="fj-badge group absolute right-4 top-0 hidden flex-col items-center sm:right-10 sm:flex"
    >
      <svg width="48" height="64" viewBox="0 0 48 64" aria-hidden="true" className="-mb-1 text-fj-ink">
        <path d="M4 0 L22 52 M44 0 L26 52" stroke="currentColor" strokeOpacity="0.85" strokeWidth="5" fill="none" />
        <rect x="18" y="48" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2" />
      </svg>
      <div className="fj-badge-card relative flex h-[150px] w-[130px] flex-col items-center gap-1.5 rounded-[6px] border border-fj-rule bg-fj-card px-4 pb-3.5 pt-5 transition-transform group-hover:-rotate-1">
        <span className="fj-badge-hole absolute left-1/2 top-[7px] h-[5px] w-4 -translate-x-1/2 rounded-[3px] bg-fj-bg" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-fj-ink/40">visitor pass</span>
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-fj-rule bg-fj-bg">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </span>
        <span className="text-center font-mono text-[11px] uppercase leading-tight tracking-wide text-fj-ink/70 transition-colors group-hover:text-fj-accent">
          {name}
        </span>
      </div>
    </Link>
  )
}
