export const inputClass =
  'w-full rounded-md border border-border-default bg-bg-page px-3 py-2 font-body text-body text-text-strong placeholder:text-text-subtle focus:border-border-strong focus:outline-none dark:text-text-primary'

export const getPath = (obj, path) => path.split('.').reduce((value, key) => value?.[key], obj)

export function setPath(obj, path, value) {
  const [key, ...rest] = path.split('.')
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[key] = rest.length ? setPath(obj?.[key] ?? {}, rest.join('.'), value) : value
  return copy
}
