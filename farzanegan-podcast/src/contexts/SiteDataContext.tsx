import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sampleData } from '../lib/samples'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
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

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setData(sampleData)
      setUsingSampleData(true)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [podcastsResult, studentsResult, teachersResult, settingsResult, relationsResult, teacherRelationsResult] = await Promise.all([
        supabase.from('podcasts').select('*').eq('is_published', true).order('position'),
        supabase.from('students').select('*').order('full_name'),
        supabase.from('teachers').select('*').order('full_name'),
        supabase.from('school_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('podcast_students').select('podcast_id, student_id'),
        supabase.from('podcast_teachers').select('podcast_id, teacher_id'),
      ])
      const firstError = [podcastsResult, studentsResult, teachersResult, settingsResult, relationsResult, teacherRelationsResult].find((item) => item.error)?.error
      if (firstError) throw firstError

      const relations = (relationsResult.data ?? []) as Array<{ podcast_id: string; student_id: string }>
      const teacherRelations = (teacherRelationsResult.data ?? []) as Array<{ podcast_id: string; teacher_id: string }>
      const podcasts = (podcastsResult.data ?? []).map((podcast) => ({
        ...podcast,
        teacherIds: teacherRelations.filter((relation) => relation.podcast_id === podcast.id).map((relation) => relation.teacher_id),
      }))
      const rawStudents = (studentsResult.data ?? []) as Array<{ id: string; full_name: string; class_name: string; role: string | null }>
      const students = rawStudents.map((student) => ({
        ...student,
        podcastIds: relations.filter((relation) => relation.student_id === student.id).map((relation) => relation.podcast_id),
      }))
      const defaults = sampleData.settings
      setData({
        podcasts,
        students,
        teachers: teachersResult.data ?? [],
        settings: settingsResult.data ?? defaults,
      })
      setUsingSampleData(false)
    } catch (error) {
      console.error('Loading site content failed:', error)
      setData(sampleData)
      setUsingSampleData(true)
    } finally {
      setLoading(false)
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
