import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { sampleData } from '../lib/samples'
import { isSupabaseConfigured } from '../lib/supabaseConfig'
import type { SiteData } from '../types'

type SiteDataContextValue = {
  data: SiteData
  loading: boolean
  usingSampleData: boolean
  refresh: () => Promise<void>
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null)

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(sampleData)
  const [loading, setLoading] = useState(true)
  const [usingSampleData, setUsingSampleData] = useState(true)
  const refreshVersion = useRef(0)

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current
    if (!isSupabaseConfigured) {
      setData(sampleData)
      setUsingSampleData(true)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      // Load the database SDK only when this project is configured for live content.
      const { supabase } = await import('../lib/supabase')
      if (!supabase) throw new Error('اتصال پایگاه داده تنظیم نشده است.')
      const [podcastsResult, studentsResult, teachersResult, settingsResult, relationsResult, teacherRelationsResult] = await Promise.all([
        supabase.from('podcasts').select('id, slug, number, title, summary, description, cover_path, audio_path, duration_seconds, position, is_published').eq('is_published', true).order('position'),
        supabase.from('students').select('id, full_name, class_name, role').order('full_name'),
        supabase.from('teachers').select('id, full_name, title').order('full_name'),
        supabase.from('school_settings').select('id, school_name, guide_teacher_id, school_year, intro_text, logo_path').eq('id', 1).maybeSingle(),
        supabase.from('podcast_students').select('podcast_id, student_id'),
        supabase.from('podcast_teachers').select('podcast_id, teacher_id'),
      ])
      const firstError = [podcastsResult, studentsResult, teachersResult, settingsResult, relationsResult, teacherRelationsResult].find((item) => item.error)?.error
      if (firstError) throw firstError

      const relations = (relationsResult.data ?? []) as Array<{ podcast_id: string; student_id: string }>
      const teacherRelations = (teacherRelationsResult.data ?? []) as Array<{ podcast_id: string; teacher_id: string }>
      const studentsById = new Map<string, string[]>()
      const teachersByPodcast = new Map<string, string[]>()
      for (const relation of relations) {
        const ids = studentsById.get(relation.student_id) ?? []
        ids.push(relation.podcast_id)
        studentsById.set(relation.student_id, ids)
      }
      for (const relation of teacherRelations) {
        const ids = teachersByPodcast.get(relation.podcast_id) ?? []
        ids.push(relation.teacher_id)
        teachersByPodcast.set(relation.podcast_id, ids)
      }
      const podcasts = (podcastsResult.data ?? []).map((podcast) => ({
        ...podcast,
        teacherIds: teachersByPodcast.get(podcast.id) ?? [],
      }))
      const rawStudents = (studentsResult.data ?? []) as Array<{ id: string; full_name: string; class_name: string; role: string | null }>
      const students = rawStudents.map((student) => ({
        ...student,
        podcastIds: studentsById.get(student.id) ?? [],
      }))
      const defaults = sampleData.settings
      if (version !== refreshVersion.current) return
      setData({
        podcasts,
        students,
        teachers: teachersResult.data ?? [],
        settings: settingsResult.data ?? defaults,
      })
      setUsingSampleData(false)
    } catch (error) {
      if (version !== refreshVersion.current) return
      console.error('Loading site content failed:', error)
      setData(sampleData)
      setUsingSampleData(true)
    } finally {
      if (version === refreshVersion.current) setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  const value = useMemo(() => ({ data, loading, usingSampleData, refresh }), [data, loading, usingSampleData, refresh])
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}

export function useSiteData() {
  const context = useContext(SiteDataContext)
  if (!context) throw new Error('useSiteData must be used within SiteDataProvider')
  return context
}
