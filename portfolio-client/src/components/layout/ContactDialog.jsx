import { useEffect, useId, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../../data/api'
import Button from '../ui/Button'

const EMPTY = { name: '', email: '', message: '' }
const fieldClass =
  'w-full rounded-md border border-border-default bg-bg-page px-3 py-2 font-body text-body text-text-strong placeholder:text-text-subtle focus:border-border-strong focus:outline-none dark:text-text-primary'

/** "Let's Talk": a small dialog that sends a message to the admin inbox. */
export default function ContactDialog({ open, onClose }) {
  const ref = useRef(null)
  const titleId = useId()
  const [form, setForm] = useState(EMPTY)
  const send = useMutation({ mutationFn: api.sendContact, onSuccess: () => setForm(EMPTY) })

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const errors = send.error?.response?.data?.errors ?? {}
  const errorText = send.error ? send.error.response?.data?.message ?? send.error.message : ''
  const close = () => {
    send.reset()
    onClose()
  }
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-labelledby={titleId}
      className="m-auto w-[min(92vw,28rem)] rounded-lg border border-border-default bg-bg-page p-0 text-text-strong backdrop:bg-bg-inverse/50"
    >
      <form
        className="flex flex-col gap-3 p-6"
        onSubmit={(e) => {
          e.preventDefault()
          send.mutate(form)
        }}
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-heading text-card font-semibold text-text-strong dark:text-text-primary">Let&apos;s talk</h2>
          <button type="button" onClick={close} aria-label="Close" className="text-text-muted hover:text-text-strong">✕</button>
        </div>
        {send.isSuccess ? (
          <p className="py-6 font-body text-body text-text-body" role="status">Thanks! Your message is on its way. I&apos;ll reply by email.</p>
        ) : (
          <>
            <label className="flex flex-col gap-1 font-body text-label text-text-strong dark:text-text-primary">
              Name
              <input required maxLength={100} autoComplete="name" className={fieldClass} value={form.name} onChange={set('name')} />
              {errors.name && <span className="text-caption text-text-danger">{errors.name[0]}</span>}
            </label>
            <label className="flex flex-col gap-1 font-body text-label text-text-strong dark:text-text-primary">
              Email
              <input required type="email" maxLength={200} autoComplete="email" className={fieldClass} value={form.email} onChange={set('email')} />
              {errors.email && <span className="text-caption text-text-danger">{errors.email[0]}</span>}
            </label>
            <label className="flex flex-col gap-1 font-body text-label text-text-strong dark:text-text-primary">
              Message
              <textarea required rows={5} maxLength={5000} className={fieldClass} value={form.message} onChange={set('message')} />
              {errors.message && <span className="text-caption text-text-danger">{errors.message[0]}</span>}
            </label>
            {errorText && !Object.keys(errors).length && <p className="text-label text-text-danger" role="alert">{errorText}</p>}
            <div className="flex justify-end pt-1">
              <Button type="submit" disabled={send.isPending}>{send.isPending ? 'Sending…' : 'Send message'}</Button>
            </div>
          </>
        )}
      </form>
    </dialog>
  )
}
