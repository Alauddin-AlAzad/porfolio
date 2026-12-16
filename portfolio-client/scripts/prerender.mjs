import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { loadEnv } from 'vite'
import { SITE_DESCRIPTION, SITE_NAME, SITE_ROLE, SITE_URL } from '../src/config/site.js'

// After the build, writes one HTML file per public page (home, projects, notes, each note, fun side),
// each with its own title, description, canonical link, link-preview tags and structured data, plus
// the page's text inside #root for crawlers that don't run JavaScript. It also writes sitemap.xml and
// 404.html. Visitors with JavaScript never see that text: React replaces it as soon as it starts.

const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`
const DEFAULT_SAME_AS = ['https://github.com/Alauddin-AlAzad']
const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const clip = (text = '', max = 160) => {
  const clean = String(text).replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : clean
}

const isHttps = (url) => typeof url === 'string' && /^https:\/\//i.test(url.trim())
const pageUrl = (route) => `${SITE_URL}${route === '/' ? '/' : route}`

async function fetchJson(base, route) {
  const res = await fetch(`${base.replace(/\/$/, '')}${route}`, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${route} answered ${res.status}`)
  const json = await res.json()
  return json?.data ?? json
}

async function loadContent(root, apiUrl) {
  if (!apiUrl) {
    const data = JSON.parse(await readFile(path.join(root, 'src/data/fakeData.json'), 'utf8'))
    return { profile: data.profile, socials: data.socials, projects: data.projects, blogs: data.blogs }
  }
  try {
    const [profile, socials, projects, blogs] = await Promise.all(
      ['/profile', '/socials', '/projects', '/blogs'].map((route) => fetchJson(apiUrl, route)),
    )
    return { profile, socials, projects, blogs }
  } catch (error) {
    // Never fail a deploy because the API is asleep; the pages still get their own head tags.
    console.warn(`[prerender] Couldn't read the API (${error.message}); notes are left out of this build.`)
    return { profile: null, socials: [], projects: [], blogs: [] }
  }
}

function markdownToHtml(source = '') {
  const inline = (text) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(\*|_)([^*_]+)\1/g, '<em>$2</em>')
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/|#)[^)\s]+)\)/g, '<a href="$2">$1</a>')
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    if (line.startsWith('```')) {
      const code = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      const level = Math.min(heading[1].length + 1, 4)
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      i++
      continue
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const tag = /^\s*\d+\./.test(line) ? 'ol' : 'ul'
      const items = []
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>`)
      }
      out.push(`<${tag}>${items.join('')}</${tag}>`)
      continue
    }
    const paragraph = []
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|\s*([-*]|\d+\.)\s+)/.test(lines[i])) {
      paragraph.push(lines[i++].replace(/^>\s?/, ''))
    }
    out.push(`<p>${inline(paragraph.join(' '))}</p>`)
  }
  return out.join('\n')
}

const plainText = (markdown = '') =>
  markdown
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(#{1,6}|>|[-*]|\d+\.)\s+/gm, '')
    .replace(/[*_`]/g, '')

function person(content) {
  const fromSocials = (content.socials ?? []).map((s) => s?.url).filter(isHttps)
  const sameAs = [...new Set([...fromSocials, ...DEFAULT_SAME_AS])]
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE_NAME,
    jobTitle: SITE_ROLE,
    url: `${SITE_URL}/`,
    image: isHttps(content.profile?.avatar) ? content.profile.avatar : DEFAULT_IMAGE,
    description: SITE_DESCRIPTION,
    sameAs,
  }
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
}

const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, route], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: pageUrl(route),
  })),
})

function headTags({ title, description, route, type = 'website', noindex = false, canonical = true, schema }) {
  const url = pageUrl(route)
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="author" content="${escapeHtml(SITE_NAME)}" />`,
    noindex ? '<meta name="robots" content="noindex, nofollow" />' : canonical ? `<link rel="canonical" href="${url}" />` : '',
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${DEFAULT_IMAGE}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escapeHtml(`${SITE_NAME}, ${SITE_ROLE}`)}" />`,
    '<meta property="og:locale" content="en_US" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${DEFAULT_IMAGE}" />`,
  ].filter(Boolean)
  if (schema) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c')
    tags.push(`<script type="application/ld+json">${json}</script>`)
  }
  return tags.join('\n    ')
}

const nav = `<nav><a href="/">Home</a> · <a href="/projects">Projects</a> · <a href="/blogs">Notes</a> · <a href="/interesting">Fun side</a></nav>`
const wrap = (inner) => `<div data-prerender>${nav}<main>${inner}</main></div>`

