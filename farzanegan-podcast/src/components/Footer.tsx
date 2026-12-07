import { ArrowUpLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { useSiteData } from '../contexts/SiteDataContext'

export function Footer() {
  const { data } = useSiteData()
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__main">
          <div className="site-footer__identity">
            <BrandMark logoPath={data.settings.logo_path} />
            <div><strong>{data.settings.school_name}</strong><p>روایت صداها، اندیشه‌ها و تجربه‌ها</p></div>
          </div>
          <div className="site-footer__statement">
            <span className="eyebrow eyebrow--light">STUDENT MEDIA PROJECT</span>
            <p>تهیه و تولید توسط دانش‌آموزان دبیرستان فرزانگان شهرقدس</p>
          </div>
          <div className="site-footer__links">
            <a href="/#podcasts">شنیدن پادکست‌ها <ArrowUpLeft size={15} /></a>
            <Link to="/admin/login">مدیریت وب‌سایت <ArrowUpLeft size={15} /></Link>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} {data.settings.school_name}</span>
          <span>سال تحصیلی {data.settings.school_year || '—'}</span>
          <span className="site-footer__credit">طراحی و توسعه: باران تولائی · یازدهم ریاضی</span>
        </div>
      </div>
    </footer>
  )
}
