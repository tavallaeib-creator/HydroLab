import { useId } from 'react'

type Props = { number: number; title: string; variant?: number; large?: boolean; imageUrl?: string | null }

const palettes = [
  { base: '#12243d', accent: '#87c9ca', second: '#d9e8e5' },
  { base: '#20334a', accent: '#d3b88c', second: '#ecdfc7' },
  { base: '#172d3a', accent: '#91b8cb', second: '#d7e4ea' },
]

export function PodcastArtwork({ number, title, variant = 0, large = false, imageUrl }: Props) {
  const colors = palettes[variant % palettes.length]
  const patternId = `art-grid-${useId().replace(/:/g, '')}`
  if (imageUrl) return <div className={`podcast-art ${large ? 'podcast-art--large' : ''}`}><img src={imageUrl} alt={`کاور ${title}`} loading={large ? 'eager' : 'lazy'} decoding="async" fetchPriority={large ? 'high' : 'auto'} /></div>
  return (
    <div className={`podcast-art podcast-art--v${variant % 3} ${large ? 'podcast-art--large' : ''}`} style={{ background: colors.base }}>
      <svg viewBox="0 0 640 420" role="img" aria-label={`طرح گرافیکی ${title}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="white" strokeOpacity=".08" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="420" fill={colors.base} />
        <rect width="640" height="420" fill={`url(#${patternId})`} />
        <circle cx="510" cy="92" r="116" fill="none" stroke={colors.accent} strokeOpacity=".65" strokeWidth="1.5" />
        <circle cx="510" cy="92" r="88" fill="none" stroke={colors.accent} strokeOpacity=".35" strokeWidth="1" />
        <circle cx="510" cy="92" r="59" fill="none" stroke={colors.accent} strokeOpacity=".24" strokeWidth="1" />
        <path d="M0 292 C 86 292, 90 186, 152 186 S 214 330, 275 330 S 348 120, 410 120 S 465 286, 520 286 S 572 224, 640 224" fill="none" stroke={colors.accent} strokeWidth="2.2" strokeOpacity=".85" />
        <path d="M0 310 C 86 310, 90 218, 152 218 S 214 350, 275 350 S 348 152, 410 152 S 465 310, 520 310 S 572 248, 640 248" fill="none" stroke={colors.second} strokeWidth="1" strokeOpacity=".38" />
        <path d="M0 0 H640 V420 H0 Z" fill="none" stroke="white" strokeOpacity=".1" strokeWidth="1" />
        <text x="52" y="76" fill={colors.second} fontSize="16" letterSpacing="4" fontFamily="sans-serif">FARZANEGAN · AUDIO SERIES</text>
        <text x="52" y="165" fill="white" fontSize="76" fontWeight="600" fontFamily="sans-serif">0{number}</text>
        <line x1="54" y1="190" x2="184" y2="190" stroke={colors.accent} strokeWidth="3" />
        <text x="54" y="365" fill="white" fontSize="25" fontWeight="500" fontFamily="sans-serif">روایت صداها</text>
        <text x="588" y="385" fill={colors.accent} fontSize="13" textAnchor="end" fontFamily="sans-serif">FARZANEGAN / AUDIO</text>
      </svg>
      <div className="podcast-art__label"><span>قسمت {number}</span><strong>{title}</strong></div>
    </div>
  )
}
