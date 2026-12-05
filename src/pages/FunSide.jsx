import { useProfile } from '../hooks/useProfile'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'

export default function FunSide() {
  const { data: profile } = useProfile()

  return (
    <Container as="section" className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <Button href="/">{profile?.name}</Button>
      <h1 className="mt-6 font-heading text-display text-text-heading">{profile?.funSideCta}</h1>
      {profile?.funSideDisclaimer && <p className="mt-4 max-w-xl font-body text-body text-text-body">{profile.funSideDisclaimer}</p>}
    </Container>
  )
}
