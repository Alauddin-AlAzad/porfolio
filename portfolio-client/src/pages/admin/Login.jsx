import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { adminApi } from '../../data/adminApi'
import { usingFakeApi } from '../../data/api'
import { inputClass } from '../../components/admin/formUtils'
import { NeedsServer } from '../../components/admin/AdminLayout'
import { PrimaryButton } from '../../components/admin/Editors'
import { usePageMeta } from '../../hooks/usePageMeta'

export default function Login() {
  usePageMeta({ title: 'Admin login', noindex: true })
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  if (usingFakeApi) return <NeedsServer />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const me = await adminApi.login(form)
      queryClient.setQueryData(['admin', 'me'], me)
      navigate(location.state?.from ?? '/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-page px-4 font-body">
      <Toaster position="top-center" richColors />
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg border border-border-default p-6">
        <h1 className="mb-5 font-heading text-section font-semibold text-text-strong dark:text-text-primary">Admin sign in</h1>
        <label className="mb-1.5 block text-label font-medium text-text-strong dark:text-text-primary" htmlFor="admin-email">
          Email
        </label>
        <input id="admin-email" type="email" autoComplete="username" required className={inputClass} value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="mb-1.5 mt-4 block text-label font-medium text-text-strong dark:text-text-primary" htmlFor="admin-password">
          Password
        </label>
        <input id="admin-password" type="password" autoComplete="current-password" required className={inputClass} value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="mt-3 text-label text-text-danger" role="alert">{error}</p>}
        <PrimaryButton type="submit" disabled={busy} className="mt-5 w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </PrimaryButton>
      </form>
    </div>
  )
}
