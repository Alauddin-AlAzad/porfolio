import axios from 'axios'
import { API_URL } from './apiClient'

// Admin calls send the login cookie and get back the server's `data`.
export const adminClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

adminClient.interceptors.response.use(
  (res) => res.data?.data,
  (error) => {
    const body = error.response?.data
    const wrapped = new Error(body?.message || error.message || 'Something went wrong')
    wrapped.status = error.response?.status
    wrapped.errors = body?.errors
    return Promise.reject(wrapped)
  },
)
