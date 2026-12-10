import { api } from '../../data/api'
import { ListEditor } from '../../components/admin/Editors'

const fields = [
  { name: 'organization', label: 'Organization' },
  { name: 'type', label: 'Type', type: 'select', options: ['work', 'education'] },
  { name: 'role', label: 'Role / degree', wide: true },
  { name: 'start', label: 'Start', placeholder: 'Jan 2023' },
  { name: 'end', label: 'End', placeholder: 'Jul 2025 or Present' },
  { name: 'location', label: 'Place', placeholder: 'Liverpool, UK (Remote)', wide: true },
  { name: 'logo', label: 'Logo', type: 'image', folder: 'career', wide: true },
  { name: 'links.website', label: 'Website', nullable: true },
  { name: 'links.linkedin', label: 'LinkedIn', nullable: true },
  { name: 'links.twitter', label: 'X / Twitter', nullable: true },
]

export default function CareerAdmin() {
  return (
    <ListEditor title="Career" list="career" query={{ queryKey: ['career'], queryFn: api.getCareer }} fields={fields}
      summary={(c) => ({ primary: c.organization, secondary: [c.role, [c.start, c.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · '), image: c.logo ?? null })}
      newItem={() => ({ type: 'work', organization: '', role: '', start: '', end: '', location: '', logo: null, links: { website: null, linkedin: null, twitter: null } })} />
  )
}
