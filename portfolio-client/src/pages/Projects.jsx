import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProjects } from '../hooks/useProjects'
import { useProfile } from '../hooks/useProfile'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../lib/cn'
import { MoonIcon, SunIcon } from '../components/ui/icons'
import SpecimenCard from '../components/projects/SpecimenCard'
import VisitorPass from '../components/projects/VisitorPass'
import { SITE_NAME } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'

const PAGE_SIZE = 9

/** /projects: the "Field Journal" index of every project, with its own nav, theme and footer. */
export default function Projects() {
  usePageMeta({ title: 'Projects', description: `Projects by ${SITE_NAME}, software engineer: what each one does, the tools used, and links to the live site and source.` })
  const { data: projects = [], isLoading } = useProjects()
  const { data: profile } = useProfile()
  const { isDark, toggleTheme } = useTheme()
  const [params, setParams] = useSearchParams()
  const [filterOpen, setFilterOpen] = useState(false)
  const filterRef = useRef(null)

  const name = profile?.name || SITE_NAME
  const query = params.get('q') ?? ''
  const activeTag = params.get('tag') ?? ''

  const tags = useMemo(() => [...new Set(projects.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b)), [projects])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter(
      (p) => (!q || p.title.toLowerCase().includes(q)) && (!activeTag || p.tags.includes(activeTag)),
    )
  }, [projects, query, activeTag])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pageCount)
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    setParams(next, { replace: true })
  }

  useEffect(() => {
    if (!filterOpen) return undefined
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !filterRef.current?.contains(event.target)) setFilterOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [filterOpen])

  return (
    <div className="fj-page flex min-h-screen flex-col">
      <nav className="sticky top-0 z-50 w-full border-b-[1.5px] border-fj-ink bg-fj-bg">
        <div className="mx-auto flex h-12 w-full max-w-[1100px] items-center justify-between px-7">
          <Link to="/" className="font-mono text-[11px] uppercase tracking-wide text-fj-ink/70 hover:text-fj-accent">
            field journal — projects
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] border-fj-ink text-fj-ink transition-colors hover:bg-fj-card"
          >
            {isDark ? <SunIcon className="size-3.5" /> : <MoonIcon className="size-3.5" />}
          </button>
        </div>
      </nav>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1100px] px-7">
          <header className="relative pb-8 pt-12 sm:pt-14">
            {name && <VisitorPass name={name} />}

            <p className="mb-5 inline-flex -rotate-[0.6deg] items-center gap-2 border border-fj-rule bg-fj-card px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-fj-ink/60">
              <span className="h-1.5 w-1.5 rounded-full bg-fj-accent" />
              specimen log / vol. 01
            </p>
            <h1 className="mb-1.5 font-serif text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.01em] text-fj-ink sm:text-[3.25rem] lg:text-[3.5rem]">
              Projects
            </h1>
            <p className="mb-5 font-mono text-xs uppercase tracking-wide text-fj-ink/40">
              collected &amp; catalogued by{' '}
              <Link to="/" className="hover:text-fj-accent">
                {name.toLowerCase()}
              </Link>
            </p>
            <p className="mb-7 max-w-md font-serif text-base italic leading-relaxed text-fj-ink/70 sm:text-[17px]">
              {projects.length} specimens, pinned and labeled — a working index of things I&apos;ve shipped.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="relative min-w-[200px] max-w-[380px] flex-1">
                <span className="sr-only">Search projects by name</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-fj-ink/50">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => update({ q: e.target.value, page: '' })}
                  placeholder="search by name..."
                  className="h-10 w-full border-0 border-b-[1.5px] border-fj-ink bg-transparent pl-5 pr-2 text-sm text-fj-ink placeholder:italic placeholder:text-fj-ink/40 focus:outline-none"
                />
              </label>

              <div ref={filterRef} className="relative">
                <button
                  type="button"
                  onClick={() => setFilterOpen((open) => !open)}
                  aria-expanded={filterOpen}
                  aria-haspopup="listbox"
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-full border-[1.5px] border-fj-ink px-4 font-mono text-sm text-fj-ink transition-colors hover:bg-fj-card',
                    activeTag && 'bg-fj-card',
                  )}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 4h18l-7 8v6l-4 2v-8z" />
                  </svg>
                  <span className="lowercase">{activeTag || 'filter'}</span>
                </button>
                {filterOpen && (
                  <ul
                    role="listbox"
                    aria-label="Filter by tag"
                    className="fj-card absolute left-0 top-12 z-20 max-h-72 w-56 overflow-auto border-[1.5px] border-fj-ink bg-fj-card py-1"
                  >
                    {['', ...tags].map((tag) => (
                      <li key={tag || 'all'}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={tag === activeTag}
                          onClick={() => {
                            update({ tag, page: '' })
                            setFilterOpen(false)
                          }}
                          className={cn(
                            'w-full px-3 py-1.5 text-left font-mono text-xs text-fj-ink/70 hover:bg-fj-bg hover:text-fj-accent',
                            tag === activeTag && 'text-fj-accent',
                          )}
                        >
                          {tag || 'all tags'}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-dashed border-fj-rule pt-3.5 font-mono text-xs text-fj-ink/40">
              <span>entries shown:</span>
              <span className="font-semibold text-fj-accent">{filtered.length}</span>
              <span>/ {projects.length}</span>
            </div>
          </header>

          <section className="pb-14">
            {isLoading ? (
              <p role="status" className="font-mono text-xs text-fj-ink/50">
                loading specimens…
              </p>
            ) : visible.length === 0 ? (
              <p className="font-serif italic text-fj-ink/60">No specimens match this search.</p>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((project, i) => (
                  <SpecimenCard key={project.id} project={project} index={(page - 1) * PAGE_SIZE + i} />
                ))}
              </div>
            )}
          </section>

          {pageCount > 1 && (
            <nav aria-label="Pagination" className="flex justify-center gap-1 pb-10 font-mono text-xs text-fj-ink/70">
              <button
                type="button"
                onClick={() => update({ page: String(page - 1) })}
                disabled={page === 1}
                aria-label="Previous page"
                className="h-7 w-7 disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => update({ page: n === 1 ? '' : String(n) })}
                  aria-current={n === page ? 'page' : undefined}
                  className={cn(
                    'h-7 w-7 border border-transparent transition-colors hover:text-fj-accent',
                    n === page && 'border-fj-rule bg-fj-card text-fj-ink',
                  )}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => update({ page: String(page + 1) })}
                disabled={page === pageCount}
                aria-label="Next page"
                className="h-7 w-7 disabled:opacity-30"
              >
                ›
              </button>
            </nav>
          )}
        </div>
      </main>

      <footer className="border-t-[1.5px] border-fj-ink">
        <div className="mx-auto w-full max-w-[1100px] px-7 py-6 font-mono text-xs text-fj-ink/60">
          [ {profile?.handle ?? ''} ]
        </div>
      </footer>
    </div>
  )
}
