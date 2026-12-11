import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './Header'
import Footer from './Footer'

/** Page shell: sticky header, routed page content, footer. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg-page">
      <Header />
      <main className="flex-1 px-4 pt-16 md:px-0">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="bottom-center" />
    </div>
  )
}
