import { api } from '../../data/api'
import { adminApi } from '../../data/adminApi'
import { SingleEditor } from '../../components/admin/Editors'

const skillFields = [
  { name: 'name', label: 'Skill' },
  { name: 'value', label: 'Level (0–100)', type: 'number', min: 0, max: 100 },
]
const list = (name, label) => ({
  name, label, type: 'repeater', itemLabel: 'Skill', wide: true, fields: skillFields,
  newItem: () => ({ name: '', value: 70 }),
})

export default function SkillsAdmin() {
  return (
    <SingleEditor title="Skills" query={{ queryKey: ['skills'], queryFn: api.getSkills }}
      fields={[list('web', 'Web Development chart'), list('ml', 'ML / AI chart')]}
      save={(value) => adminApi.saveSingle('skills', value)} invalidate={['skills']} />
  )
}
