// The old sound toggle saved 'off' for everyone, so the music choice uses a new key.
const SOUND_KEY = 'music-enabled'
const TRACK_KEY = 'music-track'

const read = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage can be blocked; the choice then lasts for this visit only */
  }
}

let state = {
  enabled: typeof window === 'undefined' ? false : read(SOUND_KEY) !== 'off',
  trackIndex: Number(read(TRACK_KEY)) || 0,
  playing: false,
}
const listeners = new Set()

export const musicStore = {
  get: () => state,
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  set(patch) {
    state = { ...state, ...patch }
    if ('enabled' in patch) write(SOUND_KEY, state.enabled ? 'on' : 'off')
    if ('trackIndex' in patch) write(TRACK_KEY, String(state.trackIndex))
    listeners.forEach((l) => l())
  },
}

export const isPlayableUrl = (url) => typeof url === 'string' && /^(https?:\/\/|\/)/.test(url.trim())
