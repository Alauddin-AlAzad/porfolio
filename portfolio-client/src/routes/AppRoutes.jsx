import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Layout from '../components/layout/Layout'
import ScrollToTop from '../components/layout/ScrollToTop'
import Home from '../pages/Home.jsx'
import NotFound from '../pages/NotFound.jsx'
import { loadBlogPost, loadBlogs, loadFunSide, loadProjects } from '../lib/preload'

const Blogs = lazy(loadBlogs)
const Projects = lazy(loadProjects)
const FunSide = lazy(loadFunSide)
const BlogPost = lazy(loadBlogPost)

// Admin pages load only when someone opens /admin.
const AdminLayout = lazy(() => import('../components/admin/AdminLayout.jsx'))
const AdminLogin = lazy(() => import('../pages/admin/Login.jsx'))
const admin = {
  profile: lazy(() => import('../pages/admin/ProfileAdmin.jsx')),
  socials: lazy(() => import('../pages/admin/SocialsAdmin.jsx')),
  skills: lazy(() => import('../pages/admin/SkillsAdmin.jsx')),
  career: lazy(() => import('../pages/admin/CareerAdmin.jsx')),
  projects: lazy(() => import('../pages/admin/ProjectsAdmin.jsx')),
  blogs: lazy(() => import('../pages/admin/BlogsAdmin.jsx')),
  certifications: lazy(() => import('../pages/admin/CertificationsAdmin.jsx')),
  streams: lazy(() => import('../pages/admin/StreamsAdmin.jsx')),
  messages: lazy(() => import('../pages/admin/MessagesAdmin.jsx')),
}

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="blogs" element={<Suspense fallback={null}><Blogs /></Suspense>} />
          <Route path="blogs/:slug" element={<Suspense fallback={null}><BlogPost /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {/* Projects (Field Journal) and the fun side have their own full-page look, so they sit outside Layout. */}
        <Route path="projects" element={<Suspense fallback={null}><Projects /></Suspense>} />
        <Route path="interesting" element={<Suspense fallback={null}><FunSide /></Suspense>} />
        <Route path="admin/login" element={<Suspense fallback={null}><AdminLogin /></Suspense>} />
        <Route path="admin" element={<Suspense fallback={null}><AdminLayout /></Suspense>}>
          {Object.entries(admin).map(([name, Page]) => (
            <Route key={name} index={name === 'profile'} path={name === 'profile' ? undefined : name} element={<Suspense fallback={null}><Page /></Suspense>} />
          ))}
        </Route>
      </Routes>
    </>
  )
}
