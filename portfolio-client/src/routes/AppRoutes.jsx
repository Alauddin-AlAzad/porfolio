import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Layout from '../components/layout/Layout'
import ScrollToTop from '../components/layout/ScrollToTop'
import Home from '../pages/Home.jsx'
import NotFound from '../pages/NotFound.jsx'
import { loadBlogs, loadFunSide, loadProjects } from '../lib/preload'

const Blogs = lazy(loadBlogs)
const Projects = lazy(loadProjects)
const FunSide = lazy(loadFunSide)

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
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
    </>
  )
}
