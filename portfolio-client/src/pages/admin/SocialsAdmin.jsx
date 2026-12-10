import { api } from '../../data/api'
import { adminApi } from '../../data/adminApi'
import { SingleEditor } from '../../components/admin/Editors'

const fields = [
  {
    name: 'items', label: 'Links', type: 'repeater', itemLabel: 'Link', wide: true,
    newItem: () => ({ id: '', label: '', url: null }),
    fields: [
      { name: 'id', label: 'Icon', type: 'select', options: ['linkedin', 'twitter', 'github', 'youtube', 'peerlist'] },
      { name: 'label', label: 'Label' },
      { name: 'url', label: 'Link', nullable: true, wide: true },
    ],
  },
]

export default function SocialsAdmin() {
  return (
    <SingleEditor title="Socials" fields={fields} invalidate={['socials']}
      query={{ queryKey: ['socials'], queryFn: api.getSocials, select: (items) => ({ items }) }}
      save={(value) => adminApi.saveSocials(value.items)} />
  )
}
