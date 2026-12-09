import { useEffect, useRef, useState } from 'react'
import { useStreams } from '../../hooks/useStreams'
import { cn } from '../../lib/cn'
import OutlineButton from '../ui/OutlineButton'
import SectionHeader from '../ui/SectionHeader'

const TRACK_COLORS = {
  v3a: 'border-stream-v3-a-border bg-stream-v3-a',
  v3b: 'border-stream-v3-b-border bg-stream-v3-b',
  v2: 'border-stream-v2-border bg-stream-v2',
  v1: 'border-stream-v1-border bg-stream-v1',
  a1: 'border-stream-a1-border bg-stream-a1',
}

function TrimHandle() {
  return (
    <span className="flex h-full w-3 shrink-0 items-center justify-center gap-[2px] sm:w-[18px]" aria-hidden="true">
      <span className="h-3.5 w-[2px] rounded-full bg-text-on-inverse/90" />
      <span className="h-3.5 w-[2px] rounded-full bg-text-on-inverse/90" />
    </span>
  )
}

function AudioWaveform() {
  return (
    <svg viewBox="0 0 180 32" preserveAspectRatio="none" className="h-full w-full flex-1" aria-hidden="true">
      <path
        d="M0 32 L4 14 L8 24 L12 8 L16 22 L20 12 L24 26 L28 6 L32 20 L36 10 L40 25 L44 15 L48 5 L52 22 L56 11 L60 27 L64 9 L68 19 L72 13 L76 24 L80 4 L84 21 L88 12 L92 26 L96 8 L100 18 L104 14 L108 23 L112 7 L116 20 L120 11 L124 25 L128 9 L132 22 L136 12 L140 26 L144 6 L148 19 L152 13 L156 24 L160 10 L164 21 L168 14 L172 25 L176 9 L180 32 Z"
        className="fill-stream-a1-border/75"
      />
    </svg>
  )
}

function VideoSlide({ video, index }) {
  const [imgError, setImgError] = useState(false)
  const isTrailer = index === 0
  const content = video.thumbnail && !imgError ? (
    <img
      src={video.thumbnail}
      alt={video.title}
      onError={() => setImgError(true)}
      className="size-full object-cover transition-all duration-700 group-hover:scale-[1.03] group-hover:brightness-50"
    />
  ) : (
    <div
      className={cn(
        'relative flex size-full flex-col justify-center overflow-hidden px-6 py-8 transition-all duration-700 group-hover:scale-[1.02] sm:px-14',
        isTrailer
          ? 'bg-bg-inverse text-text-on-inverse'
          : 'border border-border-default bg-bg-muted text-text-strong',
      )}
    >
      {isTrailer && (
        <svg
          viewBox="0 0 400 225"
          className="pointer-events-none absolute right-0 top-0 h-full w-3/4 opacity-20"
          fill="none"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="0.6">
            <rect x="160" y="30" width="180" height="160" rx="8" transform="rotate(24 250 110)" />
            <rect x="190" y="55" width="120" height="110" rx="4" transform="rotate(24 250 110)" />
            <line x1="120" y1="110" x2="380" y2="110" />
            <line x1="250" y1="10" x2="250" y2="215" />
          </g>
        </svg>
      )}
      <div className="relative z-10 max-w-2xl">
        <div className="flex items-center gap-3">
          <span className="font-mono text-label tracking-[0.25em] uppercase opacity-75">
            {video.label ? 'Series' : `Stream 0${index + 1}`}
          </span>
          <span className="h-px w-16 bg-current opacity-35 sm:w-24" aria-hidden="true" />
        </div>
        <h3 className="mt-3 font-heading text-section font-semibold sm:text-display">
          {video.title}
        </h3>
        {video.label && (
          <p className="mt-4 font-mono text-body tracking-[0.2em] uppercase opacity-80">
            [Trailer]
          </p>
        )}
      </div>
    </div>
  )

  return (
    <a
      href={video.url || undefined}
      target={video.url ? '_blank' : undefined}
      rel={video.url ? 'noreferrer' : undefined}
      aria-disabled={!video.url || undefined}
      className={cn(
        'group relative block h-full w-full shrink-0 overflow-hidden rounded-lg',
        !video.url && 'cursor-default',
      )}
    >
      {content}
      {video.duration && (
        <span className="absolute bottom-3 right-3 z-10 rounded bg-bg-inverse/70 px-2 py-0.5 font-mono text-label text-text-on-inverse sm:bottom-6 sm:right-6">
          {video.duration}
        </span>
      )}
    </a>
  )
}

