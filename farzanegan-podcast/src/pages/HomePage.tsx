import { ArrowLeft, ArrowUpLeft, AudioLines, BookOpen, Mic2, Sparkles } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import type { CSSProperties } from 'react'
import { useSiteData } from '../contexts/SiteDataContext'
import { PodcastCard } from '../components/PodcastCard'
import { BrandMark } from '../components/BrandMark'

export function HomePage() {
  const { data, loading, usingSampleData } = useSiteData()
  const guideTeacher = data.teachers.find((teacher) => teacher.id === data.settings.guide_teacher_id)
  return (
    <>
      <Helmet><title>روایت صداها | {data.settings.school_name}</title><meta name="description" content="روایت‌هایی از دنیای دانش‌آموزی، به روایت دانش‌آموزان دبیرستان فرزانگان شهرقدس" /></Helmet>
      {usingSampleData && <div className="sample-notice"><span /> محتوای سایت فعلاً از داده‌های پیش‌فرض پروژه نمایش داده می‌شود؛ برای مدیریت آنلاین، اتصال پایگاه داده لازم است.</div>}
      <main>
        <section className="hero-section">
          <div className="hero-grid" aria-hidden="true" />
          <div className="container hero-section__inner">
            <div className="hero-copy">
              <div className="hero-kicker"><span className="hero-kicker__line" /> صدای دانش‌آموزان، روایت یک تجربه</div>
              <h1>روایت صداها،<br /><em>اندیشه‌ها</em> و تجربه‌ها</h1>
              <p>روایت‌هایی از دنیای دانش‌آموزی، به روایت دانش‌آموزان دبیرستان فرزانگان شهرقدس</p>
              <div className="hero-actions">
                <a className="button button--light" href="#podcasts">شنیدن پادکست‌ها <ArrowLeft size={17} /></a>
                <a className="hero-text-link" href="#about">آشنایی با پروژه <ArrowUpLeft size={15} /></a>
              </div>
              <div className="hero-meta"><span>FARZANEGAN · STUDENT MEDIA</span><span>{data.settings.school_year}</span></div>
            </div>
            <div className="hero-visual" aria-label="گرافیک موج صدا">
              <div className="hero-visual__halo hero-visual__halo--one" />
              <div className="hero-visual__halo hero-visual__halo--two" />
              <div className="hero-visual__orb"><AudioLines size={72} strokeWidth={1} /></div>
              <div className="hero-visual__wave">
                {Array.from({ length: 45 }, (_, index) => <i key={index} style={{ '--bar': `${Math.max(12, Math.abs(Math.sin(index * 0.53) * Math.cos(index * 0.17)) * 100)}%`, '--delay': `${index * 12}ms` } as CSSProperties & { '--bar': string; '--delay': string }} />)}
              </div>
              <div className="hero-visual__caption"><span>01 — 03</span><span>LISTEN TO OUR STORIES</span></div>
              <div className="hero-visual__side-note">صدا · اندیشه · تجربه</div>
            </div>
          </div>
          <div className="hero-bottom-line"><span>پروژه رسانه‌ای دانش‌آموزی</span><span>به پایین بروید <ArrowLeft size={14} /></span></div>
        </section>

        <section className="intro-section section-pad" id="about">
          <div className="container intro-section__grid">
            <div className="section-heading">
              <span className="eyebrow">01 / ABOUT THE PROJECT</span>
              <h2>هر صدا،<br /><span>روایتی برای شنیدن.</span></h2>
              <div className="section-heading__rule" />
            </div>
            <div className="intro-content">
              <p className="intro-content__lead">{data.settings.intro_text}</p>
              <div className="intro-stats">
                <div><strong>۰۳</strong><span>روایت صوتی</span></div>
                <div><strong>∞</strong><span>ایده برای گفت‌وگو</span></div>
                <div><strong>۱</strong><span>صدای جمعی مدرسه</span></div>
              </div>
              <a className="inline-link" href="#podcasts">کشف روایت‌ها <ArrowUpLeft size={16} /></a>
            </div>
          </div>
        </section>

        <section className="podcasts-section section-pad" id="podcasts">
          <div className="container">
            <div className="section-topline">
              <div><span className="eyebrow">02 / THE PODCASTS</span><h2>پادکست‌ها</h2><p>سه روایت، سه نگاه، یک تجربه مشترک.</p></div>
              <span className="section-topline__count">{String(data.podcasts.length).padStart(2, '0')} <small>EPISODES</small></span>
            </div>
            {loading ? <div className="loading-inline">در حال دریافت محتوا…</div> : data.podcasts.length ? (
              <div className="podcast-grid">{data.podcasts.map((podcast, index) => <PodcastCard key={podcast.id} podcast={podcast} students={data.students} teachers={data.teachers} index={index} />)}</div>
            ) : <div className="empty-state">هنوز پادکستی منتشر نشده است.</div>}
          </div>
        </section>

        <section className="team-section section-pad" id="team">
          <div className="container team-section__grid">
            <div className="team-intro">
              <span className="eyebrow">03 / THE PEOPLE BEHIND IT</span>
              <h2>پشت هر روایت،<br /><span>یک همراهی است.</span></h2>
              <p>این مجموعه حاصل فکر، تلاش و همکاری دانش‌آموزانی است که آموختن را به تجربه‌ای جمعی تبدیل کرده‌اند.</p>
              <div className="team-intro__teacher"><div className="teacher-symbol"><BookOpen size={22} /></div><div><span>دبیر راهنمای پروژه</span><strong>{guideTeacher?.full_name || 'نام دبیر راهنما'}</strong></div></div>
            </div>
            <div className="team-list-wrap">
              <div className="team-list-head"><span>نام و نام خانوادگی</span><span>کلاس / مسئولیت</span></div>
              {data.students.length ? data.students.map((student, index) => (
                <div className="team-row" key={student.id}><span className="team-row__number">{String(index + 1).padStart(2, '0')}</span><strong>{student.full_name}</strong><span>{student.class_name}{student.role ? ` · ${student.role}` : ''}</span></div>
              )) : <div className="empty-state">اطلاعات دست‌اندرکاران به‌زودی اضافه می‌شود.</div>}
              <p className="team-privacy">اطلاعات این بخش صرفاً به معرفی نقش‌های پروژه محدود شده است.</p>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="container closing-section__inner">
            <div><span className="eyebrow eyebrow--light">A SCHOOL VOICE, MANY STORIES</span><h2>شنیدن، آغاز<br />یک گفت‌وگوست.</h2><a href="#podcasts" className="button button--outline">به پادکست‌ها بروید <ArrowLeft size={16} /></a></div>
            <div className="closing-graphic"><div className="closing-graphic__ring" /><div className="closing-graphic__ring closing-graphic__ring--two" /><Mic2 size={54} strokeWidth={1} /><Sparkles className="closing-graphic__spark" size={22} /></div>
            <div className="closing-note"><BrandMark logoPath={data.settings.logo_path} compact /><span>{data.settings.school_name}</span></div>
          </div>
        </section>
      </main>
    </>
  )
}
