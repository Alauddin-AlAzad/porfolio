import { cn } from '../../lib/cn'

/**
 * Section heading: small eyebrow over a title ("So Far / Career", "Core / Skills").
 * `children` render beside the title (e.g. the "Hear me talk about it" note);
 * `action` renders on the right (e.g. Resume or "View full channel").
 */
export default function SectionHeader({ eyebrow, title, children, action, as: Heading = 'h2', className }) {
  return (
    <div className={cn('flex items-end justify-between gap-4 pt-10', className)}>
      <div className="flex min-w-0 items-center">
        <div className="flex flex-col">
          {eyebrow && <p className="font-body text-eyebrow font-light text-text-eyebrow">{eyebrow}</p>}
          <Heading className="font-heading text-hero-title font-semibold text-text-accent sm:text-section dark:text-text-primary">
            {title}
          </Heading>
        </div>
        {children && <div className="pl-6">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
