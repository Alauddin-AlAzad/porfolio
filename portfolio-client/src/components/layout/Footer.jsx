import { useState } from 'react'
import { usingFakeApi } from '../../data/api'
import { useProfile } from '../../hooks/useProfile'
import { useSocials } from '../../hooks/useSocials'
import Button from '../ui/Button'
import SocialLink from '../ui/SocialLink'
import Container from './Container'
import ContactDialog from './ContactDialog'
import illustration from '../../assets/images/footer-illustration.png'

// Keep footer links in the order used by the Figma social row.
const FOOTER_SOCIALS = ['linkedin', 'twitter', 'github', 'youtube', 'peerlist']

export default function Footer() {
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()
  const footerSocials = socials.filter((s) => FOOTER_SOCIALS.includes(s.id))
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <Container as="footer" className="mt-5 px-4 md:px-0">
      <div className="px-3">
        {/* Socials block */}
      <div className="pt-10">
        <div className="flex items-center justify-center gap-6 pb-5 sm:justify-start sm:gap-8">
          <div className="flex shrink-0">
            <img
              src={illustration}
              alt=""
              className="h-20 w-[67px] object-cover md:h-40 md:w-36 dark:[filter:grayscale(1)_invert(1)_sepia(1)_hue-rotate(230deg)_saturate(2.8)_brightness(0.78)_opacity(0.9)]"
            />
          </div>
          <div className="flex flex-col border-l border-transparent pl-6 sm:pl-8 [border-image:linear-gradient(to_bottom,transparent,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,transparent,var(--color-banner-radial-dark),transparent)_1]">
            <p className="font-body text-body font-thin text-text-secondary md:text-card">Socials</p>
            <div className="flex items-center gap-2 pt-1 md:gap-4 md:pt-3">
              {footerSocials.map((s) => (
                <SocialLink key={s.id} id={s.id} label={s.label} url={s.url} iconOnly iconClassName="size-4 md:size-6" />
              ))}
            </div>
            {profile && (
              <p className="hidden pt-5 font-heading text-body font-thin text-text-muted md:block dark:text-text-body">
                {profile.headline.join(' • ')}
              </p>
            )}
            <div className="pt-3 md:pt-5">
              {usingFakeApi && profile?.email ? (
                <Button href={`mailto:${profile.email}`}>Let&apos;s Talk</Button>
              ) : (
                <Button onClick={() => setContactOpen(true)}>Let&apos;s Talk</Button>
              )}
              <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
            </div>
          </div>
        </div>
      </div>

      {/* Outlined name + copyright */}
      <div className="bg-[linear-gradient(to_bottom,transparent,transparent,var(--color-footer-glow))] pb-4">
        <div className="flex justify-center px-4 py-10">
          {(profile?.firstName || profile?.name) && (
            <p className="max-w-full truncate font-heading text-[56px] font-bold leading-none tracking-tight text-transparent [-webkit-text-stroke:1.5px_var(--color-border-default)] sm:text-[84px] md:text-[150px] dark:[-webkit-text-stroke-color:var(--color-footer-name-dark)]">
              {profile.firstName || profile.name}
            </p>
          )}
        </div>
        {profile && (
          <div className="flex flex-wrap justify-between gap-2 px-4 font-body text-body font-medium text-text-subtle dark:text-text-secondary">
            <p>{profile.footer.copyright}</p>
            <p>{profile.footer.tagline}</p>
          </div>
        )}
      </div>
      </div>
    </Container>
  )
}
