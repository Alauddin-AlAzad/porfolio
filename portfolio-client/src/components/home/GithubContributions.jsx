import { useEffect, useRef, useState } from 'react'
import { useContributions } from '../../hooks/useContributions'
import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import { cn } from '../../lib/cn'
import SectionHeader from '../ui/SectionHeader'

const CELL = 14
const GAP = 3
const STEP = CELL + GAP

const LEVEL_CLASS = [
  'bg-contrib-0',
  'bg-contrib-1',
  'bg-contrib-2',
  'bg-contrib-3',
  'bg-contrib-4',
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

function getLevel(count) {
  if (!count || count <= 0) return 0
  if (count <= 3) return 1
  if (count <= 6) return 2
  if (count <= 9) return 3
  return 4
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Week 0 begins on the Sunday 52 weeks before the current week so the grid ends on today's week.
function buildCalendar(weeks) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfWeek = new Date(today)
  endOfWeek.setDate(today.getDate() + (6 - today.getDay()))

  const start = new Date(endOfWeek)
  start.setDate(endOfWeek.getDate() - (weeks.length * 7 - 1))

  const columns = weeks.map((days, weekIndex) =>
    days.map((entry, dayIndex) => {
      const count = typeof entry === 'number' ? entry : (entry?.count ?? 0)
      const fallbackDate = new Date(start)
      fallbackDate.setDate(start.getDate() + weekIndex * 7 + dayIndex)
      const date = entry?.date ? new Date(entry.date) : fallbackDate
      return { count, level: getLevel(count), date }
    }),
  )

  const monthLabels = []
  columns.forEach((column, weekIndex) => {
    const firstOfMonth = column.find((day) => day.date.getDate() === 1)
    if (firstOfMonth && weekIndex < columns.length - 1) {
      monthLabels.push({ weekIndex, label: MONTHS[firstOfMonth.date.getMonth()] })
    }
  })

  if (columns.length > 0 && (!monthLabels[0] || monthLabels[0].weekIndex >= 2)) {
    monthLabels.unshift({ weekIndex: 0, label: MONTHS[columns[0][0].date.getMonth()] })
  }

  return { columns, monthLabels }
}

function Tooltip({ active, boxWidth }) {
  if (!active) return null
  const { count, date, x, y } = active
  const text = `${count} contribution${count === 1 ? '' : 's'} on ${formatDate(date)}`
  const clampedX = boxWidth ? Math.max(96, Math.min(boxWidth - 96, x)) : x

  return (
    <div
      role="tooltip"
      className={cn(
        'pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md',
        'bg-bg-inverse px-2 py-1 font-body text-caption text-text-on-inverse shadow-md',
      )}
      style={{ left: clampedX, top: y - 8 }}
    >
      {text}
    </div>
  )
}

export default function GithubContributions() {
  const { data: contributions } = useContributions()
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()
  const [active, setActive] = useState(null)
  const boxRef = useRef(null)
  const scrollRef = useRef(null)

  const weeks = contributions?.weeks ?? []
  const { columns, monthLabels } = buildCalendar(weeks)
  const computedTotal = columns.flat().reduce((sum, day) => sum + day.count, 0)
  const total = contributions?.total ?? computedTotal
  const gridWidth = Math.max(0, columns.length * STEP - GAP)

  // Start scrolled to the latest week on narrow viewports.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [columns.length])

  if (columns.length === 0) return null

  const github = socials.find((social) => social.id === 'github')
  const handle = profile?.handle ? profile.handle.replace(/^@/, '') : ''
  const githubHref = github?.url || (handle ? `https://github.com/${handle}` : 'https://github.com')

  const showTooltip = (event, day) => {
    const boxRect = boxRef.current?.getBoundingClientRect()
    if (!boxRect) return
    const cellRect = event.currentTarget.getBoundingClientRect()
    setActive({
      count: day.count,
      date: day.date,
      x: cellRect.left - boxRect.left + cellRect.width / 2,
      y: cellRect.top - boxRect.top,
      boxWidth: boxRect.width,
    })
  }

  return (
    <section className="w-full border-x border-transparent px-3 pt-8 [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,var(--color-banner-radial-dark),transparent)_1]">
      <SectionHeader eyebrow="Contributions" title="Github" className="pt-0" />

      <div ref={boxRef} className="relative mt-5 rounded-xl border border-border-default p-3 sm:p-4">
        <div className="flex items-start gap-2" onMouseLeave={() => setActive(null)}>
          <div className="w-7 shrink-0 select-none" aria-hidden="true">
            <div className="h-4" />
            <div className="mt-1 flex flex-col gap-[3px]">
              {DAY_LABELS.map((label, index) => (
                <span
                  key={index}
                  className="flex h-[14px] items-center justify-end font-body text-label leading-none text-text-secondary"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div
            ref={scrollRef}
            onScroll={() => setActive(null)}
            className="min-w-0 flex-1 overflow-x-auto pb-1"
          >
            <div style={{ width: gridWidth }}>
              <div className="relative h-4">
                {monthLabels.map(({ weekIndex, label }) => (
                  <span
                    key={`${label}-${weekIndex}`}
                    className="absolute top-0 font-body text-label text-text-eyebrow"
                    style={{ left: weekIndex * STEP }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="mt-1 flex gap-[3px]">
                {columns.map((column, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[3px]">
                    {column.map((day, dayIndex) => (
                      <button
                        key={dayIndex}
                        type="button"
                        tabIndex={-1}
                        aria-label={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDate(day.date)}`}
                        onMouseEnter={(e) => showTooltip(e, day)}
                        onClick={(e) => showTooltip(e, day)}
                        className={cn(
                          'size-[14px] shrink-0 rounded-[3px]',
                          LEVEL_CLASS[day.level],
                        )}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Tooltip active={active} boxWidth={active?.boxWidth} />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-body text-body text-text-body">
            {total} contributions in the last year on{' '}
            <a
              href={githubHref}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-text-link underline underline-offset-2"
            >
              GitHub
            </a>
          </p>

          <div className="flex items-center gap-1.5">
            <span className="font-body text-label text-text-secondary">Less</span>
            {LEVEL_CLASS.map((shade) => (
              <span key={shade} className={cn('size-[14px] rounded-[3px]', shade)} aria-hidden="true" />
            ))}
            <span className="font-body text-label text-text-secondary">More</span>
          </div>
        </div>
      </div>
    </section>
  )
}
