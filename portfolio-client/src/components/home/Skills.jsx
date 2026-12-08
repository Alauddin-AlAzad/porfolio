import { useSkills } from '../../hooks/useSkills'
import Container from '../layout/Container'
import SectionHeader from '../ui/SectionHeader'

const CHART = { width: 474.5, height: 401.5, centerX: 237.25, centerY: 200.75, gridRadius: 104, dataRadius: 110 }
const WEB_LABELS = [
  { x: 238, y: 74, anchor: 'middle' },
  { x: 325, y: 110, anchor: 'start' },
  { x: 361, y: 198, anchor: 'start' },
  { x: 325, y: 292, anchor: 'start' },
  { x: 237, y: 329, anchor: 'middle' },
  { x: 149, y: 292, anchor: 'end' },
  { x: 112, y: 198, anchor: 'end' },
  { x: 149, y: 110, anchor: 'end' },
]
const ML_LABELS = [
  { x: 237, y: 62, anchor: 'middle', lines: ['Machine', 'Learning'] },
  { x: 288, y: 73, anchor: 'start', lines: ['Deep', 'Learning'] },
  { x: 329, y: 117, anchor: 'start' },
  { x: 355, y: 160, anchor: 'start' },
  { x: 361, y: 212, anchor: 'start' },
  { x: 345, y: 262, anchor: 'start' },
  { x: 310, y: 304, anchor: 'start' },
  { x: 243, y: 324, anchor: 'middle' },
  { x: 191, y: 324, anchor: 'middle' },
  { x: 164, y: 304, anchor: 'end' },
  { x: 130, y: 263, anchor: 'end' },
  { x: 113, y: 212, anchor: 'end' },
  { x: 119, y: 164, anchor: 'end', lines: ['Semantic', 'Search'] },
  { x: 144, y: 112, anchor: 'end', lines: ['PostgreSQL', '/ pgvector'] },
  { x: 186, y: 86, anchor: 'end' },
]

function point(index, count, radius) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / count
  return [CHART.centerX + Math.cos(angle) * radius, CHART.centerY + Math.sin(angle) * radius]
}

function SkillRadar({ skills, type }) {
  const labels = type === 'web' ? WEB_LABELS : ML_LABELS
  const dataPoints = skills.map((skill, index) => point(index, skills.length, CHART.dataRadius * skill.value / 100))
  const polygonPoints = dataPoints.map(([x, y]) => `${x},${y}`).join(' ')
  const rings = [0.25, 0.5, 0.75, 1]

  return (
    <div className="relative mx-auto w-full max-w-[474.5px]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-skills-glow-light blur-2xl dark:bg-radar-glow-dark" aria-hidden="true" />
      <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} className="relative z-10 block h-auto w-full overflow-visible" role="img" aria-label={`${type === 'web' ? 'Web Development' : 'ML / AI'} skills radar chart`}>
        {rings.map((scale) => (
          <polygon key={scale} points={skills.map((_, index) => point(index, skills.length, CHART.gridRadius * scale).join(',')).join(' ')} fill="none" stroke="var(--color-border-strong)" strokeOpacity="0.28" strokeWidth="1" strokeDasharray={scale === 1 ? undefined : '2 3'} />
        ))}
        {skills.map((skill, index) => {
          const [x, y] = point(index, skills.length, CHART.gridRadius)
          return <line key={`axis-${skill.name}`} x1={CHART.centerX} y1={CHART.centerY} x2={x} y2={y} stroke="var(--color-border-strong)" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="2 3" />
        })}
        <polygon points={polygonPoints} fill="var(--color-text-secondary)" fillOpacity="0.25" stroke="var(--color-text-secondary)" strokeWidth="2" strokeLinejoin="round" />
        {skills.map((skill, index) => {
          const label = labels[index]
          return (
            <text key={skill.name} x={label.x} y={label.y} textAnchor={label.anchor} dominantBaseline="middle" className="fill-text-body font-body text-label font-bold dark:fill-text-on-inverse">
              {(label.lines ?? [skill.name]).map((line, lineIndex) => (
                <tspan key={`${skill.name}-${lineIndex}`} x={label.x} dy={lineIndex === 0 && label.lines ? '-0.5em' : lineIndex > 0 ? '1em' : 0}>{line}</tspan>
              ))}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

export default function Skills() {
  const { data: skills } = useSkills()
  if (!skills?.web?.length || !skills?.ml?.length) return null

  return (
    <Container as="section" className="px-3">
      <SectionHeader eyebrow="Core" title="Skills" className="pt-10" />
      <div className="mt-4 grid grid-cols-1 items-start gap-6 border-x border-transparent px-3 pt-8 pb-10 [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] sm:grid-cols-[1fr_1px_1fr] sm:gap-6">
        <div className="min-w-0 border-b border-border-default pb-6 sm:border-b-0 sm:pb-0">
          <h3 className="mb-3 text-center font-heading text-body-lg font-bold text-text-muted sm:text-card dark:text-text-on-inverse">Web Development</h3>
          <SkillRadar skills={skills.web} type="web" />
        </div>
        <div className="hidden h-[224px] bg-border-subtle sm:block" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="mb-3 text-center font-heading text-body-lg font-bold text-text-muted sm:text-card dark:text-text-on-inverse">ML / AI</h3>
          <SkillRadar skills={skills.ml} type="ml" />
        </div>
      </div>
    </Container>
  )
}
