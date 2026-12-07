import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('YOUR_PROJECT_ID') && !supabaseAnonKey.includes('YOUR_SUPABASE'),
)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export const MEDIA_BUCKETS = {
  audio: 'podcast-audio',
  covers: 'podcast-covers',
  school: 'school-assets',
} as const

export function publicAssetUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path) return null
  // Bundled public assets (for example the initial podcast) work before Supabase is connected.
  if (path.startsWith('/') || /^https?:\/\//i.test(path)) return path
  if (!supabase) return null
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || !Number.isFinite(seconds)) return '—'
  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)
  return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export async function readAudioDuration(file: File): Promise<number | null> {
  const objectUrl = URL.createObjectURL(file)
  try {
    return await new Promise<number | null>((resolve) => {
      const audio = new Audio()
      const finish = (value: number | null) => {
        audio.removeAttribute('src')
        audio.load()
        resolve(value)
      }
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) && audio.duration > 0 ? Math.round(audio.duration) : null)
      audio.onerror = () => finish(null)
      audio.src = objectUrl
    })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function uploadMedia(
  file: File,
  kind: 'audio' | 'cover' | 'school',
): Promise<string> {
  if (!supabase) throw new Error('اتصال Supabase هنوز تنظیم نشده است.')
  const limits = { audio: 100 * 1024 * 1024, cover: 8 * 1024 * 1024, school: 5 * 1024 * 1024 }
  const allowed: Record<typeof kind, string[]> = {
    audio: ['audio/mpeg', 'audio/mp3'],
    cover: ['image/jpeg', 'image/png', 'image/webp'],
    school: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
  }
  if (!allowed[kind].includes(file.type)) throw new Error('نوع فایل انتخاب‌شده مجاز نیست.')
  if (file.size > limits[kind]) throw new Error(`حجم فایل از حد مجاز (${kind === 'audio' ? '۱۰۰' : kind === 'cover' ? '۸' : '۵'} مگابایت) بیشتر است.`)
  const extension = file.name.split('.').pop()?.toLowerCase() || (kind === 'audio' ? 'mp3' : 'webp')
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`
  const bucket = kind === 'audio' ? MEDIA_BUCKETS.audio : kind === 'cover' ? MEDIA_BUCKETS.covers : MEDIA_BUCKETS.school
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '31536000', upsert: false, contentType: file.type,
  })
  if (error) throw error
  return path
}

export async function removeMedia(bucket: string, path: string | null | undefined): Promise<void> {
  if (!supabase || !path || path.startsWith('/') || /^https?:\/\//i.test(path)) return
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) console.warn('Could not remove the previous media file:', error.message)
}
