import { cn } from '../../lib/cn'

/* Centred 1024px content column used by the header, page sections and footer. */
export default function Container({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('mx-auto w-full max-w-5xl', className)} {...props}>
      {children}
    </Tag>
  )
}
