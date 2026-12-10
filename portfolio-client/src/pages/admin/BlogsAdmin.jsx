import { api } from '../../data/api'
import { ListEditor } from '../../components/admin/Editors'

const slugify = (text) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const fields = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug', help: 'Left empty, it is made from the title.' },
  { name: 'subtitle', label: 'Subtitle', wide: true },
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'tags', label: 'Tags', type: 'tags' },
  { name: 'url', label: 'External link (optional)', nullable: true, wide: true },
  { name: 'body', label: 'Article (Markdown)', type: 'textarea', rows: 14, wide: true },
]

export default function BlogsAdmin() {
  return (
    <ListEditor title="Blogs" list="blogs" query={{ queryKey: ['blogs'], queryFn: api.getBlogs }} fields={fields}
      summary={(b) => ({ primary: b.title, secondary: [b.date, b.tags?.join(', ')].filter(Boolean).join(' · ') })}
      newItem={() => ({ title: '', slug: '', subtitle: '', date: new Date().toISOString().slice(0, 10), tags: [], url: null, body: '' })}
      prepare={(b) => ({ ...b, slug: b.slug || slugify(b.title) })} />
  )
}
