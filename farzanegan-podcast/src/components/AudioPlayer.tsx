import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { formatTime } from '../lib/supabase'

type Props = { src: string | null; duration?: number | null; compact?: boolean }

export function AudioPlayer({ src, duration, compact = false }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [length, setLength] = useState(duration ?? 0)
  const [volume, setVolume] = useState(0.82)
  const [muted, setMuted] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
    audio.muted = muted
  }, [volume, muted])

  useEffect(() => {
    setPlaying(false)
    setCurrent(0)
    setLength(duration ?? 0)
    setFailed(false)
  }, [src, duration])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio || !src) return
    if (audio.paused) {
      try { setFailed(false); await audio.play(); setPlaying(true) }
      catch (error) { setFailed(true); console.error('Audio playback failed:', error) }
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  if (!src) return (
    <div className={`audio-unavailable ${compact ? 'audio-unavailable--compact' : ''}`}>
      <span className="audio-unavailable__dot" />
      <span>فایل صوتی به‌زودی منتشر می‌شود</span>
    </div>
  )

  return (
    <div className={`audio-player ${compact ? 'audio-player--compact' : ''}`}>
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration || duration || 0)}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => { setFailed(false); setPlaying(true) }}
        onError={() => { setFailed(true); setPlaying(false) }}
      />
      <button type="button" className="audio-player__toggle" onClick={() => void toggle()} aria-label={playing ? 'توقف' : 'پخش'}>
        {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
      <div className="audio-player__main">
        <input
          aria-label="موقعیت پخش"
          className="audio-player__seek"
          type="range" min="0" max={length || 1} step="0.1" value={Math.min(current, length || 0)}
          onChange={(event) => {
            const next = Number(event.target.value)
            if (audioRef.current) audioRef.current.currentTime = next
            setCurrent(next)
          }}
          style={{ '--progress': `${length ? (current / length) * 100 : 0}%` } as CSSProperties & { '--progress': string }}
        />
        <div className="audio-player__times"><span>{formatTime(current)}</span><span>{formatTime(length)}</span></div>
      </div>
      {failed && <span className="audio-player__error" role="status">بارگذاری فایل صوتی ناموفق بود؛ دوباره تلاش کنید.</span>}
      <div className="audio-player__volume">
        <button type="button" aria-label={muted ? 'فعال‌کردن صدا' : 'بی‌صدا'} onClick={() => setMuted((value) => !value)}>
          {muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
        <input aria-label="تنظیم صدا" type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume} onChange={(event) => { setVolume(Number(event.target.value)); setMuted(false) }} />
      </div>
    </div>
  )
}
