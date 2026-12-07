import { publicAssetUrl, MEDIA_BUCKETS } from '../lib/supabase'

type BrandMarkProps = { logoPath?: string | null; compact?: boolean }

export function BrandMark({ logoPath, compact = false }: BrandMarkProps) {
  // Prefer a logo uploaded by the site administrator; otherwise use the supplied official Sampad mark.
  const logoUrl = publicAssetUrl(MEDIA_BUCKETS.school, logoPath) || '/sampad-logo.webp'
  return (
    <div className={`brand-mark ${compact ? 'brand-mark--compact' : ''}`} aria-label="نشان مدرسه">
      <img src={logoUrl} alt="نشان رسمی سازمان ملی پرورش استعدادهای درخشان (سمپاد)" />
    </div>
  )
}
