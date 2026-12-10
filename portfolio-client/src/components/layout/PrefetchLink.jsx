import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { preloadRoute } from '../../lib/preload'

/** A router Link that starts loading the page and its data on hover or focus. */
export default function PrefetchLink({ to, onMouseEnter, onFocus, ...props }) {
  const queryClient = useQueryClient()
  const preload = () => preloadRoute(queryClient, typeof to === 'string' ? to : to?.pathname)
  return (
    <Link
      to={to}
      onMouseEnter={(e) => {
        preload()
        onMouseEnter?.(e)
      }}
      onFocus={(e) => {
        preload()
        onFocus?.(e)
      }}
      {...props}
    />
  )
}
