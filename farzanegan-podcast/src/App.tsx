import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Seo } from './components/Seo'
import { SiteDataProvider } from './contexts/SiteDataContext'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
const PodcastPage = lazy(() => import('./pages/PodcastPage').then((module) => ({ default: module.PodcastPage })))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage').then((module) => ({ default: module.AdminLoginPage })))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })))

function RouteLoading() {
  return <div className="loading-inline" role="status">در حال بارگذاری صفحه…</div>
}

function ScrollManager() {
  const location = useLocation()
  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash)
      window.setTimeout(() => target?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    } else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])
  return null
}

function PublicLayout({ children }: { children: ReactNode }) {
  return <><Header />{children}<Footer /></>
}

export default function App() {
  return (
    <SiteDataProvider>
      <BrowserRouter>
        <ScrollManager />
        <Seo title="دبیرستان فرزانگان شهرقدس | روایت صداها" description="پروژه رسانه‌ای دانش‌آموزان دبیرستان فرزانگان شهرقدس" />
          <Routes>
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/podcasts/:slug" element={<Suspense fallback={<RouteLoading />}><PublicLayout><PodcastPage /></PublicLayout></Suspense>} />
            <Route path="/admin/login" element={<Suspense fallback={<RouteLoading />}><AdminLoginPage /></Suspense>} />
            <Route path="/admin" element={<Suspense fallback={<RouteLoading />}><AdminDashboardPage /></Suspense>} />
            <Route path="*" element={<PublicLayout><HomePage /></PublicLayout>} />
          </Routes>
      </BrowserRouter>
    </SiteDataProvider>
  )
}
