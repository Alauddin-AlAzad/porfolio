import { useId, useState } from 'react'
import { toast } from 'sonner'
import { usingFakeApi } from '../data/api'
import ContactDialog from '../components/layout/ContactDialog'
import { useProfile } from '../hooks/useProfile'
import { useSocials } from '../hooks/useSocials'
import Career from '../components/home/Career'
import Skills from '../components/home/Skills'
import FeaturedProjects from '../components/home/FeaturedProjects'
import GithubContributions from '../components/home/GithubContributions'
import Streams from '../components/home/Streams'
import Certifications from '../components/home/Certifications'
import Container from '../components/layout/Container'
import PrefetchLink from '../components/layout/PrefetchLink'
import Button from '../components/ui/Button'
import SocialLink from '../components/ui/SocialLink'
import avatar from '../assets/images/avatar.svg'
import { FUN_SIDE_CTA, FUN_SIDE_PROMPT, SITE_NAME } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'

const AURA_CIRCLES = [
  // Top edge swells
  { className: 'fsw__swell', cx: 40, cy: 88, r: 12, sy: '-7px', dur: '2.5s' },
  { className: 'fsw__swell', cx: 70, cy: 88, r: 13, sy: '-7px', dur: '2.62s' },
  { className: 'fsw__swell', cx: 100, cy: 88, r: 14, sy: '-7px', dur: '2.74s' },
  { className: 'fsw__swell', cx: 130, cy: 88, r: 12, sy: '-7px', dur: '2.86s' },
  { className: 'fsw__swell', cx: 160, cy: 88, r: 13, sy: '-7px', dur: '2.98s' },
  { className: 'fsw__swell', cx: 190, cy: 88, r: 14, sy: '-7px', dur: '3.1s' },
  { className: 'fsw__swell', cx: 220, cy: 88, r: 12, sy: '-7px', dur: '3.22s' },
  // Bottom edge swells
  { className: 'fsw__swell', cx: 40, cy: 119, r: 11, sy: '5px', dur: '2.5s' },
  { className: 'fsw__swell', cx: 70, cy: 119, r: 12, sy: '5px', dur: '2.62s' },
  { className: 'fsw__swell', cx: 100, cy: 119, r: 10, sy: '5px', dur: '2.74s' },
  { className: 'fsw__swell', cx: 130, cy: 119, r: 11, sy: '5px', dur: '2.86s' },
  { className: 'fsw__swell', cx: 160, cy: 119, r: 12, sy: '5px', dur: '2.98s' },
  { className: 'fsw__swell', cx: 190, cy: 119, r: 10, sy: '5px', dur: '3.1s' },
  { className: 'fsw__swell', cx: 220, cy: 119, r: 11, sy: '5px', dur: '3.22s' },
  // Side & corner swells
  { className: 'fsw__swell', cx: 26, cy: 94, r: 9, sx: '-5px', dur: '2.6s' },
  { className: 'fsw__swell', cx: 26, cy: 114, r: 9, sx: '-5px', dur: '2.9s' },
  { className: 'fsw__swell', cx: 234, cy: 94, r: 9, sx: '5px', dur: '2.6s' },
  { className: 'fsw__swell', cx: 234, cy: 114, r: 9, sx: '5px', dur: '2.9s' },
  { className: 'fsw__swell', cx: 28, cy: 90, r: 10, sx: '-4px', sy: '-5px', dur: '2.7s' },
  { className: 'fsw__swell', cx: 232, cy: 90, r: 10, sx: '4px', sy: '-5px', dur: '2.8s' },
  { className: 'fsw__swell', cx: 28, cy: 117, r: 9, sx: '-3px', sy: '4px', dur: '3.0s' },
  { className: 'fsw__swell', cx: 232, cy: 117, r: 9, sx: '3px', sy: '4px', dur: '3.1s' },
  // Top bobs
  { className: 'fsw__bob', cx: 55, cy: 86, r: 8, sy: '-11px', dur: '2.2s' },
  { className: 'fsw__bob', cx: 85, cy: 86, r: 9, sy: '-11px', dur: '2.4s' },
  { className: 'fsw__bob', cx: 115, cy: 86, r: 8, sy: '-11px', dur: '2.6s' },
  { className: 'fsw__bob', cx: 145, cy: 86, r: 9, sy: '-11px', dur: '2.3s' },
  { className: 'fsw__bob', cx: 175, cy: 86, r: 8, sy: '-11px', dur: '2.5s' },
  { className: 'fsw__bob', cx: 205, cy: 86, r: 9, sy: '-11px', dur: '2.7s' },
  // Bottom bobs
  { className: 'fsw__bob', cx: 55, cy: 121, r: 8, sy: '8px', dur: '2.3s' },
  { className: 'fsw__bob', cx: 85, cy: 121, r: 7, sy: '8px', dur: '2.5s' },
  { className: 'fsw__bob', cx: 115, cy: 121, r: 8, sy: '8px', dur: '2.2s' },
  { className: 'fsw__bob', cx: 145, cy: 121, r: 7, sy: '8px', dur: '2.6s' },
  { className: 'fsw__bob', cx: 175, cy: 121, r: 8, sy: '8px', dur: '2.4s' },
  { className: 'fsw__bob', cx: 205, cy: 121, r: 7, sy: '8px', dur: '2.7s' },
  // Side bobs
  { className: 'fsw__bob', cx: 24, cy: 104, r: 7, sx: '-7px', dur: '2.4s' },
  { className: 'fsw__bob', cx: 236, cy: 104, r: 7, sx: '7px', dur: '2.4s' },
  // Hover bubbles
  { className: 'fsw__bubble fsw__hov', cx: 62, cy: 84, r: 5, bx: '-4px', by: '-18px', dur: '2.4s' },
  { className: 'fsw__bubble fsw__hov', cx: 112, cy: 84, r: 6, bx: '3px', by: '-22px', dur: '2.8s' },
  { className: 'fsw__bubble fsw__hov', cx: 152, cy: 84, r: 5, bx: '-3px', by: '-16px', dur: '2.5s' },
  { className: 'fsw__bubble fsw__hov', cx: 200, cy: 84, r: 6, bx: '5px', by: '-20px', dur: '2.9s' },
  { className: 'fsw__bubble fsw__hov', cx: 66, cy: 124, r: 5, bx: '4px', by: '18px', dur: '2.6s' },
  { className: 'fsw__bubble fsw__hov', cx: 118, cy: 124, r: 6, bx: '-3px', by: '21px', dur: '3.0s' },
  { className: 'fsw__bubble fsw__hov', cx: 158, cy: 124, r: 5, bx: '3px', by: '17px', dur: '2.5s' },
  { className: 'fsw__bubble fsw__hov', cx: 204, cy: 124, r: 6, bx: '-4px', by: '20px', dur: '2.8s' },
  { className: 'fsw__bubble fsw__hov', cx: 22, cy: 96, r: 5, bx: '-17px', by: '-3px', dur: '2.4s' },
  { className: 'fsw__bubble fsw__hov', cx: 22, cy: 112, r: 5, bx: '-16px', by: '4px', dur: '2.7s' },
  { className: 'fsw__bubble fsw__hov', cx: 238, cy: 96, r: 5, bx: '17px', by: '-3px', dur: '2.4s' },
  { className: 'fsw__bubble fsw__hov', cx: 238, cy: 112, r: 5, bx: '16px', by: '4px', dur: '2.7s' },
]

