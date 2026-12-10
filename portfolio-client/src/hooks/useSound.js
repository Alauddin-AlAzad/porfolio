import { useCallback, useSyncExternalStore } from 'react'
import { isPlayableUrl, musicStore } from '../lib/music'

/** Background music on/off (on by default) and the chosen track, saved in localStorage. */
export function useSound() {
  const state = useSyncExternalStore(musicStore.subscribe, musicStore.get, musicStore.get)
  const toggleSound = useCallback(() => musicStore.set({ enabled: !musicStore.get().enabled }), [])
  const selectTrack = useCallback((trackIndex) => musicStore.set({ trackIndex, enabled: true }), [])
  return {
    soundEnabled: state.enabled,
    playing: state.playing,
    trackIndex: state.trackIndex,
    toggleSound,
    selectTrack,
  }
}

export const playableTracks = (profile) => (profile?.music ?? []).filter((t) => t?.title && isPlayableUrl(t.url))
