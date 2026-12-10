import { useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { adminApi } from '../../data/adminApi'
import { cn } from '../../lib/cn'
import { getPath, inputClass, setPath } from './formUtils'

const blankToNull = (v) => (v === '' ? null : v)

function ImageInput({ value, onChange, folder, id }) {
  const fileRef = useRef(null)
  const [progress, setProgress] = useState(null)

  const upload = async (file) => {
    if (!file) return
    setProgress(0)
    try {
      onChange(await adminApi.uploadImage(file, folder, setProgress))
      toast.success('Image uploaded')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setProgress(null)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border-default bg-bg-muted">
        {value ? <img src={value} alt="" className="size-full object-cover" /> : <span className="text-caption text-text-subtle">none</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <input id={id} className={inputClass} value={value ?? ''} placeholder="https://… or /images/…" onChange={(e) => onChange(blankToNull(e.target.value))} />
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={progress !== null} className="rounded-md border border-border-default px-3 py-1 text-label text-text-strong hover:border-border-strong disabled:opacity-50 dark:text-text-primary">
            {progress !== null ? `Uploading ${progress}%` : 'Upload image'}
          </button>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="text-label text-text-muted hover:text-text-danger">
              Remove
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        </div>
      </div>
    </div>
  )
}

function Repeater({ field, value = [], onChange, errors }) {
  const items = Array.isArray(value) ? value : []
  const update = (index, next) => onChange(items.map((item, i) => (i === index ? next : item)))
  const move = (index, step) => {
    const next = [...items]
    const [item] = next.splice(index, 1)
    next.splice(index + step, 0, item)
    onChange(next)
  }
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-md border border-border-default p-3">
          <div className="mb-2 flex items-center justify-between text-label text-text-muted">
            <span>
              {field.itemLabel ?? 'Item'} {index + 1}
            </span>
            <span className="flex gap-3">
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="disabled:opacity-30" aria-label="Move up">
                ↑
              </button>
              <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="disabled:opacity-30" aria-label="Move down">
                ↓
              </button>
              <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="hover:text-text-danger">
                Remove
              </button>
            </span>
          </div>
          <FieldGrid fields={field.fields} value={item} onChange={(next) => update(index, next)} errors={errors} compact />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, field.newItem(items)])} className="self-start rounded-md border border-dashed border-border-strong px-3 py-1.5 text-label text-text-strong dark:text-text-primary">
        + Add {field.itemLabel?.toLowerCase() ?? 'item'}
      </button>
    </div>
  )
}

function Control({ field, value, onChange, id, errors }) {
  switch (field.type) {
    case 'textarea':
      return <textarea id={id} rows={field.rows ?? 4} className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    case 'number':
      return (
        <input id={id} type="number" min={field.min} max={field.max} className={inputClass} value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
      )
    case 'toggle':
      return (
        <button type="button" id={id} role="switch" aria-checked={Boolean(value)} onClick={() => onChange(!value)}
          className={cn('relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-150', value ? 'border-transparent bg-text-strong dark:bg-text-subtle' : 'border-border-default bg-bg-muted')}>
          <span className={cn('absolute left-0 top-0.5 size-5 rounded-full bg-bg-page shadow transition-transform duration-150', value ? 'translate-x-5' : 'translate-x-0.5')} />
        </button>
      )
    case 'select':
      return (
        <select id={id} className={inputClass} value={value ?? ''} onChange={(e) => onChange(blankToNull(e.target.value))}>
          {field.options.map((option) => (
            <option key={option.value ?? option} value={option.value ?? option}>
              {option.label ?? (option || '—')}
            </option>
          ))}
        </select>
      )
    case 'tags':
      return (
        <input id={id} className={inputClass} placeholder="Comma separated" value={(value ?? []).join(', ')}
          onChange={(e) => onChange(e.target.value.split(',').map((t) => t.trim()).filter(Boolean))} />
      )
    case 'lines':
      return (
        <textarea id={id} rows={3} className={inputClass} placeholder="One per line" value={(value ?? []).join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n'))} onBlur={(e) => onChange(e.target.value.split('\n').map((t) => t.trim()).filter(Boolean))} />
      )
    case 'image':
      return <ImageInput id={id} value={value} onChange={onChange} folder={field.folder} />
    case 'repeater':
      return <Repeater field={field} value={value} onChange={onChange} errors={errors} />
    default:
      return (
        <input id={id} type={field.type === 'date' ? 'date' : field.type === 'email' ? 'email' : 'text'} className={inputClass}
          placeholder={field.placeholder} value={value ?? ''} onChange={(e) => onChange(field.nullable ? blankToNull(e.target.value) : e.target.value)} />
      )
  }
}

function Field({ field, value, onChange, errors }) {
  const id = useId()
  const error = errors?.[field.name.split('.')[0]]?.[0]
  return (
    <div className={cn('flex flex-col gap-1.5', field.wide && 'sm:col-span-2')}>
      <label htmlFor={id} className="text-label font-medium text-text-strong dark:text-text-primary">
        {field.label}
      </label>
      <Control field={field} value={value} onChange={onChange} id={id} errors={errors} />
      {field.help && <p className="text-caption text-text-muted">{field.help}</p>}
      {error && <p className="text-caption text-text-danger">{error}</p>}
    </div>
  )
}

/** Renders a list of field configs against one object. */
export function FieldGrid({ fields, value, onChange, errors, compact }) {
  return (
    <div className={cn('grid grid-cols-1 gap-4', !compact && 'sm:grid-cols-2', compact && 'sm:grid-cols-2 gap-3')}>
      {fields.map((field) => (
        <Field key={field.name} field={field} value={getPath(value, field.name)} errors={errors}
          onChange={(next) => onChange(setPath(value, field.name, next))} />
      ))}
    </div>
  )
}
