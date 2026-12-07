import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Helmet, HelmetProvider } from 'react-helmet-async'
import { SiteDataProvider } from './contexts/SiteDataContext'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { PodcastPage } from './pages/PodcastPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'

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
    <HelmetProvider>
      <SiteDataProvider>
        <BrowserRouter>
          <ScrollManager />
          <Helmet><html lang="fa" dir="rtl" /><title>دبیرستان فرزانگان شهرقدس | روایت صداها</title></Helmet>
          <Routes>
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/podcasts/:slug" element={<PublicLayout><PodcastPage /></PublicLayout>} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<PublicLayout><HomePage /></PublicLayout>} />
          </Routes>
        </BrowserRouter>
      </SiteDataProvider>
    </HelmetProvider>
  )
}
