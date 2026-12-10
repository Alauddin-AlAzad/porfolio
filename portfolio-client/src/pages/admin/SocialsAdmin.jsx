import { api } from '../../data/api'
import { adminApi } from '../../data/adminApi'
import { SingleEditor } from '../../components/admin/Editors'

const fields = [
  {
    name: 'items', label: 'Links', type: 'repeater', itemLabel: 'Link', wide: true,
    newItem: () => ({ id: '', label: '', url: null, handle: null }),
    fields: [
      { name: 'id', label: 'Icon', type: 'select', options: ['linkedin', 'twitter', 'github', 'youtube', 'peerlist'] },
      { name: 'label', label: 'Label' },
      { name: 'url', label: 'Link', nullable: true, wide: true },
      { name: 'handle', label: 'Handle (hover text)', nullable: true, placeholder: '@yourname', help: 'Shown when someone hovers the link. Empty: taken from the link.' },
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
