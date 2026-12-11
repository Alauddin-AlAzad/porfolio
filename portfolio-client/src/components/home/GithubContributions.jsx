import { useEffect, useRef, useState } from 'react'
import { useContributions } from '../../hooks/useContributions'
import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import { cn } from '../../lib/cn'
import SectionHeader from '../ui/SectionHeader'

const CELL = 15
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
const THIS_YEAR = new Date().getFullYear()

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

  const columns = weeks.map((days, weekIndex) => {
    const slots = Array(7).fill(null)
    days.forEach((entry, dayIndex) => {
      const count = typeof entry === 'number' ? entry : (entry?.count ?? 0)
      const fallbackDate = new Date(start)
      fallbackDate.setDate(start.getDate() + weekIndex * 7 + dayIndex)
      const date = entry?.date ? new Date(`${entry.date}T00:00:00`) : fallbackDate
      const level = Number.isInteger(entry?.level) ? entry.level : getLevel(count)
      slots[entry?.date ? date.getDay() : dayIndex] = { count, level, date }
    })
    return slots
  })

  const monthLabels = []
  columns.forEach((column, weekIndex) => {
    const firstOfMonth = column.find((day) => day && day.date.getDate() === 1)
    if (firstOfMonth && weekIndex < columns.length - 1) {
      monthLabels.push({ weekIndex, label: MONTHS[firstOfMonth.date.getMonth()] })
    }
  })

  if (columns.length > 0 && (!monthLabels[0] || monthLabels[0].weekIndex >= 2)) {
    const firstDay = columns[0].find(Boolean)
    if (firstDay) monthLabels.unshift({ weekIndex: 0, label: MONTHS[firstDay.date.getMonth()] })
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

function YearButton({ year, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 rounded-md px-3 py-1.5 text-left font-body text-label transition-colors',
        active
          ? 'bg-[#0969da] text-white dark:bg-[#1f6feb]'
          : 'text-text-secondary hover:bg-bg-inverse/5 hover:text-text-primary dark:hover:bg-white/5',
      )}
    >
      {year}
    </button>
  )
}

export default function GithubContributions() {
  const [year, setYear] = useState(null)
  const { data: contributions, isFetching } = useContributions(year)
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()
  const [active, setActive] = useState(null)
  const boxRef = useRef(null)
  const scrollRef = useRef(null)

  const weeks = contributions?.weeks ?? []
  const { columns, monthLabels } = buildCalendar(weeks)
  const computedTotal = columns.flat().reduce((sum, day) => sum + (day?.count ?? 0), 0)
  const total = contributions?.total ?? computedTotal
  const gridWidth = Math.max(0, columns.length * STEP - GAP)
  const years = [...(contributions?.years ?? [])].sort((a, b) => b - a)
  // The answer says which year it covers; a year GitHub couldn't return comes back as the last 12 months.
  const shownYear = Array.isArray(contributions?.years) && Number.isInteger(contributions?.year) ? contributions.year : null
  const selectedYear = shownYear ?? THIS_YEAR
  const period = shownYear ? `in ${shownYear}` : 'in the last year'

  // Start scrolled to the latest week on narrow viewports.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [columns.length, year])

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

      {years.length > 1 && (
        <nav aria-label="Contribution year" className="mt-4 flex gap-1 overflow-x-auto sm:hidden">
          {years.map((y) => (
            <YearButton key={y} year={y} active={y === selectedYear} onClick={() => setYear(y === THIS_YEAR ? null : y)} />
          ))}
        </nav>
      )}

      <div ref={boxRef} className="relative mt-5">
        <div className="flex items-start gap-2" onMouseLeave={() => setActive(null)}>
          <div className="w-7 shrink-0 select-none" aria-hidden="true">
            <div className="h-5" />
            <div className="mt-1 flex flex-col gap-[3px]">
              {DAY_LABELS.map((label, index) => (
                <span
                  key={index}
                  className="flex h-[15px] items-center justify-end font-body text-label leading-none text-text-secondary"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div
            ref={scrollRef}
            onScroll={() => setActive(null)}
            className={cn('min-w-0 flex-1 overflow-x-auto pb-1 transition-opacity', isFetching && 'opacity-60')}
          >
            <div style={{ width: gridWidth }}>
              <div className="relative h-5">
                {monthLabels.map(({ weekIndex, label }) => (
                  <span
                    key={`${label}-${weekIndex}`}
                    className="absolute top-0 font-body text-label text-text-eyebrow dark:text-text-subtle"
                    style={{ left: weekIndex * STEP }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="mt-1 flex gap-[3px]">
                {columns.map((column, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[3px]">
                    {column.map((day, dayIndex) =>
                      day ? (
                        <button
                          key={dayIndex}
                          type="button"
                          tabIndex={-1}
                          aria-label={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDate(day.date)}`}
                          onMouseEnter={(e) => showTooltip(e, day)}
                          onClick={(e) => showTooltip(e, day)}
                          className={cn(
                            'size-[15px] shrink-0 rounded-[3px] outline outline-1 -outline-offset-1 outline-black/5 transition-transform duration-150 hover:scale-110 dark:outline-white/5',
                            LEVEL_CLASS[day.level],
                          )}
                        />
                      ) : (
                        <span key={dayIndex} className="size-[15px] shrink-0" aria-hidden="true" />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {years.length > 1 && (
            <nav aria-label="Contribution year" className="hidden shrink-0 flex-col gap-1 pl-2 sm:flex">
              {years.map((y) => (
                <YearButton key={y} year={y} active={y === selectedYear} onClick={() => setYear(y === THIS_YEAR ? null : y)} />
              ))}
            </nav>
          )}
        </div>

        <Tooltip active={active} boxWidth={active?.boxWidth} />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-body text-body text-text-body">
            {total} contributions {period} on{' '}
            <a
              href={githubHref}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-text-link underline underline-offset-2"
            >
              GitHub
            </a>
            .
          </p>

          <div className="flex items-center gap-[3px]">
            <span className="mr-1.5 font-body text-label text-text-secondary">Less</span>
            {LEVEL_CLASS.map((shade) => (
              <span
                key={shade}
                className={cn('size-[15px] rounded-[3px] outline outline-1 -outline-offset-1 outline-black/5 dark:outline-white/5', shade)}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1.5 font-body text-label text-text-secondary">More</span>
          </div>
        </div>
      </div>
    </section>
  )
}