const formatDate = (date) => {
  const d = new Date(`${date}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function blogList(blogs) {
  if (!blogs.length) return ''
  const items = blogs
    .map((b) => `<li><a href="/blogs/${encodeURIComponent(b.slug)}">${escapeHtml(b.title)}</a>${b.subtitle ? ` · ${escapeHtml(b.subtitle)}` : ''}${b.date ? ` · <time datetime="${escapeHtml(b.date)}">${escapeHtml(formatDate(b.date))}</time>` : ''}</li>`)
    .join('')
  return `<ul>${items}</ul>`
}

function projectList(projects) {
  if (!projects.length) return ''
  const items = projects
    .map((p) => {
      const links = [isHttps(p.links?.live) && `<a href="${escapeHtml(p.links.live)}">Live site</a>`, isHttps(p.links?.source) && `<a href="${escapeHtml(p.links.source)}">Source</a>`].filter(Boolean)
      return `<li><h2>${escapeHtml(p.title)}</h2>${p.description ? `<p>${escapeHtml(p.description)}</p>` : ''}${p.tags?.length ? `<p>${p.tags.map(escapeHtml).join(', ')}</p>` : ''}${links.length ? `<p>${links.join(' · ')}</p>` : ''}</li>`
    })
    .join('')
  return `<ul>${items}</ul>`
}

function buildPages(content) {
  const blogs = (content.blogs ?? []).filter((b) => b?.slug && b?.title)
  const projects = content.projects ?? []
  const me = person(content)
  const headline = content.profile?.headline?.filter(Boolean).join(' • ')
  const notesDescription = `Notes and articles by ${SITE_NAME} on web development and things worth sharing.`
  const projectsDescription = `Projects by ${SITE_NAME}, software engineer: what each one does, the tools used, and links to the live site and source.`
  const funDescription = `An interactive 3D version of the ${SITE_NAME} portfolio.`

  const pages = [
    {
      route: '/',
      title: `${SITE_NAME} | ${SITE_ROLE}`,
      description: SITE_DESCRIPTION,
      schema: [website, me, { '@type': 'ProfilePage', '@id': `${SITE_URL}/#page`, url: `${SITE_URL}/`, name: `${SITE_NAME} | ${SITE_ROLE}`, isPartOf: { '@id': WEBSITE_ID }, mainEntity: { '@id': PERSON_ID } }],
      body: `<h1>${escapeHtml(SITE_NAME)}</h1><p>${escapeHtml(headline || SITE_ROLE)}</p><p>${escapeHtml(SITE_DESCRIPTION)}</p>${projects.length ? `<h2>Projects</h2><ul>${projects.map((p) => `<li>${escapeHtml(p.title)}${p.description ? `: ${escapeHtml(p.description)}` : ''}</li>`).join('')}</ul>` : ''}${blogs.length ? `<h2>Notes</h2>${blogList(blogs.slice(0, 5))}` : ''}`,
    },
    {
      route: '/projects',
      title: `Projects | ${SITE_NAME}`,
      description: projectsDescription,
      schema: [website, me, {
        '@type': 'CollectionPage',
        url: pageUrl('/projects'),
        name: `Projects | ${SITE_NAME}`,
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': PERSON_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'CreativeWork', name: p.title, ...(p.description && { description: p.description }), ...(isHttps(p.links?.live) && { url: p.links.live }), ...(p.tags?.length && { keywords: p.tags.join(', ') }) } })),
        },
      }, breadcrumbs([['Home', '/'], ['Projects', '/projects']])],
      body: `<h1>Projects</h1><p>${escapeHtml(projectsDescription)}</p>${projectList(projects)}`,
    },
    {
      route: '/blogs',
      title: `Notes | ${SITE_NAME}`,
      description: notesDescription,
      schema: [website, me, {
        '@type': 'Blog',
        url: pageUrl('/blogs'),
        name: `Notes | ${SITE_NAME}`,
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': PERSON_ID },
        blogPost: blogs.map((b) => ({ '@type': 'BlogPosting', headline: b.title, url: pageUrl(`/blogs/${encodeURIComponent(b.slug)}`), ...(b.date && { datePublished: b.date }) })),
      }, breadcrumbs([['Home', '/'], ['Notes', '/blogs']])],
      body: `<h1>Notes</h1><p>${escapeHtml(notesDescription)}</p>${blogList(blogs)}`,
    },
    {
      route: '/interesting',
      title: `Fun side | ${SITE_NAME}`,
      description: funDescription,
      schema: [website, me, breadcrumbs([['Home', '/'], ['Fun side', '/interesting']])],
      body: `<h1>Fun side</h1><p>${escapeHtml(funDescription)}</p>`,
    },
    ...blogs.map((b) => {
      const route = `/blogs/${encodeURIComponent(b.slug)}`
      const description = clip(b.subtitle || plainText(b.body) || notesDescription)
      return {
        route,
        lastmod: b.date,
        title: `${b.title} | ${SITE_NAME}`,
        description,
        type: 'article',
        schema: [website, me, {
          '@type': 'BlogPosting',
          headline: b.title,
          description,
          url: pageUrl(route),
          mainEntityOfPage: pageUrl(route),
          image: DEFAULT_IMAGE,
          author: { '@id': PERSON_ID },
          publisher: { '@id': PERSON_ID },
          ...(b.date && { datePublished: b.date }),
          ...(b.tags?.length && { keywords: b.tags.join(', ') }),
          isPartOf: { '@id': WEBSITE_ID },
        }, breadcrumbs([['Home', '/'], ['Notes', '/blogs'], [b.title, route]])],
        body: `<article><h1>${escapeHtml(b.title)}</h1>${b.subtitle ? `<p>${escapeHtml(b.subtitle)}</p>` : ''}${b.date ? `<p><time datetime="${escapeHtml(b.date)}">${escapeHtml(formatDate(b.date))}</time></p>` : ''}${b.body ? markdownToHtml(b.body) : isHttps(b.url) ? `<p><a href="${escapeHtml(b.url)}">Read this note</a></p>` : ''}</article>`,
      }
    }),
  ]
  return pages
}

