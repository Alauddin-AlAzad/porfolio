import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { useProfile } from '../../hooks/useProfile'
import { playableTracks, useSound } from '../../hooks/useSound'
import { MusicListIcon } from '../ui/icons'

/** Header button that lists the background tracks; picking one plays it. Hidden when there is only one track. */
export default function MusicMenu({ buttonClassName }) {
  const { data: profile } = useProfile()
  const tracks = playableTracks(profile)
  const { soundEnabled, playing, trackIndex, selectTrack } = useSound()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (tracks.length < 2) return null
  const current = trackIndex % tracks.length

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label="Choose background music"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(buttonClassName, 'p-2')}
      >
        <MusicListIcon className="size-4" />
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute right-0 top-10 z-40 min-w-44 rounded-lg border border-border-default bg-bg-page p-1 shadow-lg dark:border-banner-radial-dark"
        >
          {tracks.map((t, i) => {
            const active = i === current && soundEnabled
            return (
              <li key={`${t.title}-${i}`}>
                <button
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => {
                    selectTrack(i)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left font-body text-body transition-colors duration-150',
                    active ? 'text-text-strong' : 'text-text-muted hover:text-text-strong',
                    'hover:bg-bg-muted/60 dark:hover:bg-banner-radial-dark/50',
                  )}
                >
                  {t.title}
                  {active && <span className="text-label text-text-eyebrow">{playing ? 'Playing' : 'Selected'}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