function TimelineClip({ variant, label, onSelect, children }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={label}
      className={cn(
        'flex h-full flex-1 items-center justify-between overflow-hidden rounded-lg border-2 text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-border-strong',
        TRACK_COLORS[variant],
      )}
    >
      <TrimHandle />
      <span className="min-w-0 flex-1 overflow-hidden bg-bg-inverse/20 px-1.5 py-0.5">
        <span className="block truncate text-center font-mono text-caption text-text-on-inverse">
          {children}
        </span>
      </span>
      <TrimHandle />
    </button>
  )
}

export default function Streams() {
  const { data: streams } = useStreams()
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timelineRef = useRef(null)
  const draggingRef = useRef(false)

  const videos = streams?.videos ?? []

  useEffect(() => {
    if (!playing) return undefined
    let frameId = 0
    let last = performance.now()
    const durationMs = 14000

    const tick = (now) => {
      const dt = now - last
      last = now
      setProgress((prev) => {
        const next = prev + dt / durationMs
        return next >= 1 ? 0 : next
      })
      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frameId)
  }, [playing])

  if (!videos.length) return null

  const updateFromClientX = (clientX) => {
    const el = timelineRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const trackLeft = rect.left + 40
    const trackWidth = Math.max(1, rect.width - 40)
    const next = Math.min(1, Math.max(0, (clientX - trackLeft) / trackWidth))
    setProgress(next)
  }

  const onPointerDown = (event) => {
    draggingRef.current = true
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setPlaying(false)
    updateFromClientX(event.clientX)
  }

  const onPointerMove = (event) => {
    if (!draggingRef.current) return
    updateFromClientX(event.clientX)
  }

  const onPointerUp = () => {
    draggingRef.current = false
  }

  const jumpToVideo = (index) => {
    setPlaying(false)
    const maxIndex = Math.max(1, videos.length - 1)
    setProgress(index / maxIndex)
  }

  // Slide width includes gap-2 (8px) between frames.
  const slideOffsetPct = progress * Math.max(0, videos.length - 1) * 100

  return (
    <section className="w-full px-3 pt-10">
      <SectionHeader
        eyebrow="The Tech"
        title="Streams"
        className="pt-0"
        action={
          <OutlineButton
            href={streams?.channelUrl || undefined}
            target={streams?.channelUrl ? '_blank' : undefined}
            rel={streams?.channelUrl ? 'noreferrer' : undefined}
          >
            View full channel
          </OutlineButton>
        }
      />

      <div className="mt-6">
        <div className="relative mb-2 aspect-video w-full overflow-hidden rounded-sm">
          <div
            className={cn(
              'flex h-full w-full will-change-transform',
              !playing && 'transition-transform duration-150 ease-out',
            )}
            style={{ transform: `translate3d(-${slideOffsetPct}%, 0, 0)` }}
          >
            {videos.map((video, index) => (
              <VideoSlide key={video.id} video={video} index={index} />
            ))}
          </div>
        </div>

        <div ref={timelineRef} className="relative flex w-full flex-col overflow-hidden select-none">
          {/* Playhead line + drag handle */}
          <div
            className="pointer-events-none absolute inset-y-0 z-20"
            style={{ left: `calc(40px + ${progress} * (100% - 40px))` }}
          >
            <span
              className="absolute top-0 -translate-x-1/2 border-x-[6px] border-t-[9px] border-x-transparent border-t-stream-playhead"
              aria-hidden="true"
            />
            <span className="block h-full w-px bg-stream-playhead" aria-hidden="true" />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Timeline playhead"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') setProgress((p) => Math.min(1, p + 0.05))
                if (event.key === 'ArrowLeft') setProgress((p) => Math.max(0, p - 0.05))
              }}
              className="pointer-events-auto absolute inset-y-0 -left-2 w-4 cursor-ew-resize touch-none"
            />
          </div>

          {/* Ruler */}
          <div className="relative flex h-6 border-t border-stream-track-border">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause timeline' : 'Play timeline'}
              className="z-10 flex h-full w-10 shrink-0 items-center justify-center border-r border-stream-track-border bg-stream-track-bg text-text-secondary transition-colors hover:text-text-strong"
            >
              {playing ? (
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-3 w-[3px] rounded-sm bg-current" />
                  <span className="h-3 w-[3px] rounded-sm bg-current" />
                </span>
              ) : (
                <span
                  className="ml-0.5 border-y-[5px] border-l-[8px] border-y-transparent border-l-current"
                  aria-hidden="true"
                />
              )}
            </button>
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              className="bg-stream-ruler flex-1 cursor-ew-resize"
            />
          </div>

          {/* V3 */}
          <div className="flex h-12 border-t border-stream-track-border">
            <span className="flex h-full w-10 shrink-0 items-center justify-center border-r border-stream-track-border bg-stream-track-bg font-sans text-label text-text-muted dark:text-text-subtle">
              V3
            </span>
            <div className="bg-stream-hatch flex flex-1 items-center gap-1 p-1">
              <TimelineClip
                variant="v3a"
                label={`Jump to ${videos[0]?.title ?? 'Video 1'}`}
                onSelect={() => jumpToVideo(0)}
              >
                {videos[0]?.title}
              </TimelineClip>
              <div className="hidden flex-1 sm:block" />
              {videos[3] && (
                <TimelineClip
                  variant="v3b"
                  label={`Jump to ${videos[3].title}`}
                  onSelect={() => jumpToVideo(3)}
                >
                  {videos[3].title}
                </TimelineClip>
              )}
            </div>
          </div>

          {/* V2 */}
          <div className="flex h-12 border-t border-stream-track-border">
            <span className="flex h-full w-10 shrink-0 items-center justify-center border-r border-stream-track-border bg-stream-track-bg font-sans text-label text-text-muted dark:text-text-subtle">
              V2
            </span>
            <div className="bg-stream-hatch flex flex-1 items-center gap-1 p-1">
              <div className="w-[20%] shrink-0" />
              {videos[1] && (
                <TimelineClip
                  variant="v2"
                  label={`Jump to ${videos[1].title}`}
                  onSelect={() => jumpToVideo(1)}
                >
                  {videos[1].title}
                </TimelineClip>
              )}
              <div className="flex-1" />
            </div>
          </div>

          {/* V1 */}
          <div className="flex h-12 border-t border-stream-track-border">
            <span className="flex h-full w-10 shrink-0 items-center justify-center border-r border-stream-track-border bg-stream-track-bg font-sans text-label text-text-muted dark:text-text-subtle">
              V1
            </span>
            <div className="bg-stream-hatch flex flex-1 items-center gap-1 p-1">
              <div className="w-[50%] shrink-0" />
              {videos[2] && (
                <TimelineClip
                  variant="v1"
                  label={`Jump to ${videos[2].title}`}
                  onSelect={() => jumpToVideo(2)}
                >
                  {videos[2].title}
                </TimelineClip>
              )}
            </div>
          </div>

          {/* A1 */}
          <div className="flex h-12 border-y border-stream-track-border">
            <span className="flex h-full w-10 shrink-0 items-center justify-center border-r border-stream-track-border bg-stream-track-bg font-sans text-label text-text-muted dark:text-text-subtle">
              A1
            </span>
            <div className="bg-stream-hatch flex flex-1 items-center gap-1 p-1">
              {[0, 1, 2].map((clip) => (
                <div
                  key={clip}
                  className={cn(
                    'flex h-full flex-1 items-center justify-between overflow-hidden rounded-lg border-2',
                    TRACK_COLORS.a1,
                  )}
                >
                  <TrimHandle />
                  <AudioWaveform />
                  <TrimHandle />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
