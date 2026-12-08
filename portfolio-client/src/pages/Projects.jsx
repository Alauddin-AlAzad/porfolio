import { useProjects } from '../hooks/useProjects'
import Container from '../components/layout/Container'
import SectionHeader from '../components/ui/SectionHeader'
import Tag from '../components/ui/Tag'
import { GithubIcon, WebsiteIcon } from '../components/ui/icons'

export default function Projects() {
  const { data: projects = [], isLoading } = useProjects()

  return (
    <Container as="section" className="px-4 pb-16 pt-8 sm:px-6">
      <SectionHeader eyebrow="Selected Work" title="Projects" />
      {isLoading ? (
        <p className="mt-6 font-body text-body text-text-muted" role="status">
          Loading projects
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-xl border border-border-default bg-bg-page p-5 transition-colors hover:border-border-strong"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-label text-text-eyebrow">{project.number}</span>
                  <div className="flex items-center gap-2">
                    {project.status && <Tag>{project.status}</Tag>}
                    {project.links?.live && (
                      <a
                        href={project.links.live}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${project.title} website`}
                        className="text-text-muted transition-colors hover:text-text-strong"
                      >
                        <WebsiteIcon className="size-4" />
                      </a>
                    )}
                    {project.links?.source && (
                      <a
                        href={project.links.source}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${project.title} source code`}
                        className="text-text-muted transition-colors hover:text-text-strong"
                      >
                        <GithubIcon className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
                <h2 className="mt-2 font-heading text-card font-bold text-text-strong">
                  {project.title}
                </h2>
                {project.description && (
                  <p className="mt-2 font-body text-body text-text-body">{project.description}</p>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(project.tags ?? []).map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </Container>
  )
}
