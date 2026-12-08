import { useBlogs } from '../hooks/useBlogs'
import Container from '../components/layout/Container'
import SectionHeader from '../components/ui/SectionHeader'
import Tag from '../components/ui/Tag'

export default function Blogs() {
  const { data: blogs = [], isLoading } = useBlogs()

  return (
    <Container as="section" className="px-4 pb-16 pt-8 sm:px-6">
      <SectionHeader eyebrow="Writing" title="Blogs" />
      {isLoading ? (
        <p className="mt-6 font-body text-body text-text-muted" role="status">Loading blogs</p>
      ) : (
        <ul className="mt-6 divide-y divide-border-default border-y border-border-default">
          {blogs.map((blog) => (
            <li key={blog.id} className="py-5">
              <article>
                <h2 className="font-heading text-card text-text-heading">{blog.title}</h2>
                {blog.subtitle && <p className="mt-1 font-body text-body-lg text-text-body">{blog.subtitle}</p>}
                {blog.tags?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{blog.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>}
              </article>
            </li>
          ))}
        </ul>
      )}
    </Container>
  )
}
