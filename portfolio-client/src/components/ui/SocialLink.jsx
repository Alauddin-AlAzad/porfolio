import { cn } from '../../lib/cn'
import { socialIcons } from './socialIcons'

/**
 * Figma "Social Link": 24px icon + label (hero row). With `iconOnly` it renders just the icon
 * (footer). Use `iconClassName` to resize the icon (the footer uses 16px on mobile).
 */
/** The handle to show on hover: the one set in admin, else the last part of the link (e.g. github.com/name -> @name). */
function handleFrom(handle, url) {
  if (handle?.trim()) return handle.trim()
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    const last = parts.at(-1)
    return last ? (last.startsWith('@') ? last : `@${last}`) : null
  } catch {
    return null
  }
}

export default function SocialLink({ id, label, url, handle, iconOnly = false, className, iconClassName, labelClassName }) {
  const Icon = socialIcons[id]
  const external = url && /^https?:/.test(url)
  const hoverText = url ? handleFrom(handle, url) : null
  return (
    <a
      href={url || undefined}
      aria-disabled={!url || undefined}
      aria-label={iconOnly ? label : undefined}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn(
        'group relative inline-flex items-center gap-1 rounded-[4px]',
        !url && 'pointer-events-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
        className,
      )}
    >
      {Icon && (
        <Icon className={cn('size-6 shrink-0 text-text-muted transition-colors group-hover:text-text-strong dark:text-text-subtle', iconClassName)} />
      )}
      {hoverText && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-bg-inverse px-2 py-1 font-body text-label whitespace-nowrap text-text-on-inverse opacity-0 shadow-md transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-banner-radial-dark dark:text-text-subtle"
        >
          {hoverText}
        </span>
      )}
      {!iconOnly && (
        <span className={cn('font-heading text-body-lg font-medium text-text-muted transition-colors group-hover:text-text-strong dark:text-text-subtle', labelClassName)}>
          {label}
        </span>
      )}
    </a>
  )
}
