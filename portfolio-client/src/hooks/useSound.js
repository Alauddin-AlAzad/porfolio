import { useCallback, useSyncExternalStore } from 'react'
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '../lib/sound'

/** Sound on/off, off at the start of every visit and shared by every toggle. Turning it on plays the site's music. */
export function useSound() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false)
  const toggleSound = useCallback(() => setSoundEnabled(!isSoundEnabled()), [])
  return { soundEnabled: enabled, setSoundEnabled, toggleSound }
}
