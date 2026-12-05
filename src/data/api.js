import { API_URL, apiClient } from '../lib/apiClient'
import { fakeApi } from './fakeApi'

// With VITE_API_URL set, data comes from portfolio-server; otherwise from fakeData.json.
export const usingFakeApi = !API_URL

const realApi = {
  getProfile: () => apiClient.get('/profile'),
  getSocials: () => apiClient.get('/socials'),
  getCareer: () => apiClient.get('/career'),
  getSkills: () => apiClient.get('/skills'),
  getProjects: () => apiClient.get('/projects'),
  getProjectBySlug: (slug) => apiClient.get(`/projects/${encodeURIComponent(slug)}`),
  getBlogs: () => apiClient.get('/blogs'),
  getBlogBySlug: (slug) => apiClient.get(`/blogs/${encodeURIComponent(slug)}`),
  getCertifications: () => apiClient.get('/certifications'),
  getStreams: () => apiClient.get('/streams'),
  getContributions: () => apiClient.get('/github/contributions'),
}

export const api = usingFakeApi ? fakeApi : realApi
