import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'sound'

/** Sound on/off preference (off by default), saved in localStorage. No audio is played yet. */
export function useSound() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem(STORAGE_KEY) === 'on'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  }, [enabled])

  const toggleSound = useCallback(() => setEnabled((v) => !v), [])
  return { soundEnabled: enabled, setSoundEnabled: setEnabled, toggleSound }
}
