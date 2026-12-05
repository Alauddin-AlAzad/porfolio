import { useProfile } from '../hooks/useProfile'
import { useCareer } from '../hooks/useCareer'
import { useSkills } from '../hooks/useSkills'
import { useProjects } from '../hooks/useProjects'
import { useBlogs } from '../hooks/useBlogs'
import { useCertifications } from '../hooks/useCertifications'
import { useStreams } from '../hooks/useStreams'
import { useContributions } from '../hooks/useContributions'
import Container from '../components/layout/Container'
import SectionHeader from '../components/ui/SectionHeader'
import Button from '../components/ui/Button'
import OutlineButton from '../components/ui/OutlineButton'
import Tag from '../components/ui/Tag'
import { Link } from 'react-router-dom'
import SocialLink from '../components/ui/SocialLink'
import { useSocials } from '../hooks/useSocials'
import avatar from '../assets/images/avatar.svg'

export default function Home() {
  const { data: profile } = useProfile()
  const { data: career = [] } = useCareer()
  const { data: skills = [] } = useSkills()
  const { data: projects = [] } = useProjects()
  const { data: blogs = [] } = useBlogs()
  const { data: certifications = [] } = useCertifications()
  const { data: streams } = useStreams()
  const { data: contributions } = useContributions()
  const { data: socials = [] } = useSocials()
  const featuredProjects = projects.filter((project) => project.featured)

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
          <h1 className="font-heading text-display leading-10 font-bold text-text-strong">{profile?.name}</h1>
          <p className="pt-2 font-heading text-hero-title leading-7 font-normal text-text-muted">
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
            <div className="mt-6 flex min-h-14 flex-wrap items-center gap-5 sm:gap-[57.42px]">
              <p className="font-heading text-hero-title leading-7 font-thin tracking-[1px] text-text-subtle">
                {profile.funSidePrompt}
              </p>
              <Button
                href="/interesting"
                className="h-10 w-[200px] rounded-[10.4px] border-2 border-brand-fun bg-bg-button-fixed px-[16.8px] py-[8.4px] text-fun-side leading-6 tracking-[1px] text-text-button-fixed shadow-[0_3px_0_0_var(--color-brand-fun),0_12px_18px_-8px_var(--color-brand-fun-shadow-soft)] transition-none"
              >
                {profile.funSideCta}
              </Button>
            </div>
          )}
          {socials.length > 0 && (
            <div className="mt-0 flex min-h-[78px] w-full flex-wrap items-center justify-center gap-x-8 gap-y-2 border-y border-border-default py-3 sm:h-[78px] sm:flex-nowrap">
              {socials.map((social) => (
                <SocialLink key={social.id} {...social} />
              ))}
            </div>
          )}
        </div>
      </section>

      {career.length > 0 && <section>
        <SectionHeader eyebrow="So Far" title="Career" />
        <ul className="mt-5 divide-y divide-border-default border-y border-border-default">
          {career.map((item) => (
            <li key={item.id} className="flex flex-wrap justify-between gap-2 py-4">
              <div>
                <h3 className="font-heading text-card text-text-heading">{item.organization}</h3>
                {item.role && <p className="font-body text-body text-text-body">{item.role}</p>}
              </div>
              <p className="font-body text-body text-text-muted">{[item.start, item.end, item.location].filter(Boolean).join(' · ')}</p>
            </li>
          ))}
        </ul>
      </section>}

      {skills.length > 0 && <section>
        <SectionHeader eyebrow="Core" title="Skills" />
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.category}>
              <h3 className="mb-3 font-heading text-card text-text-heading">{group.category}</h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((skill) => <Tag key={skill}>{skill}</Tag>)}
              </div>
            </div>
          ))}
        </div>
      </section>}

      {featuredProjects.length > 0 && <section>
        <SectionHeader eyebrow="Selected Work" title="Projects" action={<Link to="/projects"><OutlineButton>Show All Projects</OutlineButton></Link>} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {featuredProjects.map((project) => (
            <article key={project.id} className="rounded-lg border border-border-default p-5">
              <h3 className="font-heading text-card text-text-heading">{project.title}</h3>
              {project.description && <p className="mt-2 font-body text-body text-text-body">{project.description}</p>}
              <div className="mt-4 flex flex-wrap gap-2">{project.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>
            </article>
          ))}
        </div>
      </section>}

      {blogs.length > 0 && <section>
        <SectionHeader eyebrow="Writing" title="Blogs" action={<Link to="/blogs"><OutlineButton>View All Blogs</OutlineButton></Link>} />
        <ul className="mt-5 divide-y divide-border-default border-y border-border-default">
          {blogs.slice(0, 3).map((blog) => (
            <li key={blog.id} className="py-4">
              <h3 className="font-heading text-card text-text-heading">{blog.title}</h3>
              {blog.subtitle && <p className="mt-1 font-body text-body text-text-body">{blog.subtitle}</p>}
            </li>
          ))}
        </ul>
      </section>}

      {certifications.length > 0 && <section>
        <SectionHeader eyebrow="Learning" title="Certifications" />
        <ul className="mt-5 divide-y divide-border-default border-y border-border-default">
          {certifications.map((certification) => (
            <li key={certification.id} className="flex flex-wrap justify-between gap-2 py-4">
              <p className="font-heading text-body-lg text-text-heading">{certification.title}</p>
              <p className="font-body text-body text-text-muted">{certification.issuer}</p>
            </li>
          ))}
        </ul>
      </section>}

      {streams?.videos?.length > 0 && (
        <section>
          <SectionHeader eyebrow="Videos" title="Streams" />
          <ul className="mt-5 divide-y divide-border-default border-y border-border-default">
            {streams.videos.map((video) => (
              <li key={video.id} className="flex flex-wrap justify-between gap-2 py-4">
                <p className="font-heading text-card text-text-heading">{video.title}</p>
                <p className="font-mono text-label text-text-muted">{video.duration}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {contributions?.weeks?.length > 0 && (
        <section>
          <SectionHeader eyebrow="Open Source" title="GitHub Contributions" />
          <p className="mt-4 font-body text-body text-text-body">{contributions.total}</p>
        </section>
      )}
    </Container>
  )
}
