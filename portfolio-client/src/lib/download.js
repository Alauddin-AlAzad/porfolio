// Turns a share link from a known host into the link that host serves as a file download.
export function directDownloadUrl(href) {
  let url
  try {
    url = new URL(href, window.location.href)
  } catch {
    return { href, direct: false }
  }
  const host = url.hostname.replace(/^www\./, '')

  if (host === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get('id')
    if (id) return { href: `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`, direct: true }
  }
  if (host === 'docs.google.com') {
    const match = url.pathname.match(/^\/(document|presentation|spreadsheets)\/d\/([^/]+)/)
    if (match) return { href: `https://docs.google.com/${match[1]}/d/${encodeURIComponent(match[2])}/export?format=pdf`, direct: true }
  }
  if (host === 'dropbox.com' || host === 'dl.dropboxusercontent.com') {
    url.searchParams.delete('raw')
    url.searchParams.set('dl', '1')
    return { href: url.toString(), direct: true }
  }
  if (host === 'res.cloudinary.com' && url.pathname.includes('/upload/') && !url.pathname.includes('fl_attachment')) {
    url.pathname = url.pathname.replace('/upload/', '/upload/fl_attachment/')
    return { href: url.toString(), direct: true }
  }
  if (host === 'github.com') {
    const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/)
    if (match) return { href: `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${match[3]}`, direct: false }
  }
  return { href: url.toString(), direct: false }
}

function clickLink(href, filename) {
  const link = document.createElement('a')
  link.href = href
  if (filename) link.download = filename
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function extensionFor(href, type) {
  const fromPath = new URL(href, window.location.href).pathname.match(/\.([a-z0-9]{2,5})$/i)?.[1]
  if (fromPath) return fromPath.toLowerCase()
  if (type?.includes('pdf')) return 'pdf'
  if (type?.includes('word')) return 'docx'
  return 'pdf'
}

// Saves the file without leaving the page: same-site files and known hosts download as they are,
// other hosts are fetched and saved when they allow it, and anything else opens in a new tab.
export async function downloadFile(href, baseName = 'resume') {
  const { href: target, direct } = directDownloadUrl(href)
  const sameSite = new URL(target, window.location.href).origin === window.location.origin
  if (sameSite) return clickLink(target, `${baseName}.${extensionFor(target)}`)
  if (direct) return clickLink(target)
  try {
    const response = await fetch(target, { mode: 'cors', credentials: 'omit' })
    if (!response.ok) throw new Error(String(response.status))
    const blob = await response.blob()
    if (blob.type.startsWith('text/html')) throw new Error('not a file')
    const objectUrl = URL.createObjectURL(blob)
    clickLink(objectUrl, `${baseName}.${extensionFor(target, blob.type)}`)
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000)
  } catch {
    window.open(target, '_blank', 'noopener,noreferrer')
  }
}

export function fileBaseName(name, suffix = 'resume') {
  const slug = String(name || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
  return slug ? `${slug}-${suffix}` : suffix
}
