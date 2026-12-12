import { Link } from 'react-router-dom'
import Container from '../components/layout/Container'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true })
  return (
    <Container as="section" className="px-4 py-16 text-center">
      <h1 className="font-heading text-section text-text-heading">Page not found</h1>
      <Link to="/" className="mt-4 inline-block font-body text-body text-text-accent underline">Return home</Link>
    </Container>
  )
}
