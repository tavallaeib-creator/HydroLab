import { ArrowRight, ArrowUpLeft, CalendarDays, Headphones, Users } from 'lucide-react'
import { Seo } from '../components/Seo'
import { Link, useParams } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext'
import { PodcastArtwork } from '../components/PodcastArtwork'
import { AudioPlayer } from '../components/AudioPlayer'
import { formatDuration, MEDIA_BUCKETS, publicAssetUrl } from '../lib/media'

export function PodcastPage() {
  const { slug } = useParams()
  const { data } = useSiteData()
  const podcast = data.podcasts.find((item) => item.slug === slug)
  if (!podcast) return (
    <main className="not-found container">
      <span className="eyebrow">404 / NOT FOUND</span><h1>این روایت پیدا نشد.</h1>
      <p>ممکن است نشانی صفحه تغییر کرده باشد یا این پادکست هنوز منتشر نشده باشد.</p>
      <Link to="/" className="button button--primary">بازگشت به صفحه اصلی <ArrowUpLeft size={16} /></Link>
    </main>
  )
  const contributors = data.students.filter((student) => student.podcastIds.includes(podcast.id))
  const guideTeacher = data.teachers.find((teacher) => teacher.id === data.settings.guide_teacher_id)
  const linkedTeachers = data.teachers.filter((teacher) => podcast.teacherIds.includes(teacher.id))
  const episodeTeachers = linkedTeachers.length ? linkedTeachers : [guideTeacher ?? { id: 'guide-teacher-fallback', full_name: 'خانم سهیلا تباشیر', title: 'دبیر راهنمای پروژه' }]
  const coverUrl = publicAssetUrl(MEDIA_BUCKETS.covers, podcast.cover_path)
  const audioUrl = publicAssetUrl(MEDIA_BUCKETS.audio, podcast.audio_path)
  const index = data.podcasts.findIndex((item) => item.id === podcast.id)
  return (
    <>
    <Seo title={`${podcast.title} | ${data.settings.school_name}`} description={podcast.summary} />
    <main className="podcast-detail-page">
      <div className="detail-top container"><Link to="/" className="back-link"><ArrowRight size={16} /> بازگشت به صفحه اصلی</Link><span>پادکست / قسمت {String(podcast.number).padStart(2, '0')}</span></div>
      <section className="detail-hero container">
        <div className="detail-hero__art"><PodcastArtwork number={podcast.number} title={podcast.title} variant={index} imageUrl={coverUrl} large /></div>
        <div className="detail-hero__copy">
          <span className="eyebrow">FARZANEGAN PODCAST · EPISODE {String(podcast.number).padStart(2, '0')}</span>
          <h1>{podcast.title}</h1>
          <p className="detail-hero__summary">{podcast.summary}</p>
          <div className="detail-meta"><span><Headphones size={16} /> {podcast.duration_seconds ? formatDuration(podcast.duration_seconds) : 'زمان پخش پس از انتشار فایل'}</span><span><Users size={16} /> {contributors.length} همراه</span><span><CalendarDays size={16} /> {data.settings.school_year}</span></div>
          <div className="detail-player"><AudioPlayer src={audioUrl} duration={podcast.duration_seconds} /></div>
          <span className="detail-hero__note">روایت دانش‌آموزان دبیرستان فرزانگان شهرقدس</span>
        </div>
      </section>
      <section className="detail-content container">
        <article className="detail-description"><span className="eyebrow">ABOUT THIS EPISODE</span><h2>درباره این قسمت</h2><p>{podcast.description}</p></article>
        <aside className="detail-credits">
          <div className="detail-credits__block"><span className="eyebrow">THE CONTRIBUTORS</span><h3>همراهان این روایت</h3>
            {contributors.length ? contributors.map((student, i) => <div className="credit-person" key={student.id}><span>{String(i + 1).padStart(2, '0')}</span><div><strong>{student.full_name}</strong><small>{student.class_name}{student.role ? ` · ${student.role}` : ''}</small></div></div>) : <p className="muted-copy">اطلاعات عوامل این قسمت به‌زودی تکمیل می‌شود.</p>}
          </div>
          {episodeTeachers.map((teacher) => <div className="detail-credits__teacher" key={teacher.id}><span>{linkedTeachers.length ? `دبیر همراه این قسمت · ${teacher.title}` : 'دبیر راهنمای پروژه'}</span><strong>{teacher.full_name}</strong></div>)}
          <div className="detail-credits__teacher"><span>دبیر راهنمای پروژه</span><strong>{guideTeacher?.full_name || 'خانم سهیلا تباشیر'}</strong></div>
        </aside>
      </section>
      <section className="detail-next"><div className="container detail-next__inner"><div><span className="eyebrow">KEEP LISTENING</span><h2>روایت بعدی را کشف کنید.</h2></div><Link to="/#podcasts" className="button button--primary">همه پادکست‌ها <ArrowUpLeft size={16} /></Link></div></section>
    </main>
    </>
  )
}
