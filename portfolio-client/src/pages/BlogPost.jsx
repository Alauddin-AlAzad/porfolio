import { Link, useParams } from 'react-router-dom'
import { useBlog } from '../hooks/useBlogs'
import { Markdown } from '../lib/markdown'
import Container from '../components/layout/Container'
import NotFound from './NotFound.jsx'
import { usePageMeta } from '../hooks/usePageMeta'

function formatDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`)
  return Number.isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function BlogPost() {
  const { slug } = useParams()
  const { data: blog, isLoading, isError, refetch } = useBlog(slug)
  usePageMeta({
    title: blog?.title || (isLoading ? 'Note' : 'Page not found'),
    description: blog?.subtitle,
    noindex: !isLoading && !isError && !blog,
  })

  if (isLoading) {
    return (
      <Container as="section" className="px-3 pb-20 pt-8">
        <p className="font-body text-body text-text-muted" role="status">Loading note</p>
      </Container>
    )
  }
  if (isError) {
    return (
      <Container as="section" className="px-3 pb-20 pt-8">
        <p className="font-body text-body text-text-muted" role="alert">This note couldn&apos;t load right now.</p>
        <button type="button" onClick={() => refetch()} className="mt-3 font-body text-body text-text-accent underline">
          Try again
        </button>
      </Container>
    )
  }
  if (!blog) return <NotFound />

  return (
    <Container as="article" className="px-3 pb-20 pt-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/blogs" className="font-body text-label text-text-muted hover:text-text-strong dark:hover:text-text-primary">
          ← All notes
        </Link>
        <header className="mt-6 border-b border-border-default pb-6">
          <h1 className="font-heading text-[1.875rem] font-bold leading-9 text-text-strong sm:text-display dark:text-text-primary">{blog.title}</h1>
          {blog.subtitle && <p className="mt-2 font-body text-body-lg text-text-muted">{blog.subtitle}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-label text-text-secondary">
            {blog.date && <time dateTime={blog.date}>{formatDate(blog.date)}</time>}
            {blog.tags?.map((tag) => (
              <Link key={tag} to={`/blogs?tag=${encodeURIComponent(tag)}`} className="rounded border border-border-default px-1.5 py-0.5 hover:border-border-strong">
                {tag}
              </Link>
            ))}
          </div>
        </header>
        <div className="pt-8">
          {blog.body ? (
            <Markdown source={blog.body} />
          ) : blog.url ? (
            <p className="font-body text-body-lg text-text-body">
              This note lives elsewhere.{' '}
              <a href={blog.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">Read it here ↗</a>
            </p>
          ) : (
            <p className="font-body text-body-lg italic text-text-muted">This note is still being written.</p>
          )}
        </div>
      </div>
    </Container>
  )
}
