import { cn } from '../../lib/cn'

/**
 * Figma "Button/Outline" ("Show All Projects", "View full channel", "+ 5 More").
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function OutlineButton({ children, href, className, type = 'button', ...props }) {
  const classes = cn(
    'inline-flex h-10 w-40 items-center justify-center rounded-md px-4',
    'border border-border-default bg-bg-muted/30 shadow-[0_1px_2px_0_rgb(0_0_0/0.05)] dark:border-text-subtle/40',
    'font-sans text-label font-bold text-text-body',
    'transition-colors hover:bg-bg-muted/50',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
    'disabled:pointer-events-none disabled:opacity-50',
    className,
  )
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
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
