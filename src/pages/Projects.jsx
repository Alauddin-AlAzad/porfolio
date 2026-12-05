import { useProjects } from '../hooks/useProjects'
import Container from '../components/layout/Container'
import SectionHeader from '../components/ui/SectionHeader'
import Tag from '../components/ui/Tag'

export default function Projects() {
  const { data: projects = [], isLoading } = useProjects()

  return (
    <Container as="section" className="px-4 pb-16 pt-8 sm:px-6">
      <SectionHeader eyebrow="Selected Work" title="Projects" />
      {isLoading ? (
        <p className="mt-6 font-body text-body text-text-muted" role="status">Loading projects</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <article key={project.id} className="rounded-lg border border-border-default p-5">
              <h2 className="font-heading text-card text-text-heading">{project.title}</h2>
              {project.description && <p className="mt-2 font-body text-body text-text-body">{project.description}</p>}
              <div className="mt-4 flex flex-wrap gap-2">{project.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div>
            </article>
          ))}
        </div>
      )}
    </Container>
  )
}