function sitemap(pages) {
  const newest = pages.map((p) => p.lastmod).filter(Boolean).sort().at(-1)
  const urls = pages
    .map((p) => {
      const lastmod = p.lastmod || (p.route === '/blogs' ? newest : null)
      return `  <url>\n    <loc>${escapeHtml(pageUrl(p.route))}</loc>${lastmod ? `\n    <lastmod>${escapeHtml(lastmod)}</lastmod>` : ''}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/

function render(template, page) {
  if (!SEO_BLOCK.test(template)) throw new Error('index.html is missing the <!-- seo:start --> … <!-- seo:end --> block')
  return template
    .replace(SEO_BLOCK, () => `<!-- seo:start -->\n    ${headTags(page)}\n    <!-- seo:end -->`)
    .replace('<div id="root"></div>', () => `<div id="root">${page.body ? wrap(page.body) : ''}</div>`)
}

// Files are written as /projects.html, /blogs/<slug>.html and so on; the host serves them without
// the extension (cleanUrls on Vercel, pretty URLs on Netlify).
const fileFor = (route) => (route === '/' ? 'index.html' : `${decodeURIComponent(route.slice(1))}.html`)

export default function prerender() {
  let root = process.cwd()
  let mode = 'production'
  return {
    name: 'portfolio-prerender',
    apply: 'build',
    configResolved(config) {
      root = config.root
      mode = config.mode
    },
    async writeBundle(options) {
      const outDir = options.dir || path.join(root, 'dist')
      const template = await readFile(path.join(outDir, 'index.html'), 'utf8')
      const env = loadEnv(mode, root, 'VITE_')
      const apiUrl = (process.env.VITE_API_URL || env.VITE_API_URL || '').trim()
      const content = await loadContent(root, apiUrl)
      const pages = buildPages(content)

      for (const page of pages) {
        const file = path.join(outDir, fileFor(page.route))
        if (!file.startsWith(outDir + path.sep)) continue
        await mkdir(path.dirname(file), { recursive: true })
        await writeFile(file, render(template, page))
      }
      await writeFile(
        path.join(outDir, '404.html'),
        render(template, { route: '/404', title: `Page not found | ${SITE_NAME}`, description: SITE_DESCRIPTION, noindex: true }),
      )
      // The app shell for pages that aren't written above (notes added after this build, /admin).
      // It has no canonical link, so those pages never point search engines at the home page.
      await writeFile(
        path.join(outDir, 'app.html'),
        render(template, { route: '/', title: `${SITE_NAME} | ${SITE_ROLE}`, description: SITE_DESCRIPTION, canonical: false }),
      )
      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap(pages))
      console.log(`[prerender] ${pages.length} pages, app.html, 404.html and sitemap.xml written${apiUrl ? '' : ' (from fakeData.json)'}.`)
    },
  }
}
