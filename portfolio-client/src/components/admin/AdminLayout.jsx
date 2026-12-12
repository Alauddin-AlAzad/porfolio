import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { adminApi } from '../../data/adminApi'
import { usingFakeApi } from '../../data/api'
import { useAdminMe } from '../../hooks/useAdmin'
import { cn } from '../../lib/cn'
import { usePageMeta } from '../../hooks/usePageMeta'

const NAV = [
  ['/admin', 'Profile'],
  ['/admin/socials', 'Socials'],
  ['/admin/skills', 'Skills'],
  ['/admin/career', 'Career'],
  ['/admin/projects', 'Projects'],
  ['/admin/blogs', 'Blogs'],
  ['/admin/certifications', 'Certifications'],
  ['/admin/streams', 'Streams'],
  ['/admin/messages', 'Messages'],
]

export function NeedsServer() {
  return (
    <div className="mx-auto max-w-md p-8 text-body text-text-muted">
      <h1 className="mb-2 font-heading text-section font-semibold text-text-strong dark:text-text-primary">Admin needs the server</h1>
      Set <code>VITE_API_URL</code> in <code>portfolio-client/.env</code> (for example <code>http://localhost:5000</code>), start{' '}
      <code>portofolio-server</code>, and reload.
    </div>
  )
}

/** Admin shell: signs out visitors who aren't logged in, sidebar on desktop, tabs on mobile. */
export default function AdminLayout() {
  usePageMeta({ title: 'Admin', noindex: true })
  const { data: me, isLoading, isError } = useAdminMe()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!usingFakeApi && isError) navigate('/admin/login', { replace: true, state: { from: location.pathname } })
  }, [isError, navigate, location.pathname])

  if (usingFakeApi) return <NeedsServer />
  if (isLoading || !me) return <p className="p-8 text-body text-text-muted">Loading…</p>

  const logout = async () => {
    await adminApi.logout().catch(() => {})
    queryClient.removeQueries({ queryKey: ['admin'] })
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg-page font-body">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border-default bg-bg-page px-4 md:px-6">
        <span className="font-heading text-body-lg font-semibold text-text-strong dark:text-text-primary">Portfolio admin</span>
        <div className="flex items-center gap-4 text-label text-text-muted">
          <a href="/" target="_blank" rel="noreferrer" className="hover:text-text-strong dark:hover:text-text-primary">
            View site ↗
          </a>
          <span className="hidden sm:inline">{me.email}</span>
          <button type="button" onClick={logout} className="rounded-md border border-border-default px-3 py-1 hover:border-border-strong">
            Sign out
          </button>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col md:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b border-border-default px-3 py-2 md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:w-52 md:flex-col md:border-b-0 md:border-r md:py-6">
          {NAV.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-md px-3 py-2 text-body text-text-muted transition-colors duration-150 hover:text-text-strong dark:hover:text-text-primary',
                  isActive && 'bg-bg-muted font-medium text-text-strong dark:text-text-primary',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
