import { cn } from '../../lib/cn'

/**
 * Figma "Button/Outline" ("Show All Projects", "View full channel", "+ 5 More").
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function OutlineButton({ children, href, className, type = 'button', ...props }) {
  const classes = cn(
    'inline-flex h-10 w-40 items-center justify-center rounded-md px-4',
    'border border-outline-btn-border bg-outline-btn-bg shadow-sm transition-[border-color,background-color] duration-300',
    'font-sans text-label font-bold text-text-body dark:text-text-body',
    'hover:border-border-strong hover:bg-bg-muted/70 dark:hover:border-text-subtle/50 dark:hover:bg-bg-muted',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
    'disabled:pointer-events-none disabled:opacity-50',
    className,
  )
  if (href) {
    return (
      <a href={href} className={classes} {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
