import data from './fakeData.json'

const respond = (value) => Promise.resolve(structuredClone(value))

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
  // fakeData holds one rolling year, so there is no year list to pick from.
  getContributions: () => respond(data.contributions),
  sendContact: () => Promise.reject(new Error('The contact form needs the server (set VITE_API_URL).')),
}
