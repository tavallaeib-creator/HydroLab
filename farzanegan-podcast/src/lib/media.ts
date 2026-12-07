import { supabaseUrl } from './supabaseConfig'

export const MEDIA_BUCKETS = {
  audio: 'podcast-audio',
  covers: 'podcast-covers',
  school: 'school-assets',
} as const

export function publicAssetUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path) return null
  if (path.startsWith('/') || /^https?:\/\//i.test(path)) return path
  if (!supabaseUrl || supabaseUrl.includes('YOUR_PROJECT_ID')) return null

  const encodedPath = path.split('/').map((part) => encodeURIComponent(part)).join('/')
  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${encodedPath}`
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || !Number.isFinite(seconds)) return '—'
  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)
  return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)
  return `${minutes}:${String(remaining).padStart(2, '0')}`
}
