import { useState } from 'react'
import { useBlogs } from '../hooks/useBlogs'
import { cn } from '../lib/cn'
import Container from '../components/layout/Container'

function formatBlogDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function Blogs() {
  const { data: blogs = [], isLoading } = useBlogs()
  const [selectedTag, setSelectedTag] = useState('all')

  const tags = Array.from(new Set(blogs.flatMap((blog) => blog.tags ?? [])))
  const visibleBlogs =
    selectedTag === 'all' ? blogs : blogs.filter((blog) => blog.tags?.includes(selectedTag))

  return (
    <Container as="section" className="px-4 pb-20 pt-8 sm:px-6">
      <header className="max-w-3xl">
        <h1 className="font-heading text-display font-bold text-text-strong">Notes</h1>
        <p className="mt-2 font-body text-body text-text-muted">
          Just a collection of things I&apos;m building, researching, or breaking. A transparent
          look at my technical wins and the lessons learned from the failures.
        </p>
      </header>

      {isLoading ? (
        <p className="mt-10 font-body text-body text-text-muted" role="status">
          Loading notes
        </p>
      ) : (
        <div className="mt-10 grid gap-8 md:grid-cols-[200px_1fr]">
          <aside aria-label="Filter notes by topic" className="border-b border-border-default pb-4 md:border-b-0 md:border-r md:pb-0 md:pr-6">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 md:flex-col md:gap-2">
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedTag('all')}
                  aria-pressed={selectedTag === 'all'}
                  className={cn(
                    'flex items-center gap-2 font-body text-body transition-colors hover:text-text-strong',
                    selectedTag === 'all' ? 'font-semibold text-text-strong' : 'text-text-muted',
                  )}
                >
                  <span>All posts</span>
                  <span className="text-label text-text-subtle">{blogs.length}</span>
                </button>
              </li>
              {tags.map((tag) => (
                <li key={tag}>
                  <button
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    aria-pressed={selectedTag === tag}
                    className={cn(
                      'text-left font-body text-body transition-colors hover:text-text-strong',
                      selectedTag === tag ? 'font-semibold text-text-strong' : 'text-text-muted',
                    )}
                  >
                    {tag}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <ul className="divide-y divide-border-default">
            {visibleBlogs.map((blog) => (
              <li key={blog.id} className="py-5 first:pt-0">
                <article className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading text-card font-semibold text-text-strong">
                      {blog.title}
                    </h2>
                    {blog.subtitle && (
                      <p className="mt-1 font-body text-body text-text-muted">{blog.subtitle}</p>
                    )}
                  </div>
                  {blog.date && (
                    <time
                      dateTime={blog.date}
                      className="shrink-0 font-body text-label text-text-secondary"
                    >
                      {formatBlogDate(blog.date)}
                    </time>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Container>
  )
}