function FunSideAura() {
  const id = useId()
  const filterId = `fsw-goo-${id}`
  const gradId = `fsw-grad-${id}`

  return (
    <svg className="fsw" width="260" height="150" viewBox="0 0 260 150" aria-hidden="true">
      <defs>
        <filter
          id={filterId}
          filterUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="260"
          height="150"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8"
          />
        </filter>
        <linearGradient id={gradId} x1="0" y1="14" x2="0" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-water-hi)" />
          <stop offset="100%" stopColor="var(--color-water-lo)" />
        </linearGradient>
      </defs>
      <g filter={`url(#${filterId})`} fill={`url(#${gradId})`}>
        {AURA_CIRCLES.map((c, index) => (
          <circle
            key={index}
            className={c.className}
            cx={c.cx}
            cy={c.cy}
            r={c.r}
            style={{
              '--sx': c.sx,
              '--sy': c.sy,
              '--bx': c.bx,
              '--by': c.by,
              '--dur': c.dur,
            }}
          />
        ))}
      </g>
    </svg>
  )
}

export default function Home() {
  usePageMeta()
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()
  const [contactOpen, setContactOpen] = useState(false)
  const email = profile?.email || ''
  const mailto = email ? `mailto:${email}` : undefined
  // Hire opens the contact form (mail app without the server); Email Me opens the mail app and copies the address.
  const openContact = () => setContactOpen(true)
  const copyEmail = () => {
    navigator.clipboard?.writeText(email).then(
      () => toast(`Email copied: ${email}`),
      () => {},
    )
  }

  return (
    <Container as="div" className="pb-16">
      <section className="w-full">
        <div className="relative flex h-60 items-center justify-center overflow-hidden border-x border-transparent [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,transparent,var(--color-banner-radial-dark))_1]">
          <div className="pointer-events-none absolute inset-0 bg-hero-banner opacity-75 dark:opacity-100" aria-hidden="true" />
          <img
            src={avatar}
            alt={`Illustration of ${SITE_NAME} at a desk`}
            width="121"
            height="144"
            className="relative z-10 h-28 w-auto mask-[linear-gradient(to_bottom,black,transparent)] sm:h-36"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-hero-lines" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-start border-x border-transparent px-3 pt-6 [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,var(--color-banner-radial-dark),transparent)_1]">
          <div className="overflow-hidden">
            <h1 className="move-up-ani font-heading text-[1.875rem] leading-9 font-bold text-text-strong sm:text-display">
              {SITE_NAME}
            </h1>
          </div>
          <div className="overflow-hidden">
            <p className="move-up-ani move-up-ani-delay-1 pt-2 font-heading text-body-lg font-normal text-text-muted sm:text-hero-title dark:text-text-subtle">
              {profile?.headline?.join(' • ')}
            </p>
          </div>
          <div className="move-up-ani move-up-ani-delay-2 mt-5 flex min-h-7 flex-wrap items-center gap-2">
            {profile?.availableForHire &&
              (usingFakeApi ? (
                <Button href={mailto} disabled={!mailto}>Available for Hire</Button>
              ) : (
                <Button onClick={openContact}>Available for Hire</Button>
              ))}
            {profile?.availableForHire && (
              <span className="font-heading text-body-lg leading-7 font-thin text-text-subtle">or</span>
            )}
            {mailto ? (
              <Button href={mailto} onClick={copyEmail}>Email Me</Button>
            ) : (
              <Button onClick={openContact} disabled={usingFakeApi}>Email Me</Button>
            )}
          </div>
          <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />

          {/* Phones: a compact button without the water aura */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 sm:hidden">
            <p className="font-heading text-body leading-6 font-thin tracking-wide text-text-subtle dark:text-text-secondary/70">
              {profile?.funSidePrompt || FUN_SIDE_PROMPT}
            </p>
            <PrefetchLink to="/interesting" className="fsb fsb--sm shrink-0">
              <span>{profile?.funSideCta || FUN_SIDE_CTA}</span>
            </PrefetchLink>
          </div>

          <div className="mt-6 hidden min-h-14 flex-wrap items-center gap-5 sm:flex sm:gap-10">
            <p className="font-heading text-hero-title leading-7 font-thin tracking-wider text-text-subtle dark:text-text-secondary/70">
              {profile?.funSidePrompt || FUN_SIDE_PROMPT}
            </p>
            <span className="fsb-wrap my-2 sm:mr-2">
              <FunSideAura />
              <PrefetchLink to="/interesting" className="fsb">
                <span>{profile?.funSideCta || FUN_SIDE_CTA}</span>
              </PrefetchLink>
            </span>
          </div>

          {socials.length > 0 && (
            <div className="mt-5 mb-2 flex w-full flex-wrap items-center justify-center gap-6 border-y border-transparent py-3 [border-image:linear-gradient(to_right,transparent,var(--color-border-default),var(--color-border-default),transparent)_1] sm:mt-7 sm:flex-nowrap sm:gap-8 dark:[border-image:linear-gradient(to_right,transparent,var(--color-banner-radial-dark),var(--color-banner-radial-dark),transparent)_1]">
              {socials.map((social) => (
                <SocialLink key={social.id} {...social} labelClassName="hidden sm:inline" />
              ))}
            </div>
          )}
        </div>
      </section>

      <Career />

      <Skills />

      <FeaturedProjects />

      <GithubContributions />

      <Streams />

      <Certifications />
    </Container>
  )
}
