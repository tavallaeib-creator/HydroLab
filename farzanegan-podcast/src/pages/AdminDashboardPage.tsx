import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AudioLines, BookOpen, Check, ChevronLeft, CircleAlert, ExternalLink, FileAudio, FileImage,
  LayoutDashboard, LogOut, Save, Settings, ShieldCheck, Trash2, Users, X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { isSupabaseConfigured, MEDIA_BUCKETS, readAudioDuration, removeMedia, supabase, uploadMedia } from '../lib/supabase'
import { sampleData } from '../lib/samples'
import { useSiteData } from '../contexts/SiteDataContext'
import type { Podcast, SchoolSettings, Student, Teacher } from '../types'

const emptyPodcast = { title: '', slug: '', number: 1, summary: '', description: '', position: 1, is_published: true, teacherIds: [] as string[] }
const emptyStudent = { full_name: '', class_name: '', role: '', podcastIds: [] as string[] }
const emptyTeacher = { full_name: '', title: 'دبیر راهنمای پروژه' }
type Tab = 'podcasts' | 'students' | 'teachers' | 'settings'
type Toast = { kind: 'success' | 'error'; message: string }

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const { refresh } = useSiteData()
  const [authorized, setAuthorized] = useState(false)
  const [checking, setChecking] = useState(true)
  const [tab, setTab] = useState<Tab>('podcasts')
  const [toast, setToast] = useState<Toast | null>(null)
  const [busy, setBusy] = useState(false)
  const [podcasts, setPodcasts] = useState<Podcast[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [settings, setSettings] = useState<SchoolSettings>(sampleData.settings)
  const [editingPodcastId, setEditingPodcastId] = useState<string | null>(null)
  const [podcastDraft, setPodcastDraft] = useState(emptyPodcast)
  const [podcastFormKey, setPodcastFormKey] = useState(0)
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null)
  const [studentDraft, setStudentDraft] = useState(emptyStudent)
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null)
  const [teacherDraft, setTeacherDraft] = useState(emptyTeacher)

  const notify = (kind: Toast['kind'], message: string) => {
    setToast({ kind, message })
    window.setTimeout(() => setToast(null), 4200)
  }

  const fetchAll = useCallback(async () => {
    if (!supabase) return
    const [p, s, t, st, rel, teacherRel] = await Promise.all([
      supabase!.from('podcasts').select('*').order('position'),
      supabase!.from('students').select('*').order('full_name'),
      supabase!.from('teachers').select('*').order('full_name'),
      supabase!.from('school_settings').select('*').eq('id', 1).maybeSingle(),
      supabase!.from('podcast_students').select('podcast_id, student_id'),
      supabase!.from('podcast_teachers').select('podcast_id, teacher_id'),
    ])
    const failure = [p, s, t, st, rel, teacherRel].find((item) => item.error)?.error
    if (failure) throw failure
    const relations = (rel.data ?? []) as Array<{ podcast_id: string; student_id: string }>
    const teacherRelations = (teacherRel.data ?? []) as Array<{ podcast_id: string; teacher_id: string }>
    const rawPodcasts = (p.data ?? []) as Podcast[]
    setPodcasts(rawPodcasts.map((podcast) => ({
      ...podcast,
      teacherIds: teacherRelations.filter((relation) => relation.podcast_id === podcast.id).map((relation) => relation.teacher_id),
    })))
    const rawStudents = (s.data ?? []) as Array<{ id: string; full_name: string; class_name: string; role: string | null }>
    setStudents(rawStudents.map((student) => ({
      ...student,
      podcastIds: relations.filter((relation) => relation.student_id === student.id).map((relation) => relation.podcast_id),
    })))
    setTeachers((t.data ?? []) as Teacher[])
    if (st.data) setSettings(st.data as SchoolSettings)
  }, [])

  useEffect(() => {
    let alive = true
    const verify = async () => {
      if (!isSupabaseConfigured || !supabase) { setChecking(false); return }
      try {
        const { data: sessionData } = await supabase!.auth.getSession()
        if (!sessionData.session) { navigate('/admin/login', { replace: true }); return }
        const { data: adminResult, error } = await supabase!.rpc('is_admin')
        if (error || adminResult !== true) {
          await supabase!.auth.signOut()
          navigate('/admin/login', { replace: true })
          return
        }
        try {
          await fetchAll()
        } catch (loadError) {
          notify('error', loadError instanceof Error ? loadError.message : 'دریافت اطلاعات مدیریت ناموفق بود.')
        }
        if (alive) setAuthorized(true)
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'بررسی دسترسی مدیر ناموفق بود.')
        navigate('/admin/login', { replace: true })
      } finally { if (alive) setChecking(false) }
    }
    void verify()
    return () => { alive = false }
  }, [fetchAll, navigate])

  const signOut = async () => {
    if (!supabase) return
    await supabase!.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  if (!isSupabaseConfigured || !supabase) return (
    <main className="admin-login-shell"><section className="admin-login-card admin-login-card--setup"><span className="eyebrow">ADMIN AREA</span><h1>اتصال پایگاه داده تنظیم نشده است.</h1><p>برای فعال‌کردن مدیریت، متغیرهای محیطی Supabase را مطابق فایل env.example تنظیم کنید.</p><Link className="button button--primary" to="/">بازگشت به سایت</Link></section></main>
  )
  if (checking) return <div className="admin-loading"><div className="loading-spinner" /><span>در حال بررسی دسترسی مدیر…</span></div>
  if (!authorized) return null

  const savePodcast = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const title = String(formData.get('title') ?? '').trim()
    const slug = String(formData.get('slug') ?? '').trim().toLowerCase()
    const number = Number(formData.get('number'))
    const summary = String(formData.get('summary') ?? '').trim()
    const description = String(formData.get('description') ?? '').trim()
    const position = Number(formData.get('position'))
    const isPublished = formData.get('is_published') === 'on'
    const audioFile = formData.get('audio') as File
    const coverFile = formData.get('cover') as File
    if (!title || !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) { notify('error', 'عنوان و نشانی انگلیسی معتبر الزامی است.'); return }
    setBusy(true)
    try {
      const existing = podcasts.find((podcast) => podcast.id === editingPodcastId)
      let audioPath = existing?.audio_path ?? null
      let coverPath = existing?.cover_path ?? null
      let durationSeconds = existing?.duration_seconds ?? null
      if (audioFile?.size) { audioPath = await uploadMedia(audioFile, 'audio'); durationSeconds = await readAudioDuration(audioFile) }
      if (coverFile?.size) coverPath = await uploadMedia(coverFile, 'cover')
      const payload = { title, slug, number, summary, description, position, is_published: isPublished, audio_path: audioPath, cover_path: coverPath, duration_seconds: durationSeconds }
      const result = existing
        ? await supabase!.from('podcasts').update(payload).eq('id', existing.id).select('id').single()
        : await supabase!.from('podcasts').insert(payload).select('id').single()
      if (result.error) throw result.error
      const podcastId = result.data.id as string
      const { error: clearTeacherLinksError } = await supabase!.from('podcast_teachers').delete().eq('podcast_id', podcastId)
      if (clearTeacherLinksError) throw clearTeacherLinksError
      if (podcastDraft.teacherIds.length) {
        const { error: teacherLinkError } = await supabase!.from('podcast_teachers').insert(podcastDraft.teacherIds.map((teacherId) => ({ podcast_id: podcastId, teacher_id: teacherId })))
        if (teacherLinkError) throw teacherLinkError
      }
      if (existing && audioFile?.size && existing.audio_path) await removeMedia(MEDIA_BUCKETS.audio, existing.audio_path)
      if (existing && coverFile?.size && existing.cover_path) await removeMedia(MEDIA_BUCKETS.covers, existing.cover_path)
      await fetchAll(); await refresh(); resetPodcastForm()
      notify('success', existing ? 'تغییرات پادکست ذخیره شد.' : 'پادکست جدید ایجاد شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'ذخیره پادکست ناموفق بود.') }
    finally { setBusy(false) }
  }

  const resetPodcastForm = () => { setEditingPodcastId(null); setPodcastDraft(emptyPodcast); setPodcastFormKey((key) => key + 1) }
  const editPodcast = (podcast: Podcast) => {
    setTab('podcasts'); setEditingPodcastId(podcast.id)
    setPodcastDraft({ title: podcast.title, slug: podcast.slug, number: podcast.number, summary: podcast.summary, description: podcast.description, position: podcast.position, is_published: podcast.is_published, teacherIds: podcast.teacherIds })
    document.getElementById('podcast-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const deletePodcast = async (podcast: Podcast) => {
    if (!window.confirm(`پادکست «${podcast.title}» حذف شود؟`)) return
    setBusy(true)
    try {
      const { error } = await supabase!.from('podcasts').delete().eq('id', podcast.id)
      if (error) throw error
      await Promise.all([removeMedia(MEDIA_BUCKETS.audio, podcast.audio_path), removeMedia(MEDIA_BUCKETS.covers, podcast.cover_path)])
      await fetchAll(); await refresh()
      if (editingPodcastId === podcast.id) resetPodcastForm()
      notify('success', 'پادکست حذف شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'حذف پادکست انجام نشد.') }
    finally { setBusy(false) }
  }

  const saveStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get('full_name') ?? '').trim()
    const className = String(formData.get('class_name') ?? '').trim()
    const role = String(formData.get('role') ?? '').trim()
    if (!fullName || !className) { notify('error', 'نام و کلاس را وارد کنید.'); return }
    setBusy(true)
    try {
      let studentId = editingStudentId
      if (studentId) {
        const { error } = await supabase!.from('students').update({ full_name: fullName, class_name: className, role: role || null }).eq('id', studentId)
        if (error) throw error
      } else {
        const { data, error } = await supabase!.from('students').insert({ full_name: fullName, class_name: className, role: role || null }).select('id').single()
        if (error) throw error
        studentId = data.id
      }
      const { error: clearError } = await supabase!.from('podcast_students').delete().eq('student_id', studentId)
      if (clearError) throw clearError
      if (studentDraft.podcastIds.length) {
        const { error } = await supabase!.from('podcast_students').insert(studentDraft.podcastIds.map((podcastId) => ({ student_id: studentId, podcast_id: podcastId })))
        if (error) throw error
      }
      await fetchAll(); await refresh(); setEditingStudentId(null); setStudentDraft(emptyStudent)
      notify('success', editingStudentId ? 'اطلاعات دانش‌آموز ویرایش شد.' : 'دانش‌آموز اضافه شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'ذخیره اطلاعات دانش‌آموز انجام نشد.') }
    finally { setBusy(false) }
  }
  const editStudent = (student: Student) => {
    setEditingStudentId(student.id); setStudentDraft({ full_name: student.full_name, class_name: student.class_name, role: student.role ?? '', podcastIds: student.podcastIds })
    document.getElementById('student-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const deleteStudent = async (student: Student) => {
    if (!window.confirm(`اطلاعات «${student.full_name}» حذف شود؟`)) return
    setBusy(true)
    try {
      const { error } = await supabase!.from('students').delete().eq('id', student.id)
      if (error) throw error
      await fetchAll(); await refresh(); if (editingStudentId === student.id) { setEditingStudentId(null); setStudentDraft(emptyStudent) }
      notify('success', 'اطلاعات دانش‌آموز حذف شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'حذف انجام نشد.') }
    finally { setBusy(false) }
  }

  const saveTeacher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fullName = teacherDraft.full_name.trim()
    if (!fullName) { notify('error', 'نام دبیر را وارد کنید.'); return }
    setBusy(true)
    try {
      const result = editingTeacherId
        ? await supabase!.from('teachers').update({ full_name: fullName, title: teacherDraft.title }).eq('id', editingTeacherId)
        : await supabase!.from('teachers').insert({ full_name: fullName, title: teacherDraft.title })
      if (result.error) throw result.error
      await fetchAll(); await refresh(); setEditingTeacherId(null); setTeacherDraft(emptyTeacher)
      notify('success', 'اطلاعات دبیر ذخیره شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'ذخیره دبیر انجام نشد.') }
    finally { setBusy(false) }
  }
  const deleteTeacher = async (teacher: Teacher) => {
    if (!window.confirm(`اطلاعات «${teacher.full_name}» حذف شود؟`)) return
    setBusy(true)
    try {
      const { error } = await supabase!.from('teachers').delete().eq('id', teacher.id)
      if (error) throw error
      await fetchAll(); await refresh(); notify('success', 'اطلاعات دبیر حذف شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'حذف دبیر انجام نشد.') }
    finally { setBusy(false) }
  }

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const schoolName = String(formData.get('school_name') ?? '').trim()
    const schoolYear = String(formData.get('school_year') ?? '').trim()
    const introText = String(formData.get('intro_text') ?? '').trim()
    const guideId = String(formData.get('guide_teacher_id') ?? '') || null
    const logoFile = formData.get('logo') as File
    if (!schoolName || !schoolYear || !introText) { notify('error', 'نام مدرسه، سال تحصیلی و متن معرفی الزامی است.'); return }
    setBusy(true)
    try {
      let logoPath = settings.logo_path
      if (logoFile?.size) logoPath = await uploadMedia(logoFile, 'school')
      const { error } = await supabase!.from('school_settings').upsert({ id: 1, school_name: schoolName, school_year: schoolYear, intro_text: introText, guide_teacher_id: guideId, logo_path: logoPath })
      if (error) throw error
      if (logoFile?.size && settings.logo_path) await removeMedia(MEDIA_BUCKETS.school, settings.logo_path)
      await fetchAll(); await refresh(); notify('success', 'تنظیمات مدرسه ذخیره شد.')
    } catch (error) { notify('error', error instanceof Error ? error.message : 'ذخیره تنظیمات انجام نشد.') }
    finally { setBusy(false) }
  }

  const tabs: { id: Tab; label: string; icon: typeof AudioLines; count?: number }[] = [
    { id: 'podcasts', label: 'مدیریت پادکست‌ها', icon: AudioLines, count: podcasts.length },
    { id: 'students', label: 'دانش‌آموزان', icon: Users, count: students.length },
    { id: 'teachers', label: 'دبیران', icon: BookOpen, count: teachers.length },
    { id: 'settings', label: 'اطلاعات مدرسه', icon: Settings },
  ]

  return (
    <div className="admin-layout" dir="rtl">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand"><span className="admin-brand__icon">ف</span><span><strong>فرزانگان</strong><small>مدیریت وب‌سایت</small></span></Link>
        <div className="admin-sidebar__label">فضای مدیریت</div>
        <nav className="admin-side-nav">
          {tabs.map(({ id, label, icon: Icon, count }) => <button key={id} onClick={() => setTab(id)} className={tab === id ? 'is-active' : ''}><Icon size={18} /><span>{label}</span>{count !== undefined && <small>{count}</small>}</button>)}
        </nav>
        <div className="admin-sidebar__bottom"><div className="admin-secure"><ShieldCheck size={17} /><span>اتصال امن مدیر</span></div><button onClick={() => void signOut()}><LogOut size={17} /> خروج از پنل</button><Link to="/" target="_blank"><ExternalLink size={16} /> مشاهده وب‌سایت</Link></div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar"><div><span className="eyebrow">FARZANEGAN · CONTENT MANAGEMENT</span><h1>{tabs.find((item) => item.id === tab)?.label}</h1></div><div className="admin-topbar__actions"><span className="admin-status"><i /> مدیر وارد شده است</span><Link className="button button--small button--outline-dark" to="/" target="_blank">پیش‌نمایش سایت <ExternalLink size={14} /></Link></div></header>
        {toast && <div className={`admin-toast admin-toast--${toast.kind}`}><span>{toast.kind === 'success' ? <Check size={17} /> : <CircleAlert size={17} />}</span>{toast.message}<button aria-label="بستن" onClick={() => setToast(null)}><X size={15} /></button></div>}
        <div className="admin-content">
          {tab === 'podcasts' && <>
            <div className="admin-section-intro"><div><h2>قسمت‌های صوتی</h2><p>محتوای هر قسمت، فایل صوتی و تصویر کاور را از این بخش مدیریت کنید.</p></div><span className="admin-counter">{podcasts.length} پادکست ثبت‌شده</span></div>
            <div className="admin-record-list">{podcasts.map((podcast) => <div className="admin-record" key={podcast.id}><div className="admin-record__number">{String(podcast.number).padStart(2, '0')}</div><div className="admin-record__body"><strong>{podcast.title}</strong><span>{podcast.slug} · {podcast.is_published ? 'منتشرشده' : 'پیش‌نویس'}</span><small>{podcast.audio_path ? 'فایل صوتی بارگذاری شده' : 'بدون فایل صوتی'} · {podcast.cover_path ? 'کاور اختصاصی' : 'کاور گرافیکی پیش‌فرض'}</small></div><div className="admin-record__actions"><button className="icon-button" title="ویرایش" onClick={() => editPodcast(podcast)}><Settings size={17} /></button><button className="icon-button icon-button--danger" title="حذف" disabled={busy} onClick={() => void deletePodcast(podcast)}><Trash2 size={17} /></button></div></div>)}</div>
            <section id="podcast-editor" className="admin-editor"><div className="admin-editor__heading"><div><span className="eyebrow">PODCAST EDITOR</span><h3>{editingPodcastId ? 'ویرایش پادکست' : 'افزودن پادکست جدید'}</h3></div>{editingPodcastId && <button className="text-button" onClick={resetPodcastForm}><X size={15} /> لغو ویرایش</button>}</div>
              <form className="admin-form admin-form--grid" onSubmit={savePodcast} key={`${editingPodcastId ?? 'new-podcast'}-${podcastFormKey}`}>
                <label>عنوان پادکست<input name="title" required defaultValue={podcastDraft.title} placeholder="عنوان قسمت" /></label>
                <label>نشانی صفحه (انگلیسی)<input name="slug" required dir="ltr" defaultValue={podcastDraft.slug} placeholder="episode-one" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
                <label>شماره قسمت<input name="number" type="number" min="1" required defaultValue={podcastDraft.number} /></label>
                <label>ترتیب نمایش<input name="position" type="number" min="0" required defaultValue={podcastDraft.position} /></label>
                <label className="form-span-2">توضیح کوتاه<input name="summary" required defaultValue={podcastDraft.summary} placeholder="خلاصه‌ای برای کارت پادکست" /></label>
                <label className="form-span-2">توضیحات کامل<textarea name="description" rows={4} defaultValue={podcastDraft.description} placeholder="درباره محتوای این قسمت بنویسید…" /></label>
                <div className="form-span-2"><span className="field-label">دبیران همراه این قسمت</span><div className="podcast-check-grid">{teachers.map((teacher) => <label key={teacher.id} className="checkbox-line"><input type="checkbox" checked={podcastDraft.teacherIds.includes(teacher.id)} onChange={(event) => setPodcastDraft((current) => ({ ...current, teacherIds: event.target.checked ? [...current.teacherIds, teacher.id] : current.teacherIds.filter((id) => id !== teacher.id) }))} /> {teacher.full_name} · {teacher.title}</label>)}</div></div>
                <label className="file-input-label"><span><FileAudio size={17} /> فایل صوتی MP3 <small>حداکثر ۱۰۰ مگابایت</small></span><input name="audio" type="file" accept="audio/mpeg,.mp3" /><em>{podcasts.find((p) => p.id === editingPodcastId)?.audio_path ? 'فایل فعلی ثبت شده؛ انتخاب فایل جدید آن را جایگزین می‌کند.' : 'هنوز فایلی انتخاب نشده است.'}</em></label>
                <label className="file-input-label"><span><FileImage size={17} /> تصویر کاور <small>JPG، PNG یا WebP · حداکثر ۸ مگابایت</small></span><input name="cover" type="file" accept="image/jpeg,image/png,image/webp" /><em>{podcasts.find((p) => p.id === editingPodcastId)?.cover_path ? 'کاور فعلی ثبت شده؛ انتخاب فایل جدید آن را جایگزین می‌کند.' : 'در صورت خالی‌بودن، طرح گرافیکی پیش‌فرض نمایش داده می‌شود.'}</em></label>
                <label className="checkbox-line form-span-2"><input name="is_published" type="checkbox" defaultChecked={podcastDraft.is_published} /> انتشار در وب‌سایت عمومی</label>
                <div className="form-actions form-span-2"><button className="button button--primary" type="submit" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره پادکست'} <Save size={16} /></button><button className="button button--ghost" type="button" onClick={resetPodcastForm}>پاک‌کردن فرم</button></div>
              </form>
            </section>
          </>}

          {tab === 'students' && <>
            <div className="admin-section-intro"><div><h2>دست‌اندرکاران پروژه</h2><p>نام، کلاس، مسئولیت و قسمت‌های مرتبط هر دانش‌آموز را مدیریت کنید.</p></div><span className="admin-counter">{students.length} نفر</span></div>
            <div className="admin-record-list">{students.map((student) => <div className="admin-record" key={student.id}><div className="admin-record__avatar">{student.full_name.slice(0, 1)}</div><div className="admin-record__body"><strong>{student.full_name}</strong><span>{student.class_name} {student.role ? `· ${student.role}` : ''}</span><small>{student.podcastIds.length ? `${student.podcastIds.length} قسمت مرتبط` : 'بدون قسمت مرتبط'}</small></div><div className="admin-record__actions"><button className="icon-button" title="ویرایش" onClick={() => editStudent(student)}><Settings size={17} /></button><button className="icon-button icon-button--danger" title="حذف" disabled={busy} onClick={() => void deleteStudent(student)}><Trash2 size={17} /></button></div></div>)}</div>
            <section id="student-editor" className="admin-editor"><div className="admin-editor__heading"><div><span className="eyebrow">STUDENT DIRECTORY</span><h3>{editingStudentId ? 'ویرایش اطلاعات دانش‌آموز' : 'افزودن دانش‌آموز'}</h3></div>{editingStudentId && <button className="text-button" onClick={() => { setEditingStudentId(null); setStudentDraft(emptyStudent) }}><X size={15} /> لغو ویرایش</button>}</div>
              <form className="admin-form admin-form--grid" onSubmit={saveStudent} key={editingStudentId ?? 'new-student'}>
                <label>نام و نام خانوادگی<input name="full_name" required value={studentDraft.full_name} onChange={(event) => setStudentDraft({ ...studentDraft, full_name: event.target.value })} /></label>
                <label>کلاس<input name="class_name" required value={studentDraft.class_name} onChange={(event) => setStudentDraft({ ...studentDraft, class_name: event.target.value })} placeholder="مثلاً پایه دهم · کلاس ۱" /></label>
                <label className="form-span-2">نقش یا مسئولیت در پروژه<input name="role" value={studentDraft.role} onChange={(event) => setStudentDraft({ ...studentDraft, role: event.target.value })} placeholder="مثلاً پژوهش، نویسندگی، اجرا…" /></label>
                <div className="form-span-2"><span className="field-label">پادکست‌های مرتبط</span><div className="podcast-check-grid">{podcasts.map((podcast) => <label key={podcast.id} className="checkbox-line"><input type="checkbox" checked={studentDraft.podcastIds.includes(podcast.id)} onChange={(event) => setStudentDraft((current) => ({ ...current, podcastIds: event.target.checked ? [...current.podcastIds, podcast.id] : current.podcastIds.filter((id) => id !== podcast.id) }))} /> قسمت {podcast.number} · {podcast.title}</label>)}</div></div>
                <div className="form-actions form-span-2"><button className="button button--primary" type="submit" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره اطلاعات'} <Save size={16} /></button><button className="button button--ghost" type="button" onClick={() => { setEditingStudentId(null); setStudentDraft(emptyStudent) }}>پاک‌کردن فرم</button></div>
              </form>
            </section>
          </>}

          {tab === 'teachers' && <>
            <div className="admin-section-intro"><div><h2>معرفی دبیران</h2><p>اطلاعات متنی دبیر راهنما و سایر همراهان آموزشی پروژه.</p></div><span className="admin-counter">{teachers.length} دبیر</span></div>
            <div className="admin-record-list">{teachers.map((teacher) => <div className="admin-record" key={teacher.id}><div className="admin-record__avatar admin-record__avatar--teacher"><BookOpen size={19} /></div><div className="admin-record__body"><strong>{teacher.full_name}</strong><span>{teacher.title}</span></div><div className="admin-record__actions"><button className="icon-button" onClick={() => { setEditingTeacherId(teacher.id); setTeacherDraft({ full_name: teacher.full_name, title: teacher.title }) }} title="ویرایش"><Settings size={17} /></button><button className="icon-button icon-button--danger" onClick={() => void deleteTeacher(teacher)} title="حذف"><Trash2 size={17} /></button></div></div>)}</div>
            <section className="admin-editor"><div className="admin-editor__heading"><div><span className="eyebrow">TEACHER PROFILE</span><h3>{editingTeacherId ? 'ویرایش دبیر' : 'افزودن دبیر'}</h3></div>{editingTeacherId && <button className="text-button" onClick={() => { setEditingTeacherId(null); setTeacherDraft(emptyTeacher) }}><X size={15} /> لغو ویرایش</button>}</div>
              <form className="admin-form admin-form--grid" onSubmit={saveTeacher}><label>نام و نام خانوادگی<input required value={teacherDraft.full_name} onChange={(event) => setTeacherDraft({ ...teacherDraft, full_name: event.target.value })} /></label><label>عنوان یا سمت<input required value={teacherDraft.title} onChange={(event) => setTeacherDraft({ ...teacherDraft, title: event.target.value })} /></label><div className="form-actions form-span-2"><button className="button button--primary" disabled={busy} type="submit">ذخیره اطلاعات <Save size={16} /></button></div></form>
            </section>
          </>}

          {tab === 'settings' && <>
            <div className="admin-section-intro"><div><h2>هویت و اطلاعات مدرسه</h2><p>اطلاعات هویتی و متن معرفی که در بخش‌های مختلف سایت نمایش داده می‌شود.</p></div><span className="admin-counter">تنظیمات عمومی</span></div>
            <section className="admin-editor admin-editor--standalone"><div className="admin-editor__heading"><div><span className="eyebrow">SCHOOL IDENTITY</span><h3>تنظیمات وب‌سایت</h3></div></div>
              <form className="admin-form admin-form--grid" onSubmit={saveSettings}>
                <label className="form-span-2">نام مدرسه<input name="school_name" required defaultValue={settings.school_name} /></label>
                <label>سال تحصیلی<input name="school_year" required defaultValue={settings.school_year} placeholder="۱۴۰۵–۱۴۰۶" /></label>
                <label>دبیر راهنمای پروژه<select name="guide_teacher_id" defaultValue={settings.guide_teacher_id ?? ''}><option value="">انتخاب نشده</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}</select></label>
                <label className="form-span-2">متن معرفی پروژه<textarea name="intro_text" rows={6} required defaultValue={settings.intro_text} /></label>
                <label className="file-input-label form-span-2"><span><FileImage size={17} /> نشان رسمی سمپاد <small>PNG، JPG، WebP یا SVG · حداکثر ۵ مگابایت</small></span><input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" /><em>{settings.logo_path ? 'نشان بارگذاری‌شده حفظ می‌شود؛ انتخاب فایل جدید آن را جایگزین می‌کند.' : 'هنوز فایلی ثبت نشده؛ جایگاه خالی نشان در سایت نمایش داده می‌شود.'}</em></label>
                <div className="form-hint form-span-2"><ShieldCheck size={16} /> فقط فایل رسمی و تأییدشده نشان سمپاد را بارگذاری کنید. پروژه هیچ نشان ساختگی تولید نمی‌کند.</div>
                <div className="form-actions form-span-2"><button className="button button--primary" type="submit" disabled={busy}>{busy ? 'در حال ذخیره…' : 'ذخیره تنظیمات'} <Save size={16} /></button></div>
              </form>
            </section>
          </>}
          <div className="admin-preview-note"><LayoutDashboard size={17} /><span>برای مشاهده نتیجه، از گزینه «پیش‌نمایش سایت» استفاده کنید. تغییرات پس از ذخیره در نسخه عمومی نمایش داده می‌شوند.</span><ChevronLeft size={17} /></div>
        </div>
      </main>
    </div>
  )
}
