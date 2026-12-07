import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpLeft, Menu, X } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { useSiteData } from '../contexts/SiteDataContext'

const links = [
  { to: '/', label: 'خانه', hash: '' },
  { to: '/#podcasts', label: 'پادکست‌ها', hash: 'podcasts' },
  { to: '/#team', label: 'عوامل پروژه', hash: 'team' },
  { to: '/#about', label: 'درباره ما', hash: 'about' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { data } = useSiteData()
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="identity" onClick={() => setOpen(false)}>
          <BrandMark logoPath={data.settings.logo_path} compact />
          <span className="identity__text"><strong>{data.settings.school_name}</strong><small>پروژه فرهنگی و رسانه‌ای دانش‌آموزان</small></span>
        </Link>
        <nav className={`main-nav ${open ? 'main-nav--open' : ''}`} aria-label="ناوبری اصلی">
          {links.map((link) => (
            <a key={link.label} href={link.to} onClick={() => setOpen(false)} className={link.label === 'خانه' && window.location.pathname === '/' && !window.location.hash ? 'is-active' : ''}>
              {link.label}
            </a>
          ))}
          <Link to="/admin/login" className="main-nav__admin" onClick={() => setOpen(false)}>ورود مدیر <ArrowUpLeft size={14} /></Link>
        </nav>
        <button className="mobile-menu" type="button" aria-label={open ? 'بستن منو' : 'بازکردن منو'} onClick={() => setOpen((value) => !value)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  )
}
