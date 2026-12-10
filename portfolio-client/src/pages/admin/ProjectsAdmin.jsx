import { api } from '../../data/api'
import { ListEditor } from '../../components/admin/Editors'

const slugify = (text) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const FRAME_SLOTS = ['', 'top-left', 'top-middle', 'top-right', 'right-bottom', 'bottom-second', 'bottom-fourth', 'left-bottom']

const fields = [
  { name: 'title', label: 'Title' },
  { name: 'slug', label: 'Slug', help: 'Left empty, it is made from the title.' },
  { name: 'description', label: 'One-line description', type: 'textarea', rows: 2, wide: true },
  { name: 'status', label: 'Status', type: 'select', options: ['live', 'archived'] },
  { name: 'tags', label: 'Tags', type: 'tags' },
  { name: 'image', label: 'Preview image', type: 'image', folder: 'projects', wide: true },
  { name: 'links.live', label: 'Live link', nullable: true },
  { name: 'links.source', label: 'Source link', nullable: true },
  { name: 'featured', label: 'Show in the Home carousel', type: 'toggle' },
  { name: 'featuredOrder', label: 'Carousel order', type: 'number', min: 1, max: 20 },
  { name: 'framePosition', label: 'Carousel frame block', type: 'select', options: FRAME_SLOTS },
]

export default function ProjectsAdmin() {
  return (
    <ListEditor title="Projects" list="projects" query={{ queryKey: ['projects'], queryFn: api.getProjects }} fields={fields}
      summary={(p) => ({ primary: `${p.number ?? ''} ${p.title}`.trim(), secondary: [p.status, p.featured && 'featured', p.tags?.join(', ')].filter(Boolean).join(' · '), image: p.image ?? null })}
      newItem={() => ({ title: '', slug: '', description: '', status: 'live', tags: [], image: null, links: { live: null, source: null }, featured: false, featuredOrder: null, framePosition: null, comingSoon: false })}
      prepare={(p) => ({ ...p, slug: p.slug || slugify(p.title) })} />
  )
}
