import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useProfile } from '../../hooks/useProfile'
import { playableTracks, useSound } from '../../hooks/useSound'
import { musicStore } from '../../lib/music'

const VOLUME = 0.35
const START_EVENTS = ['pointerdown', 'keydown', 'touchstart']

/** Plays the chosen background track on every page except the admin panel. Browsers block sound until the first click or key press, so it starts then. */
export default function MusicPlayer() {
  const { data: profile } = useProfile()
  const tracks = playableTracks(profile)
  const { soundEnabled, trackIndex } = useSound()
  const onAdmin = useLocation().pathname.startsWith('/admin')
  const audioRef = useRef(null)
  const track = tracks.length ? tracks[trackIndex % tracks.length] : null

  useEffect(() => {
    const audio = new Audio()
    audio.loop = true
    audio.volume = VOLUME
    audio.preload = 'none'
    const sync = () => musicStore.set({ playing: !audio.paused })
    audio.addEventListener('play', sync)
    audio.addEventListener('pause', sync)
    audioRef.current = audio
    return () => {
      audio.pause()
      audio.removeEventListener('play', sync)
      audio.removeEventListener('pause', sync)
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    if (!soundEnabled || !track || onAdmin) {
      audio.pause()
      return undefined
    }
    const src = new URL(track.url, window.location.href).href
    if (audio.src !== src) audio.src = src

    const start = () => audio.play().then(removeListeners, () => {})
    const removeListeners = () => START_EVENTS.forEach((e) => window.removeEventListener(e, start))
    audio.play().catch(() => START_EVENTS.forEach((e) => window.addEventListener(e, start, { once: true })))
    return removeListeners
  }, [soundEnabled, track, onAdmin])

  return null
}
