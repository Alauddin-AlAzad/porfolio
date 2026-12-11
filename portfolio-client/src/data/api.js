import { API_URL, apiClient } from '../lib/apiClient'
import { fakeApi } from './fakeApi'

// With VITE_API_URL set, data comes from portfolio-server; otherwise from fakeData.json.
export const usingFakeApi = !API_URL

// The server answers { success, message, data }; callers only need data, and a 404 means "not found".
const body = (request) => request.then((res) => res.data)
const orNull = (request) =>
  body(request).catch((error) => {
    if (error.response?.status === 404) return null
    throw error
  })

const realApi = {
  getProfile: () => body(apiClient.get('/profile')),
  getSocials: () => body(apiClient.get('/socials')),
  getCareer: () => body(apiClient.get('/career')),
  getSkills: () => body(apiClient.get('/skills')),
  getProjects: () => body(apiClient.get('/projects')),
  getProjectBySlug: (slug) => orNull(apiClient.get(`/projects/${encodeURIComponent(slug)}`)),
  getBlogs: () => body(apiClient.get('/blogs')),
  getBlogBySlug: (slug) => orNull(apiClient.get(`/blogs/${encodeURIComponent(slug)}`)),
  getCertifications: () => body(apiClient.get('/certifications')),
  getStreams: () => body(apiClient.get('/streams')),
  getContributions: (year) =>
    body(apiClient.get('/github/contributions', { params: year ? { year } : undefined })),
  sendContact: (message) => body(apiClient.post('/contact', message)),
}

export const api = usingFakeApi ? fakeApi : realApi
