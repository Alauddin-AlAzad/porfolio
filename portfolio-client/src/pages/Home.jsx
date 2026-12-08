import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useProfile } from '../hooks/useProfile'
import { useSocials } from '../hooks/useSocials'
import Career from '../components/home/Career'
import Skills from '../components/home/Skills'
import FeaturedProjects from '../components/home/FeaturedProjects'
import GithubContributions from '../components/home/GithubContributions'
import Streams from '../components/home/Streams'
import Certifications from '../components/home/Certifications'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import SocialLink from '../components/ui/SocialLink'
import avatar from '../assets/images/avatar.svg'

const AURA_CIRCLES = [
  { className: 'fsw__swell', cx: 64, cy: 102, r: 22, sx: '-4px', sy: '-4px', dur: '2.6s' },
  { className: 'fsw__swell', cx: 130, cy: 98, r: 24, sx: '0px', sy: '-5px', dur: '3.1s' },
  { className: 'fsw__swell', cx: 196, cy: 102, r: 22, sx: '4px', sy: '-4px', dur: '2.8s' },
  { className: 'fsw__bob', cx: 96, cy: 112, r: 18, sx: '-3px', sy: '3px', dur: '2.4s' },
  { className: 'fsw__bob', cx: 164, cy: 112, r: 18, sx: '3px', sy: '3px', dur: '2.5s' },
  { className: 'fsw__bubble fsw__hov', cx: 52, cy: 88, r: 6, bx: '-8px', by: '-14px', dur: '2.2s' },
  { className: 'fsw__bubble fsw__hov', cx: 208, cy: 88, r: 6, bx: '8px', by: '-14px', dur: '2.4s' },
]

function FunSideAura() {
  const id = useId()
  const filterId = `fsw-goo-${id}`
  const gradId = `fsw-grad-${id}`

  return (
    <svg className="fsw" width="260" height="150" viewBox="0 0 260 150" aria-hidden="true">
      <defs>
        <filter id={filterId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8"
          />
        </filter>
        <linearGradient id={gradId} x1="0" y1="14" x2="0" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-water-hi)" />
          <stop offset="100%" stopColor="var(--color-water-lo)" />
        </linearGradient>
      </defs>
      <g filter={`url(#${filterId})`} fill={`url(#${gradId})`}>
        <rect x="44" y="84" width="172" height="36" rx="14" />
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
  const { data: profile } = useProfile()
  const { data: socials = [] } = useSocials()

  return (
    <Container as="div" className="space-y-12 px-4 pb-16 sm:px-6">
      <section className="mx-auto w-full max-w-5xl">
        <div className="relative flex h-60 items-center justify-center border-x border-transparent bg-hero-banner opacity-50 [border-image:linear-gradient(to_bottom,transparent,var(--color-border-default))_1] dark:[border-image:linear-gradient(to_bottom,transparent,var(--color-banner-radial-dark))_1]">
          <img
            src={avatar}
            alt="Desk avatar illustration"
            width="121"
            height="144"
            className="h-28 w-auto mask-[linear-gradient(to_bottom,black,transparent)] sm:h-36"
          />
          <div className="absolute inset-x-0 bottom-0 h-px bg-hero-lines" aria-hidden="true" />
        </div>
        <div className="flex min-h-[314px] flex-col items-start border-x border-transparent px-3 pt-6 [border-image:linear-gradient(to_bottom,var(--color-border-default),transparent)_1] dark:[border-image:linear-gradient(to_bottom,var(--color-banner-radial-dark),transparent)_1]">
          <h1 className="font-heading text-[1.875rem] leading-9 font-bold text-text-strong sm:text-display">
            {profile?.name}
          </h1>
          <p className="pt-2 font-heading text-body-lg font-normal text-text-muted sm:text-hero-title dark:text-text-subtle">
            {profile?.headline?.join(' • ')}
          </p>
          <div className="mt-5 flex min-h-7 flex-wrap items-center gap-2">
            {profile?.availableForHire && <Button>Available for Hire</Button>}
            {profile?.availableForHire && (
              <span className="font-heading text-body-lg leading-7 font-thin text-text-subtle">or</span>
            )}
            <Button href={profile?.email ? `mailto:${profile.email}` : undefined}>Email Me</Button>
          </div>
          {profile?.funSidePrompt && (
            <div className="mt-6 hidden min-h-14 flex-wrap items-center gap-5 sm:flex sm:gap-[57.42px]">
              <p className="font-heading text-hero-title leading-7 font-thin tracking-[1px] text-text-subtle dark:text-text-secondary/70">
                {profile.funSidePrompt}
              </p>
              <div className="fsb-wrap">
                <FunSideAura />
                <Link
                  to="/interesting"
                  className="relative z-10 inline-flex h-10 w-[200px] items-center justify-center rounded-[10.4px] border-2 border-brand-fun bg-bg-button-fixed px-[16.8px] py-[8.4px] font-heading text-fun-side font-medium leading-6 tracking-[1px] text-text-button-fixed shadow-[0_3px_0_0_var(--color-brand-fun),0_12px_18px_-8px_var(--color-brand-fun-shadow-soft)] transition-transform active:translate-y-px"
                >
                  {profile.funSideCta}
                </Link>
              </div>
            </div>
          )}
          {socials.length > 0 && (
            <div className="mt-6 flex min-h-[78px] w-full flex-wrap items-center justify-center gap-x-8 gap-y-2 border-y border-border-default py-3 sm:mt-0 sm:h-[78px] sm:flex-nowrap">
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
