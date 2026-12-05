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

export default function Home() {
  const { data: profile } = useProfile()
  const { data: career = [] } = useCareer()
  const { data: skills = [] } = useSkills()
  const { data: projects = [] } = useProjects()
  const { data: blogs = [] } = useBlogs()
  const { data: certifications = [] } = useCertifications()
  const { data: streams } = useStreams()
  const { data: contributions } = useContributions()
  const featuredProjects = projects.filter((project) => project.featured)

  return (
    <Container as="div" className="space-y-12 px-4 pb-16 sm:px-6">
      <section className="flex flex-col items-center pt-12 text-center sm:pt-16">
        {profile?.avatar && <img src={profile.avatar} alt="" className="mb-6 size-28 rounded-full object-cover" />}
        <h1 className="font-heading text-display text-text-heading">{profile?.name}</h1>
        <p className="mt-2 font-body text-body-lg text-text-body">{profile?.headline?.join(' • ')}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {profile?.availableForHire && <Button>{profile.availableForHire ? 'Available for Hire' : ''}</Button>}
          {profile?.email && <Button href={`mailto:${profile.email}`}>Email Me</Button>}
        </div>
        {profile?.funSidePrompt && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <p className="font-body text-body-lg text-text-body">{profile.funSidePrompt}</p>
            <Button href="/interesting">{profile.funSideCta}</Button>
          </div>
        )}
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
