import { useCallback, useSyncExternalStore } from 'react'
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '../lib/sound'

/** Sound on/off (off by default), shared by every toggle and saved in localStorage. Turning it on plays the site's music. */
export function useSound() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false)
  const toggleSound = useCallback(() => setSoundEnabled(!isSoundEnabled()), [])
  return { soundEnabled: enabled, setSoundEnabled, toggleSound }
}
