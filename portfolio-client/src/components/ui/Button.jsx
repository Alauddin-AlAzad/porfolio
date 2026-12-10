import { cn } from '../../lib/cn'
import { HireIcon, EmailIcon } from './icons'

/**
 * Figma "Button/Small": the raised key-style button ("Available for Hire", "Email Me", "Let's Talk").
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function Button({ icon: Icon, children, href, className, type = 'button', ...props }) {
  const resolvedIcon = Icon ?? (children === 'Available for Hire' ? HireIcon : children === 'Email Me' ? EmailIcon : null)
  const IconComponent = resolvedIcon
  const classes = cn(
    'inline-flex h-7 items-center justify-center gap-0 rounded-[7px] border border-button-border bg-bg-muted',
    'px-3.5 py-1 shadow-[0_1px_2px_0_var(--color-button-shadow)] hover:border-border-strong',
    'font-heading text-tag font-medium text-text-heading sm:text-label',
    'transition-[transform,box-shadow,border-color] duration-100 active:translate-y-px active:shadow-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
    'disabled:pointer-events-none disabled:opacity-50',
    className,
  )
  const content = (
    <>
      {IconComponent && <IconComponent className="mr-2 size-4 shrink-0 text-text-strong" />}
      {children}
    </>
  )
  if (href) {
    return (
      <a href={href} className={classes} {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})} {...props}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  )
}
