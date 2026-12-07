import { ArrowUpLeft, Headphones } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Podcast, Student, Teacher } from '../types'
import { PodcastArtwork } from './PodcastArtwork'
import { AudioPlayer } from './AudioPlayer'
import { formatDuration, MEDIA_BUCKETS, publicAssetUrl } from '../lib/media'

type Props = { podcast: Podcast; students: Student[]; teachers: Teacher[]; guideTeacher?: Teacher; index: number }

export function PodcastCard({ podcast, students, teachers, guideTeacher, index }: Props) {
  const participants = students.filter((student) => student.podcastIds.includes(podcast.id))
  const linkedTeachers = teachers.filter((teacher) => podcast.teacherIds.includes(teacher.id))
  const episodeTeachers = linkedTeachers.length ? linkedTeachers : [guideTeacher ?? { id: 'guide-teacher-fallback', full_name: 'خانم سهیلا تباشیر', title: 'دبیر راهنمای پروژه' }]
  const audioUrl = publicAssetUrl(MEDIA_BUCKETS.audio, podcast.audio_path)
  const coverUrl = publicAssetUrl(MEDIA_BUCKETS.covers, podcast.cover_path)
  return (
    <article className="podcast-card">
      <Link to={`/podcasts/${podcast.slug}`} className="podcast-card__cover-link" aria-label={`جزئیات ${podcast.title}`}>
        <PodcastArtwork number={podcast.number} title={podcast.title} variant={index} imageUrl={coverUrl} />
      </Link>
      <div className="podcast-card__body">
        <div className="podcast-card__topline"><span>قسمت {String(podcast.number).padStart(2, '0')}</span><span><Headphones size={14} /> {podcast.duration_seconds ? formatDuration(podcast.duration_seconds) : 'پادکست دانش‌آموزی'}</span></div>
        <h3><Link to={`/podcasts/${podcast.slug}`}>{podcast.title}</Link></h3>
        <p className="podcast-card__summary">{podcast.summary}</p>
        <div className="podcast-card__contributors">
          <span>همراهان این قسمت</span>
          <p>{participants.length ? participants.map((student) => student.full_name).join('، ') : 'اطلاعات عوامل به‌زودی تکمیل می‌شود'}</p>
        </div>
        {episodeTeachers.length > 0 && <div className="podcast-card__episode-teacher"><span>{linkedTeachers.length ? 'همراه آموزشی' : 'دبیر راهنمای پروژه'}</span><p>{episodeTeachers.map((teacher) => `${teacher.full_name} · ${teacher.title}`).join('، ')}</p></div>}
        <AudioPlayer src={audioUrl} duration={podcast.duration_seconds} compact />
        <Link to={`/podcasts/${podcast.slug}`} className="podcast-card__detail">مشاهده جزئیات <ArrowUpLeft size={16} /></Link>
      </div>
    </article>
  )
}
