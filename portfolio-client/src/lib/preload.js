import { api } from '../data/api'

// Route chunks and their first query, shared by AppRoutes (lazy) and links (prefetch on hover/focus).
export const loadBlogs = () => import('../pages/Blogs.jsx')
export const loadProjects = () => import('../pages/Projects.jsx')
export const loadFunSide = () => import('../pages/FunSide.jsx')
export const loadBlogPost = () => import('../pages/BlogPost.jsx')

const routes = {
  '/blogs': { load: loadBlogs, query: { queryKey: ['blogs'], queryFn: api.getBlogs } },
  '/projects': { load: loadProjects, query: { queryKey: ['projects'], queryFn: api.getProjects } },
  '/interesting': { load: loadFunSide },
}

export function preloadRoute(queryClient, path) {
  const route = routes[path]
  if (!route) return
  route.load()
  if (route.query) queryClient.prefetchQuery(route.query)
}
