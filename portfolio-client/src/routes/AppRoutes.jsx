import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Layout from '../components/layout/Layout'
import Home from '../pages/Home.jsx'
import NotFound from '../pages/NotFound.jsx'

const Blogs = lazy(() => import('../pages/Blogs.jsx'))
const Projects = lazy(() => import('../pages/Projects.jsx'))
const FunSide = lazy(() => import('../pages/FunSide.jsx'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="blogs" element={<Suspense fallback={null}><Blogs /></Suspense>} />
        <Route path="interesting" element={<Suspense fallback={null}><FunSide /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* The projects index has its own "Field Journal" nav and footer, so it sits outside Layout. */}
      <Route path="projects" element={<Suspense fallback={null}><Projects /></Suspense>} />
    </Routes>
  )
}
