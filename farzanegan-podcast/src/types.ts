export type Podcast = {
  id: string
  slug: string
  number: number
  title: string
  summary: string
  description: string
  cover_path: string | null
  audio_path: string | null
  duration_seconds: number | null
  position: number
  is_published: boolean
  teacherIds: string[]
  created_at?: string
  updated_at?: string
}

export type Student = {
  id: string
  full_name: string
  class_name: string
  role: string | null
  podcastIds: string[]
}

export type Teacher = {
  id: string
  full_name: string
  title: string
}

export type SchoolSettings = {
  id: number
  school_name: string
  guide_teacher_id: string | null
  school_year: string
  intro_text: string
  logo_path: string | null
}

export type SiteData = {
  podcasts: Podcast[]
  students: Student[]
  teachers: Teacher[]
  settings: SchoolSettings
}
