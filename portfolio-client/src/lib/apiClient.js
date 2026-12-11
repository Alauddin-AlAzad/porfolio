import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL?.trim() || ''

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

const LOCAL_URL = /^(https?:)?\/\/(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?(\/|$)|^\/src\//i

const onLocalPage =
  typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)

/**
 * Data saved from a dev machine can hold links like
 * http://localhost:5173/src/assets/... that only work there. On the live
 * site those links fail (browsers block loopback requests), so treat them as
 * missing and let each component show its normal fallback.
 */
export function dropLocalUrls(value) {
  if (onLocalPage) return value
  if (typeof value === 'string') return LOCAL_URL.test(value.trim()) ? null : value
  if (Array.isArray(value)) return value.map(dropLocalUrls)
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = dropLocalUrls(v)
    return out
  }
  return value
}

// Return the response body directly so callers get data, not the axios envelope.
apiClient.interceptors.response.use(
  (res) => dropLocalUrls(res.data),
  (err) => Promise.reject(err),
)
