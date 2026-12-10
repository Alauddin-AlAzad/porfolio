import { api } from '../../data/api'
import { ListEditor } from '../../components/admin/Editors'

const fields = [
  { name: 'title', label: 'Title', wide: true },
  { name: 'issuer', label: 'Issuer' },
  { name: 'date', label: 'Date', type: 'date' },
  { name: 'logo', label: 'Logo', type: 'image', folder: 'certifications', wide: true },
  { name: 'url', label: 'Certificate link', nullable: true, wide: true },
]

export default function CertificationsAdmin() {
  return (
    <ListEditor title="Certifications" list="certifications" query={{ queryKey: ['certifications'], queryFn: api.getCertifications }} fields={fields}
      summary={(c) => ({ primary: c.title, secondary: [c.issuer, c.date].filter(Boolean).join(' · '), image: c.logo ?? null })}
      newItem={() => ({ title: '', issuer: '', date: new Date().toISOString().slice(0, 10), logo: null, url: null })} />
  )
}
