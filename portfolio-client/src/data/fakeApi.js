import data from './fakeData.json'

// Simulated network latency so loading states are visible during development.
const DELAY_MS = 300
const respond = (value) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), DELAY_MS))

export const fakeApi = {
  getProfile: () => respond(data.profile),
  getSocials: () => respond(data.socials),
  getCareer: () => respond(data.career),
  getSkills: () => respond(data.skills),
  getProjects: () => respond(data.projects),
  getProjectBySlug: (slug) => respond(data.projects.find((p) => p.slug === slug) ?? null),
  getBlogs: () => respond(data.blogs),
  getBlogBySlug: (slug) => respond(data.blogs.find((b) => b.slug === slug) ?? null),
  getCertifications: () => respond(data.certifications),
  getStreams: () => respond(data.streams),
  getContributions: () => respond(data.contributions),
}
