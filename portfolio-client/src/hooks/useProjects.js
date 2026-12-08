import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: api.getProjects })
}

export function useProject(slug) {
  return useQuery({
    queryKey: ['projects', slug],
    queryFn: () => api.getProjectBySlug(slug),
    enabled: Boolean(slug),
  })
}
