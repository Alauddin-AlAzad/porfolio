import { useQuery } from '@tanstack/react-query'
import { api } from '../data/api'

export function useBlogs() {
  return useQuery({ queryKey: ['blogs'], queryFn: api.getBlogs })
}

export function useBlog(slug) {
  return useQuery({
    queryKey: ['blogs', slug],
    queryFn: () => api.getBlogBySlug(slug),
    enabled: Boolean(slug),
  })
}
