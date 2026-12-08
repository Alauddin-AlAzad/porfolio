import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL?.trim() || ''

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Return the response body directly so callers get data, not the axios envelope.
apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err),
)
