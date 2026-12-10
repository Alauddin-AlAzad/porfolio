import { api } from '../../data/api'
import { adminApi } from '../../data/adminApi'
import { SingleEditor } from '../../components/admin/Editors'

const fields = [
  { name: 'channelUrl', label: 'Channel link', nullable: true, wide: true },
  {
    name: 'videos', label: 'Videos', type: 'repeater', itemLabel: 'Video', wide: true,
    newItem: (items) => ({ id: Math.max(0, ...items.map((v) => v.id ?? 0)) + 1, title: '', label: null, duration: '00:00:00', track: 'V1', thumbnail: null, url: null }),
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'label', label: 'Small label', nullable: true },
      { name: 'duration', label: 'Duration', placeholder: '01:23:45' },
      { name: 'track', label: 'Timeline track', type: 'select', options: ['V1', 'V2', 'V3'] },
      { name: 'url', label: 'Video link', nullable: true, wide: true },
      { name: 'thumbnail', label: 'Thumbnail', type: 'image', folder: 'streams', wide: true },
    ],
  },
]

export default function StreamsAdmin() {
  return (
    <SingleEditor title="Streams" query={{ queryKey: ['streams'], queryFn: api.getStreams }} fields={fields}
      save={(value) => adminApi.saveSingle('streams', value)} invalidate={['streams']} />
  )
}
