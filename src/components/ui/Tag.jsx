import { cn } from '../../lib/cn'

/** Technology tag ("NextJS", "TypeScript", ...). */
export default function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[4px] border border-border-strong bg-bg-muted px-1',
        'font-sans text-tag font-semibold text-text-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
