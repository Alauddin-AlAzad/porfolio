/** Turns a share link into a link that downloads the file (Google Drive, Google Docs, Dropbox); other links stay as they are. */
export function resumeDownloadUrl(url) {
  if (!url) return url
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/)
  if (drive) return `https://drive.google.com/uc?export=download&id=${drive[1]}`
  const doc = url.match(/docs\.google\.com\/document\/d\/([\w-]+)/)
  if (doc) return `https://docs.google.com/document/d/${doc[1]}/export?format=pdf`
  if (/dropbox\.com\//.test(url)) return url.replace(/([?&])dl=0/, '$1dl=1').replace(/^(?!.*[?&]dl=)(.*)$/, (m) => `${m}${m.includes('?') ? '&' : '?'}dl=1`)
  return url
}

/** True when the link downloads in place (a file on this site, or a converted share link), so it needs no new tab. */
export const resumeDownloadsInPlace = (url) => Boolean(url) && (url.startsWith('/') || resumeDownloadUrl(url) !== url)
