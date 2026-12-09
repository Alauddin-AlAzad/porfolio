import { cn } from '../../lib/cn'
import { socialIcons } from './socialIcons'

/**
 * Figma "Social Link": 24px icon + label (hero row). With `iconOnly` it renders just the icon
 * (footer). Use `iconClassName` to resize the icon (the footer uses 16px on mobile).
 */
export default function SocialLink({ id, label, url, iconOnly = false, className, iconClassName, labelClassName }) {
  const Icon = socialIcons[id]
  const external = url && /^https?:/.test(url)
  return (
    <a
      href={url || undefined}
      aria-disabled={!url || undefined}
      aria-label={iconOnly ? label : undefined}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cn(
        'group inline-flex items-center gap-1 rounded-[4px]',
        !url && 'pointer-events-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
        className,
      )}
    >
      {Icon && (
        <Icon className={cn('size-6 shrink-0 text-text-muted transition-colors group-hover:text-text-strong dark:text-text-subtle', iconClassName)} />
      )}
      {!iconOnly && (
        <span className={cn('font-heading text-body-lg font-medium text-text-muted transition-colors group-hover:text-text-strong dark:text-text-subtle', labelClassName)}>
          {label}
        </span>
      )}
    </a>
  )
}
