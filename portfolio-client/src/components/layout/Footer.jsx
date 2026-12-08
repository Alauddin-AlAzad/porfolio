import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import Button from '../ui/Button'
import SocialLink from '../ui/SocialLink'
import Container from './Container'
import illustration from '../../assets/images/footer-illustration.png'
import nameOutline from '../../assets/images/footer-name.svg'

// Keep footer links in the order used by the Figma social row.
const FOOTER_SOCIALS = ['linkedin', 'twitter', 'github', 'youtube', 'peerlist']

export default function Footer() {
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()
  const footerSocials = socials.filter((s) => FOOTER_SOCIALS.includes(s.id))

  return (
    <Container as="footer" className="px-4 pt-5 sm:px-6">
      {/* Socials block */}
      <div className="pt-10">
        <div className="flex flex-wrap justify-center gap-8 pb-5 sm:flex-nowrap sm:justify-start">
          <div className="flex shrink-0">
            <img
              src={illustration}
              alt=""
              className="h-20 w-[67px] object-cover mr-2 md:mr-0 md:h-40 md:w-36 dark:invert dark:opacity-80"
            />
          </div>
          <div className="flex flex-col">
            <p className="font-body text-body font-thin text-text-secondary md:text-card">Socials</p>
            <div className="flex items-center gap-2 pt-1 md:gap-4 md:pt-3">
              {footerSocials.map((s) => (
                <SocialLink key={s.id} id={s.id} label={s.label} url={s.url} iconOnly iconClassName="size-4 md:size-6" />
              ))}
            </div>
            {profile && (
              <p className="hidden pt-5 font-heading text-body font-thin text-text-muted md:block dark:text-text-subtle">
                {profile.headline.join(' • ')}
              </p>
            )}
            <div className="pt-3 md:pt-5">
              <Button href={profile?.email ? `mailto:${profile.email}` : undefined}>Let&apos;s Talk</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Outlined name + copyright */}
      <div className="bg-linear-to-b from-transparent from-50% to-bg-muted pb-4">
        <div className="flex justify-center px-4 py-10">
          <img
            src={nameOutline}
            alt={profile?.firstName ?? ''}
            className="block h-auto w-full max-w-[700px]"
          />
        </div>
        {profile && (
          <div className="flex flex-wrap justify-between gap-2 px-4 font-body text-body font-medium text-text-subtle dark:text-text-subtle/40">
            <p>{profile.footer.copyright}</p>
            <p>{profile.footer.tagline}</p>
          </div>
        )}
      </div>
    </Container>
  )
}
