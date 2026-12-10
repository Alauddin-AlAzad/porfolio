import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../data/adminApi'
import { useAdminMutation } from '../../hooks/useAdmin'
import { cn } from '../../lib/cn'
import { FieldGrid } from './fields'

export function PageTitle({ title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-heading text-section font-semibold text-text-strong dark:text-text-primary">{title}</h1>
      {children}
    </div>
  )
}

export function PrimaryButton({ className, ...props }) {
  return (
    <button
      className={cn(
        'rounded-md bg-text-strong px-4 py-2 text-body font-medium text-bg-page transition-opacity duration-150 hover:opacity-90 disabled:opacity-50 dark:bg-text-primary',
        className,
      )}
      {...props}
    />
  )
}

/** Edits a one-document collection (profile, skills, streams) or a whole array (socials). */
export function SingleEditor({ title, query, fields, save, invalidate }) {
  const { data, isLoading, dataUpdatedAt } = useQuery(query)
  if (isLoading || data === undefined) {
    return (
      <>
        <PageTitle title={title} />
        <p className="text-body text-text-muted">Loading…</p>
      </>
    )
  }
  // A fresh copy of the form whenever the saved data changes.
  return <SingleForm key={dataUpdatedAt} title={title} initial={data} fields={fields} save={save} invalidate={invalidate} />
}

function SingleForm({ title, initial, fields, save, invalidate }) {
  const [value, setValue] = useState(initial)
  const [errors, setErrors] = useState(null)
  const mutation = useAdminMutation(save, { invalidate })

  const submit = (e) => {
    e.preventDefault()
    setErrors(null)
    mutation.mutate(value, { onError: (error) => setErrors(error.errors ?? null) })
  }

  return (
    <form onSubmit={submit}>
      <PageTitle title={title}>
        <PrimaryButton type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save'}
        </PrimaryButton>
      </PageTitle>
      <FieldGrid fields={fields} value={value} onChange={setValue} errors={errors} />
    </form>
  )
}

/** Lists the items of a collection (career, projects, blogs, certifications) with add, edit and delete. */
export function ListEditor({ title, list, query, fields, summary, newItem, prepare = (v) => v }) {
  const { data: items = [], isLoading } = useQuery(query)
  const [editing, setEditing] = useState(null)
  const [errors, setErrors] = useState(null)
  const invalidate = [list]
  const create = useAdminMutation((body) => adminApi.create(list, body), { invalidate, success: 'Created' })
  const update = useAdminMutation(({ id, ...body }) => adminApi.update(list, id, body), { invalidate })
  const remove = useAdminMutation((id) => adminApi.remove(list, id), { invalidate, success: 'Deleted' })

  const close = () => {
    setEditing(null)
    setErrors(null)
  }
  const submit = (e) => {
    e.preventDefault()
    const body = prepare(editing)
    const options = { onSuccess: close, onError: (error) => setErrors(error.errors ?? null) }
    if (editing.id) update.mutate(body, options)
    else create.mutate(body, options)
  }
  const saving = create.isPending || update.isPending

  return (
    <div>
      <PageTitle title={title}>
        <PrimaryButton type="button" onClick={() => setEditing(newItem())}>
          + Add
        </PrimaryButton>
      </PageTitle>

      {isLoading ? (
        <p className="text-body text-text-muted">Loading…</p>
      ) : (
        <ul className="divide-y divide-border-default rounded-md border border-border-default">
          {items.map((item) => {
            const { primary, secondary, image } = summary(item)
            return (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                {image !== undefined && (
                  <span className="size-10 shrink-0 overflow-hidden rounded border border-border-default bg-bg-muted">
                    {image && <img src={image} alt="" className="size-full object-cover" />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body font-medium text-text-strong dark:text-text-primary">{primary}</span>
                  {secondary && <span className="block truncate text-label text-text-muted">{secondary}</span>}
                </span>
                <button type="button" onClick={() => setEditing(structuredClone(item))} className="text-label text-text-strong underline-offset-2 hover:underline dark:text-text-primary">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm(`Delete "${primary}"? This cannot be undone.`) && remove.mutate(item.id)}
                  className="text-label text-text-muted hover:text-text-danger"
                >
                  Delete
                </button>
              </li>
            )
          })}
          {!items.length && <li className="px-4 py-6 text-center text-body text-text-muted">Nothing here yet.</li>}
        </ul>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end bg-bg-inverse/40" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <form onSubmit={submit} className="flex h-full w-full max-w-2xl flex-col bg-bg-page shadow-xl">
            <div className="flex items-center justify-between border-b border-border-default px-6 py-4">
              <h2 className="font-heading text-card font-semibold text-text-strong dark:text-text-primary">{editing.id ? 'Edit' : 'New'}</h2>
              <button type="button" onClick={close} className="text-body text-text-muted" aria-label="Close">
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <FieldGrid fields={fields} value={editing} onChange={setEditing} errors={errors} />
            </div>
            <div className="flex justify-end gap-3 border-t border-border-default px-6 py-4">
              <button type="button" onClick={close} className="px-4 py-2 text-body text-text-muted">
                Cancel
              </button>
              <PrimaryButton type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </PrimaryButton>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
