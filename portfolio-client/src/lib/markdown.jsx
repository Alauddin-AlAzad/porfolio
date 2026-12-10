import { Fragment } from 'react'

// A small, safe Markdown renderer for blog bodies: headings, paragraphs, lists, quotes, code,
// links, bold, italic and inline code. It builds React elements, so no HTML is ever injected.

const SAFE_URL = /^(https?:\/\/|mailto:|\/|#)/i

function inline(text, keyPrefix = '') {
  const parts = []
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*|_[^_]+_)|(\[[^\]]+\]\([^)\s]+\))/g
  let last = 0
  let match
  let i = 0
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const token = match[0]
    const key = `${keyPrefix}${i++}`
    if (match[1]) parts.push(<code key={key} className="rounded bg-bg-muted px-1 py-0.5 font-mono text-[0.9em]">{token.slice(1, -1)}</code>)
    else if (match[2]) parts.push(<strong key={key}>{inline(token.slice(2, -2), `${key}-`)}</strong>)
    else if (match[3]) parts.push(<em key={key}>{inline(token.slice(1, -1), `${key}-`)}</em>)
    else {
      const [, label, href] = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
      parts.push(
        SAFE_URL.test(href) ? (
          <a key={key} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="underline underline-offset-2 hover:text-text-strong">
            {inline(label, `${key}-`)}
          </a>
        ) : (
          <Fragment key={key}>{label}</Fragment>
        ),
      )
    }
    last = match.index + token.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function Markdown({ source = '' }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const key = blocks.length
    if (line.startsWith('```')) {
      const code = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++
      blocks.push(
        <pre key={key} className="overflow-x-auto rounded-md bg-bg-muted p-4 font-mono text-label text-text-strong dark:text-text-primary">
          <code>{code.join('\n')}</code>
        </pre>,
      )
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      const Tag = `h${Math.min(level + 1, 4)}`
      const size = level === 1 ? 'text-section' : level === 2 ? 'text-card' : 'text-body-lg'
      blocks.push(<Tag key={key} className={`mt-4 font-heading ${size} font-semibold text-text-strong dark:text-text-primary`}>{inline(heading[2])}</Tag>)
      i++
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line)
      const items = []
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''))
      const List = ordered ? 'ol' : 'ul'
      blocks.push(
        <List key={key} className={`${ordered ? 'list-decimal' : 'list-disc'} space-y-1 pl-6`}>
          {items.map((item, n) => <li key={n}>{inline(item, `${key}-${n}-`)}</li>)}
        </List>,
      )
      continue
    }
    if (line.startsWith('>')) {
      const quote = []
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''))
      blocks.push(<blockquote key={key} className="border-l-2 border-border-strong pl-4 italic">{inline(quote.join(' '))}</blockquote>)
      continue
    }
    const paragraph = []
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\s*([-*]|\d+\.)\s+)/.test(lines[i])) paragraph.push(lines[i++])
    blocks.push(<p key={key}>{inline(paragraph.join(' '))}</p>)
  }
  return <div className="flex flex-col gap-4 font-body text-body-lg text-text-body dark:text-text-body">{blocks}</div>
}
