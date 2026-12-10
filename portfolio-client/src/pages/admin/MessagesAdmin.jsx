import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../data/adminApi'
import { useAdminMutation } from '../../hooks/useAdmin'
import { PageTitle } from '../../components/admin/Editors'

export default function MessagesAdmin() {
  const { data: messages = [], isLoading } = useQuery({ queryKey: ['admin', 'messages'], queryFn: adminApi.messages })
  const remove = useAdminMutation(adminApi.removeMessage, { invalidate: ['admin'], success: 'Deleted' })

  return (
    <div>
      <PageTitle title="Messages" />
      {isLoading ? (
        <p className="text-body text-text-muted">Loading…</p>
      ) : !messages.length ? (
        <p className="text-body text-text-muted">No messages yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {messages.map((m) => (
            <li key={m.id} className="rounded-md border border-border-default p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-label text-text-muted">
                <span>
                  <strong className="text-text-strong dark:text-text-primary">{m.name}</strong> ·{' '}
                  <a href={`mailto:${m.email}`} className="underline-offset-2 hover:underline">{m.email}</a>
                </span>
                <span>{new Date(m.createdAt).toLocaleString()}</span>
              </div>
              <p className="whitespace-pre-wrap text-body text-text-strong dark:text-text-primary">{m.message}</p>
              <button type="button" onClick={() => window.confirm('Delete this message?') && remove.mutate(m.id)} className="mt-3 text-label text-text-muted hover:text-text-danger">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
