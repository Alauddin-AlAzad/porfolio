// Site sound: a soft background tune and a short click on buttons and links.
// Everything is made with the Web Audio API at run time, so there are no audio files.
// Sound is off on every visit until the visitor turns it on; the setting isn't remembered.
// Browsers only let a page start sound after a click or key press, which the toggle is.

const OLD_KEY = 'sound'
// Phone speakers can't play the low notes and the quiet mix that sound fine on a laptop,
// so on touch devices the tune is played an octave higher, brighter and louder.
const PHONE = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches
const MUSIC_VOLUME = PHONE ? 0.5 : 0.16
const CLICK_VOLUME = 0.12
const OCTAVE_SHIFT = PHONE ? 12 : 0

// A slow four-chord loop (Am, F, C, G), two bars each at 76 bpm, with a gentle arpeggio on top
const BEAT = 60 / 76
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 55, 60],
  [55, 59, 62],
]
const ARPEGGIO = [0, 1, 2, 1, 2, 1, 0, 2]

const listeners = new Set()
let enabled = false
let ctx = null
let master = null
let musicBus = null
let scheduler = 0
let nextBarTime = 0
let bar = 0

const midiToHz = (note) => 440 * 2 ** ((note + OCTAVE_SHIFT - 69) / 12)

function audio() {
  if (ctx) return ctx
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  // iPhone: play as media, so the silent switch doesn't mute the music (Safari 17+)
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch {
    // Not supported; nothing to set
  }
  ctx = new AudioContextClass()
  master = ctx.createGain()
  master.gain.value = 1
  master.connect(ctx.destination)
  // Music runs through a soft low-pass filter and a short echo for some space
  musicBus = ctx.createGain()
  musicBus.gain.value = 0
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = PHONE ? 4200 : 1800
  const delay = ctx.createDelay(1)
  delay.delayTime.value = BEAT * 0.75
  const feedback = ctx.createGain()
  feedback.gain.value = 0.28
  musicBus.connect(filter)
  filter.connect(master)
  filter.connect(delay)
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(master)
  return ctx
}

function note(freq, start, length, { type = 'sine', gain = 0.2, attack = 0.02, release = 0.4, destination = musicBus } = {}) {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  env.gain.setValueAtTime(0, start)
  env.gain.linearRampToValueAtTime(gain, start + attack)
  env.gain.setTargetAtTime(0, start + length, release / 4)
  osc.connect(env)
  env.connect(destination)
  osc.start(start)
  osc.stop(start + length + release + 0.1)
}

function scheduleBar(time) {
  const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length]
  // Pad: the chord held for the bar, an octave lower root underneath
  chord.forEach((n) => note(midiToHz(n), time, BEAT * 3.8, { type: 'triangle', gain: 0.05, attack: 0.6, release: 1.2 }))
  note(midiToHz(chord[0] - 12), time, BEAT * 3.8, { gain: 0.08, attack: 0.3, release: 1 })
  // Arpeggio in eighth notes, an octave up
  ARPEGGIO.forEach((step, i) => note(midiToHz(chord[step] + 12), time + i * (BEAT / 2), BEAT * 0.4, { gain: 0.045, attack: 0.01, release: 0.5 }))
  bar += 1
}

function startMusic() {
  if (!audio() || scheduler) return
  nextBarTime = ctx.currentTime + 0.1
  const tick = () => {
    while (nextBarTime < ctx.currentTime + 1.5) {
      scheduleBar(nextBarTime)
      nextBarTime += BEAT * 4
    }
  }
  tick()
  scheduler = window.setInterval(tick, 400)
  musicBus.gain.cancelScheduledValues(ctx.currentTime)
  musicBus.gain.setTargetAtTime(MUSIC_VOLUME, ctx.currentTime, 0.6)
}

function stopMusic() {
  if (!ctx) return
  window.clearInterval(scheduler)
  scheduler = 0
  musicBus.gain.cancelScheduledValues(ctx.currentTime)
  musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
}

// Mobile browsers (iOS above all) only start audio from a tap, click or key press,
// and sometimes stay silent until a sound is played inside that same event.
function resume() {
  if (ctx.state !== 'running') {
    ctx.resume().catch(() => {})
    const silent = ctx.createBufferSource()
    silent.buffer = ctx.createBuffer(1, 1, 22050)
    silent.connect(ctx.destination)
    silent.start(0)
  }
}

// Starts sound if it is on; called from a click, tap or key press, which browsers require
function wake() {
  if (!enabled || !audio()) return
  resume()
  startMusic()
}

export function playClick() {
  if (!enabled || !audio()) return
  resume()
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1250, now)
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.06)
  env.gain.setValueAtTime(CLICK_VOLUME, now)
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
  osc.connect(env)
  env.connect(master)
  osc.start(now)
  osc.stop(now + 0.1)
}

export function isSoundEnabled() {
  return enabled
}

export function setSoundEnabled(next) {
  enabled = Boolean(next)
  if (enabled) wake()
  else stopMusic()
  listeners.forEach((listener) => listener())
}

export function subscribeSound(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// One page-wide listener: every button or link press gives a click while sound is on
let installed = false
export function installSound() {
  if (installed || typeof document === 'undefined') return
  installed = true
  try {
    // Older versions saved the setting; clear it so it can't come back
    window.localStorage.removeItem(OLD_KEY)
  } catch {
    // Storage can be blocked; nothing to clear then
  }
  document.addEventListener(
    'pointerdown',
    (event) => {
      wake()
      if (event.target instanceof Element && event.target.closest('button, a, [role="button"]')) playClick()
    },
    { capture: true },
  )
  document.addEventListener('keydown', wake, { capture: true })
  // On phones a touch's pointerdown doesn't count as a user gesture; touchend and click do
  document.addEventListener('touchend', wake, { capture: true, passive: true })
  document.addEventListener('click', wake, { capture: true })
  // iOS pauses audio when the tab is hidden or a call comes in; pick it back up on return
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && enabled && ctx && ctx.state !== 'running') ctx.resume().catch(() => {})
  })
}
